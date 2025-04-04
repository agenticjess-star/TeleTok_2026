import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";

interface UpgradeCardProps {
  onClose: () => void;
  onUpgrade: () => void;
}

export default function UpgradeCard({ onClose, onUpgrade }: UpgradeCardProps) {
  return (
    <Card className="w-full max-w-lg mx-auto shadow-lg border-primary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-center text-xl">
          Nice Work on Your First Transcription!
        </CardTitle>
        <CardDescription className="text-center">
          Upgrade to Pro to unlock more features and transcriptions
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
                <span className="text-sm text-muted-foreground">Export options</span>
              </div>
            </div>
          </div>
          
          <div className="space-y-4 border rounded-lg p-4 bg-primary/5 relative">
            <div className="absolute -top-3 right-4 bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
              Recommended
            </div>
            <div className="text-lg font-bold text-center pb-2">Pro Plan</div>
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
                <span className="text-sm">Export to PDF, Word, and more</span>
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
        >
          Continue with Free
        </Button>
        <Button 
          onClick={onUpgrade} 
          className="w-full sm:w-1/2"
        >
          Upgrade to Pro
        </Button>
      </CardFooter>
    </Card>
  );
}