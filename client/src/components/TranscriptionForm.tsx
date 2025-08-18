import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { AlertCircle } from "lucide-react";

interface TranscriptionFormProps {
  onSubmit: (url: string) => void;
}

export default function TranscriptionForm({ onSubmit }: TranscriptionFormProps) {
  const [inputUrl, setInputUrl] = useState("");
  const [urlError, setUrlError] = useState("");
  const { toast } = useToast();
  
  const isTikTokUrl = (url: string): boolean => {
    // Flexible regex that matches various TikTok URL formats
    // Matches standard URLs, short URLs, and user profile video links
    const tiktokRegex = /https?:\/\/(www\.|vm\.)?tiktok\.com\/(@?[\w.-]+\/?(video\/\d+)?|[\w]+\/|v\/[\w]+)/i;
    return tiktokRegex.test(url);
  };
  
  const validateUrl = (url: string): boolean => {
    if (!url) {
      setUrlError("Please enter a TikTok URL");
      toast({
        title: "URL Required",
        description: "Please enter a TikTok URL to transcribe",
        variant: "destructive"
      });
      return false;
    }
    
    if (!isTikTokUrl(url)) {
      setUrlError("Invalid TikTok URL format. Use the 'Share' button on TikTok to copy the correct URL.");
      toast({
        title: "Invalid URL Format",
        description: "Please enter a valid TikTok URL (e.g., https://vm.tiktok.com/...)",
        variant: "destructive"
      });
      return false;
    }
    
    setUrlError("");
    return true;
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = inputUrl.trim();
    
    if (validateUrl(url)) {
      console.log("Submitting URL for transcription:", url);
      onSubmit(url);
    }
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputUrl(e.target.value);
    if (urlError) {
      setUrlError(""); // Clear error when user types
    }
  };
  
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSubmit(e);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-light text-foreground mb-2">Start Transcribing</h2>
        <p className="text-muted-foreground">Paste your TikTok video URL below</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Input
            type="text"
            id="tiktokUrl"
            className={`h-14 text-lg px-6 rounded-xl border-2 transition-all duration-200 focus:ring-0 ${
              urlError 
                ? 'border-destructive focus:border-destructive' 
                : 'border-border focus:border-primary'
            }`}
            placeholder="https://vm.tiktok.com/..."
            value={inputUrl}
            onChange={handleInputChange}
            required
            aria-invalid={urlError ? "true" : "false"}
            aria-describedby={urlError ? "url-error" : "url-hint"}
          />
          
          {urlError ? (
            <p id="url-error" className="text-sm text-destructive flex items-center gap-2 px-2">
              <AlertCircle className="h-4 w-4" />
              {urlError}
            </p>
          ) : (
            <p id="url-hint" className="text-sm text-muted-foreground px-2">
              Example: https://vm.tiktok.com/ZNdLdh9ec/
            </p>
          )}
        </div>

        <Button 
          type="submit"
          size="lg"
          className="w-full h-14 text-lg font-medium rounded-xl bg-primary hover:bg-primary/90 transition-all duration-200 shadow-sm hover:shadow-md"
        >
          Transcribe Video
        </Button>
      </form>
    </div>
  );
}
