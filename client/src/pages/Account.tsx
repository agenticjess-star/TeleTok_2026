import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { CrownIcon, ClockIcon, Check, X, Loader2, Bot, Key, ExternalLink, CheckCircle2, AlertCircle } from "lucide-react";
import { useCheckout } from "@/hooks/use-checkout";
import { useProducts, formatPrice } from "@/hooks/use-products";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

function SettingsSection() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: settingsData, isLoading: settingsLoading } = useQuery({
    queryKey: ["/api/auth/settings"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/auth/settings");
      return res.json();
    },
  });

  const settings = settingsData?.settings;

  // Local state for form inputs
  const [botToken, setBotToken] = useState("");
  const [assemblyKey, setAssemblyKey] = useState("");
  const [googleKey, setGoogleKey] = useState("");

  const saveMutation = useMutation({
    mutationFn: async (updates: Record<string, string | null>) => {
      const res = await apiRequest("PUT", "/api/auth/settings", updates);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/settings"] });
      toast({ title: "Settings saved", description: "Your settings have been updated." });
    },
    onError: () => {
      toast({ title: "Save failed", description: "Could not save settings. Please try again.", variant: "destructive" });
    },
  });

  const telegramSetupMutation = useMutation({
    mutationFn: async (token: string) => {
      // First save the token
      await apiRequest("PUT", "/api/auth/settings", { telegram_bot_token: token });
      // Then wire up the webhook
      const res = await apiRequest("POST", "/api/telegram/setup", {
        userId: user?.id,
        botToken: token,
      });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/settings"] });
      setBotToken("");
      toast({
        title: "Telegram bot connected!",
        description: `@${data.botUsername} is now linked. Send any TikTok link to your bot.`,
      });
    },
    onError: (err: any) => {
      toast({
        title: "Connection failed",
        description: err.message || "Could not connect your Telegram bot. Check your token.",
        variant: "destructive",
      });
    },
  });

  const removeKeyMutation = useMutation({
    mutationFn: async (field: string) => {
      const res = await apiRequest("PUT", "/api/auth/settings", { [field]: null });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/settings"] });
      toast({ title: "Removed", description: "Key removed. System default will be used." });
    },
  });

  return (
    <div className="space-y-6 mt-6">
      {/* Telegram Integration */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Bot className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <CardTitle className="text-lg">Telegram Bot</CardTitle>
              <CardDescription>Send TikTok links to your bot — they'll appear here automatically</CardDescription>
            </div>
            {settings?.telegram_bot_configured && (
              <Badge className="ml-auto bg-green-100 text-green-700 border-green-200">
                <CheckCircle2 className="h-3 w-3 mr-1" /> Connected
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {settingsLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : settings?.telegram_bot_configured ? (
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
              <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-green-800">Bot connected</p>
                <p className="text-xs text-green-600 font-mono truncate">{settings.telegram_bot_token}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                onClick={() => removeKeyMutation.mutate("telegram_bot_token")}
                disabled={removeKeyMutation.isPending}
              >
                Disconnect
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                <li>Open Telegram and message <span className="font-mono text-slate-700">@BotFather</span></li>
                <li>Send <span className="font-mono text-slate-700">/newbot</span> and follow the prompts</li>
                <li>Copy the bot token BotFather gives you and paste it below</li>
              </ol>
              <div className="flex gap-2">
                <Input
                  placeholder="1234567890:ABCDefGhIJKlmNoPQRsTUVwxyZ"
                  value={botToken}
                  onChange={(e) => setBotToken(e.target.value)}
                  className="font-mono text-sm"
                />
                <Button
                  onClick={() => telegramSetupMutation.mutate(botToken)}
                  disabled={!botToken.trim() || telegramSetupMutation.isPending}
                >
                  {telegramSetupMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Connect"}
                </Button>
              </div>
            </div>
          )}
          <div className="flex items-start gap-2 p-3 bg-slate-50 rounded-lg text-xs text-slate-500">
            <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            <span>Once connected, paste any TikTok URL into your bot chat. It will transcribe the video and save it to your history here.</span>
          </div>
        </CardContent>
      </Card>

      {/* API Keys */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-50 rounded-lg">
              <Key className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <CardTitle className="text-lg">Your API Keys</CardTitle>
              <CardDescription>Optional — your keys take priority; system keys are the fallback</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* AssemblyAI */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">AssemblyAI Key</Label>
              {settings?.assemblyai_configured ? (
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                    <CheckCircle2 className="h-3 w-3 mr-1" /> Active
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 text-xs text-red-500 hover:text-red-700 px-2"
                    onClick={() => removeKeyMutation.mutate("assemblyai_api_key")}
                    disabled={removeKeyMutation.isPending}
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <a href="https://www.assemblyai.com" target="_blank" rel="noopener noreferrer"
                  className="text-xs text-blue-500 hover:underline flex items-center gap-1">
                  Get key <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
            {settingsLoading ? (
              <Skeleton className="h-9 w-full" />
            ) : (
              <div className="flex gap-2">
                <Input
                  placeholder={settings?.assemblyai_configured ? settings.assemblyai_api_key : "Enter your AssemblyAI API key"}
                  value={assemblyKey}
                  onChange={(e) => setAssemblyKey(e.target.value)}
                  className="font-mono text-sm"
                />
                <Button
                  variant="outline"
                  onClick={() => {
                    saveMutation.mutate({ assemblyai_api_key: assemblyKey });
                    setAssemblyKey("");
                  }}
                  disabled={!assemblyKey.trim() || saveMutation.isPending}
                >
                  Save
                </Button>
              </div>
            )}
          </div>

          <Separator />

          {/* Google AI */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Google AI (Gemini) Key</Label>
              {settings?.google_ai_configured ? (
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                    <CheckCircle2 className="h-3 w-3 mr-1" /> Active
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 text-xs text-red-500 hover:text-red-700 px-2"
                    onClick={() => removeKeyMutation.mutate("google_ai_api_key")}
                    disabled={removeKeyMutation.isPending}
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer"
                  className="text-xs text-blue-500 hover:underline flex items-center gap-1">
                  Get key <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
            {settingsLoading ? (
              <Skeleton className="h-9 w-full" />
            ) : (
              <div className="flex gap-2">
                <Input
                  placeholder={settings?.google_ai_configured ? settings.google_ai_api_key : "Enter your Google AI API key"}
                  value={googleKey}
                  onChange={(e) => setGoogleKey(e.target.value)}
                  className="font-mono text-sm"
                />
                <Button
                  variant="outline"
                  onClick={() => {
                    saveMutation.mutate({ google_ai_api_key: googleKey });
                    setGoogleKey("");
                  }}
                  disabled={!googleKey.trim() || saveMutation.isPending}
                >
                  Save
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Account() {
  const { user, userProfile, isAuthenticated } = useAuth();
  const { startCheckout, openPortal, isLoading: checkoutLoading } = useCheckout();
  const { data: productsData, isLoading: productsLoading } = useProducts();

  const getInitials = () => {
    if (!user?.email) return "U";
    return user.email.charAt(0).toUpperCase();
  };

  const proProduct = productsData?.data?.find((p: any) => p.name === 'Pro Plan');
  const monthlyPrice = proProduct?.prices?.find((p: any) => p.recurring?.interval === 'month');

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
            <CardDescription>Please sign in to view your account details</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-2xl font-bold mb-6 text-slate-900">Account Settings</h1>

      <div className="space-y-6">
        {/* Profile Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <Avatar className="h-14 w-14">
                <AvatarImage src="" alt={user?.email || "User"} />
                <AvatarFallback className="text-xl font-bold bg-primary/10 text-primary">{getInitials()}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-semibold text-slate-900">{user?.email}</p>
                <p className="text-sm text-muted-foreground">
                  Member since {new Date(userProfile?.created_at || Date.now()).toLocaleDateString()}
                </p>
              </div>
              {userProfile?.is_premium ? (
                <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300 flex items-center gap-1 px-3 py-1">
                  <CrownIcon className="h-3 w-3" /> Pro
                </Badge>
              ) : (
                <Badge variant="outline" className="flex items-center gap-1 px-3 py-1">
                  <ClockIcon className="h-3 w-3" /> Free
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardFooter className="border-t pt-4">
            {userProfile?.is_premium ? (
              <Button className="w-full" variant="outline" onClick={openPortal} disabled={checkoutLoading}>
                {checkoutLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CrownIcon className="mr-2 h-4 w-4" />}
                Manage Subscription
              </Button>
            ) : (
              <Button
                className="w-full"
                onClick={() => monthlyPrice && startCheckout(monthlyPrice.id)}
                disabled={checkoutLoading || !monthlyPrice}
              >
                {checkoutLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CrownIcon className="mr-2 h-4 w-4" />}
                {productsLoading ? "Loading..." : `Upgrade to Pro — ${monthlyPrice ? formatPrice(monthlyPrice.unit_amount, monthlyPrice.currency) : "$9.99"}/mo`}
              </Button>
            )}
          </CardFooter>
        </Card>

        {/* Subscription features if not premium */}
        {!userProfile?.is_premium && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pro Plan includes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  "Unlimited transcriptions",
                  "Advanced AI content analysis",
                  "Full searchable history",
                  "Group & tag content",
                  "Telegram bot integration",
                  "Priority processing",
                ].map((f) => (
                  <div key={f} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-green-500 shrink-0" />
                    {f}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Integrations & API Keys */}
        <SettingsSection />
      </div>
    </div>
  );
}
