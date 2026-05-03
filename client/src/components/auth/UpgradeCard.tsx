import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, X, Loader2 } from "lucide-react";
import { useCheckout } from "@/hooks/use-checkout";
import { useProducts, formatPrice } from "@/hooks/use-products";

interface UpgradeCardProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade?: () => void;
}

export default function UpgradeCard({ isOpen, onClose }: UpgradeCardProps) {
  const { startCheckout, isLoading } = useCheckout();
  const { data: productsData, isLoading: productsLoading } = useProducts();

  const proProduct = productsData?.data?.find(p => p.name === 'Pro Plan');
  const monthlyPrice = proProduct?.prices?.find(p => p.recurring?.interval === 'month');

  const handleUpgrade = async () => {
    if (monthlyPrice) {
      await startCheckout(monthlyPrice.id);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="p-0 border-0 bg-transparent shadow-none max-w-lg">
        <Card className="w-full shadow-lg border-primary/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-center text-xl">
              Nice Work on Your First Transcription!
            </CardTitle>
            <CardDescription className="text-center">
              Upgrade to Pro to unlock unlimited transcriptions and AI analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-6 pt-3">
              <div className="space-y-4">
                <div className="text-lg font-bold text-center pb-2">Free Plan</div>
                <div className="space-y-2">
                  <div className="flex items-center">
                    <Check className="h-4 w-4 mr-2 text-green-500" />
                    <span className="text-sm">5 Transcriptions per month</span>
                  </div>
                  <div className="flex items-center">
                    <Check className="h-4 w-4 mr-2 text-green-500" />
                    <span className="text-sm">Basic formatting</span>
                  </div>
                  <div className="flex items-center">
                    <X className="h-4 w-4 mr-2 text-gray-400" />
                    <span className="text-sm text-muted-foreground">AI content summary</span>
                  </div>
                  <div className="flex items-center">
                    <X className="h-4 w-4 mr-2 text-gray-400" />
                    <span className="text-sm text-muted-foreground">Priority processing</span>
                  </div>
                  <div className="flex items-center">
                    <X className="h-4 w-4 mr-2 text-gray-400" />
                    <span className="text-sm text-muted-foreground">Unlimited history</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4 border rounded-lg p-4 bg-primary/5 relative">
                <div className="absolute -top-3 right-4 bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
                  Recommended
                </div>
                <div className="text-lg font-bold text-center pb-2">
                  Pro Plan{" "}
                  {!productsLoading && monthlyPrice && (
                    <span className="text-sm font-normal text-muted-foreground">
                      — {formatPrice(monthlyPrice.unit_amount, monthlyPrice.currency)}/mo
                    </span>
                  )}
                </div>
                <div className="space-y-2">
                  <div className="flex items-center">
                    <Check className="h-4 w-4 mr-2 text-green-500" />
                    <span className="text-sm">Unlimited transcriptions</span>
                  </div>
                  <div className="flex items-center">
                    <Check className="h-4 w-4 mr-2 text-green-500" />
                    <span className="text-sm">Enhanced AI formatting</span>
                  </div>
                  <div className="flex items-center">
                    <Check className="h-4 w-4 mr-2 text-green-500" />
                    <span className="text-sm">AI content analysis & summary</span>
                  </div>
                  <div className="flex items-center">
                    <Check className="h-4 w-4 mr-2 text-green-500" />
                    <span className="text-sm">Priority processing</span>
                  </div>
                  <div className="flex items-center">
                    <Check className="h-4 w-4 mr-2 text-green-500" />
                    <span className="text-sm">Unlimited history</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex gap-2 flex-col sm:flex-row pt-2">
            <Button
              variant="outline"
              onClick={onClose}
              className="w-full sm:w-1/2"
              disabled={isLoading}
            >
              Continue with Free
            </Button>
            <Button
              onClick={handleUpgrade}
              className="w-full sm:w-1/2"
              disabled={isLoading || !monthlyPrice}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Redirecting...
                </>
              ) : (
                "Upgrade to Pro"
              )}
            </Button>
          </CardFooter>
        </Card>
      </DialogContent>
    </Dialog>
  );
}
