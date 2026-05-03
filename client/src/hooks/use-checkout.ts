import { useState } from "react";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export function useCheckout() {
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const startCheckout = async (priceId: string) => {
    if (!user?.email) {
      toast({
        title: "Sign in required",
        description: "Please sign in to upgrade to Pro.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsLoading(true);
      const response = await apiRequest("POST", "/api/stripe/checkout", {
        priceId,
        userId: user.id,
        email: user.email,
      });
      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error("No checkout URL returned");
      }
    } catch (error: any) {
      toast({
        title: "Checkout failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const openPortal = async () => {
    if (!user?.email) return;

    try {
      setIsLoading(true);
      const response = await apiRequest("POST", "/api/stripe/portal", {
        userId: user.id,
        email: user.email,
      });
      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error: any) {
      toast({
        title: "Could not open billing portal",
        description: error.message || "Something went wrong.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return { startCheckout, openPortal, isLoading };
}
