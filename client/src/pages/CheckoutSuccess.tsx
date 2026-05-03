import { useEffect } from "react";
import { Link } from "wouter";
import { CheckCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";

export default function CheckoutSuccess() {
  const { refreshUserProfile } = useAuth();

  useEffect(() => {
    // Refresh the user profile so is_premium updates
    const timer = setTimeout(() => {
      refreshUserProfile();
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md text-center shadow-lg">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <CheckCircle className="h-16 w-16 text-green-500" />
          </div>
          <CardTitle className="text-2xl">You're now on the Pro Plan!</CardTitle>
          <CardDescription>
            Your subscription is active. Enjoy unlimited transcriptions and advanced AI analysis.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button asChild className="w-full">
            <Link to="/">
              Start Transcribing
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button variant="outline" asChild className="w-full">
            <Link to="/account">View Account</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
