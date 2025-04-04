import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowRight, Check } from "lucide-react";

interface WelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartTranscribing: () => void;
}

export default function WelcomeModal({ 
  isOpen, 
  onClose, 
  onStartTranscribing 
}: WelcomeModalProps) {
  const { completeOnboarding } = useAuth();
  const [step, setStep] = useState<1 | 2>(1);

  const handleContinue = () => {
    if (step === 1) {
      setStep(2);
    } else {
      completeOnboarding();
      onStartTranscribing();
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl">
            {step === 1 ? "Welcome to TikTok Transcriber!" : "Ready to Begin?"}
          </DialogTitle>
          <DialogDescription className="text-center pt-2">
            {step === 1 
              ? "Your journey to better TikTok content starts here."
              : "Let's transcribe your first TikTok video."}
          </DialogDescription>
        </DialogHeader>

        {step === 1 ? (
          <div className="py-4 space-y-4">
            <div className="grid gap-2">
              <div className="flex items-start gap-2">
                <div className="mt-0.5 bg-primary p-1 rounded-full text-primary-foreground">
                  <Check className="h-3 w-3" />
                </div>
                <div>
                  <h4 className="font-medium">Paste any TikTok URL</h4>
                  <p className="text-sm text-muted-foreground">
                    Simply paste a TikTok video link and we'll handle the rest.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <div className="mt-0.5 bg-primary p-1 rounded-full text-primary-foreground">
                  <Check className="h-3 w-3" />
                </div>
                <div>
                  <h4 className="font-medium">Get Accurate Transcriptions</h4>
                  <p className="text-sm text-muted-foreground">
                    Our AI technology delivers high-quality, precise transcriptions.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <div className="mt-0.5 bg-primary p-1 rounded-full text-primary-foreground">
                  <Check className="h-3 w-3" />
                </div>
                <div>
                  <h4 className="font-medium">Format and Organize Content</h4>
                  <p className="text-sm text-muted-foreground">
                    Your transcriptions are formatted for easy reading and understanding.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-4 space-y-4">
            <p className="text-center">
              To get started, all you need to do is paste a TikTok video URL. 
              We'll automatically transcribe the content for you.
            </p>
            <div className="rounded-lg border p-4 bg-muted/50">
              <p className="text-sm">
                <strong>Pro tip:</strong> For the best results, choose videos with clear audio and minimal background noise.
              </p>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button 
            onClick={handleContinue} 
            className="w-full sm:w-auto"
          >
            {step === 1 ? "Continue" : "Start Transcribing"} 
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}