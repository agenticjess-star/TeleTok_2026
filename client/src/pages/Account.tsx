import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CrownIcon, ClockIcon } from "lucide-react";

export default function Account() {
  const { user, userProfile, isAuthenticated } = useAuth();

  // Get the first initial for the avatar fallback
  const getInitials = () => {
    if (!user?.email) return "U";
    return user.email.charAt(0).toUpperCase();
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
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
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-3xl font-bold mb-6">Your Account</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card className="md:col-span-1">
          <CardHeader>
            <div className="flex justify-center">
              <Avatar className="h-24 w-24">
                <AvatarImage src="" alt={user?.email || "User"} />
                <AvatarFallback className="text-3xl">{getInitials()}</AvatarFallback>
              </Avatar>
            </div>
            <CardTitle className="text-center mt-4">{user?.email}</CardTitle>
            <CardDescription className="text-center">
              {userProfile?.is_premium ? (
                <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300 flex items-center justify-center gap-1 px-3 py-1">
                  <CrownIcon className="h-3 w-3" />
                  Premium User
                </Badge>
              ) : (
                <Badge variant="outline" className="flex items-center justify-center gap-1 px-3 py-1">
                  <ClockIcon className="h-3 w-3" />
                  Free User
                </Badge>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Member since</p>
                <p>{new Date(userProfile?.created_at || Date.now()).toLocaleDateString()}</p>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            {!userProfile?.is_premium && (
              <Button className="w-full" variant="default">
                <CrownIcon className="mr-2 h-4 w-4" />
                Upgrade to Premium
              </Button>
            )}
          </CardFooter>
        </Card>

        {/* Account Stats */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Account Statistics</CardTitle>
            <CardDescription>Overview of your activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-muted rounded-lg p-4">
                <p className="text-sm text-muted-foreground">Total Transcriptions</p>
                <p className="text-3xl font-bold">-</p>
              </div>
              <div className="bg-muted rounded-lg p-4">
                <p className="text-sm text-muted-foreground">Video Types</p>
                <p className="text-3xl font-bold">-</p>
              </div>
              <div className="bg-muted rounded-lg p-4">
                <p className="text-sm text-muted-foreground">This Month</p>
                <p className="text-3xl font-bold">-</p>
              </div>
              <div className="bg-muted rounded-lg p-4">
                <p className="text-sm text-muted-foreground">API Usage</p>
                <p className="text-3xl font-bold">{userProfile?.is_premium ? "Unlimited" : "Limited"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Subscription Options */}
      {!userProfile?.is_premium && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Upgrade to Premium</CardTitle>
            <CardDescription>Unlock all features and remove limits</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border rounded-lg p-6">
                <h3 className="text-xl font-semibold mb-2">Free Plan</h3>
                <p className="text-3xl font-bold mb-4">$0</p>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>Basic transcription</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>Limited history (10 entries)</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>Standard formatting</span>
                  </li>
                  <li className="flex items-start opacity-50">
                    <span className="text-red-500 mr-2">✗</span>
                    <span>Advanced content analysis</span>
                  </li>
                </ul>
                <div className="mt-6">
                  <Button disabled className="w-full">Current Plan</Button>
                </div>
              </div>
              
              <div className="border rounded-lg p-6 bg-primary/5 border-primary">
                <h3 className="text-xl font-semibold mb-2">Premium Plan</h3>
                <p className="text-3xl font-bold mb-4">$9.99<span className="text-sm font-normal">/month</span></p>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>Everything in Free plan</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>Unlimited transcription history</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>Advanced AI content analysis</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>Group content by tags</span>
                  </li>
                </ul>
                <div className="mt-6">
                  <Button className="w-full">Upgrade Now</Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}