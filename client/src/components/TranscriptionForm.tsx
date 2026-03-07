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
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative group">
          <Input
            type="text"
            id="tiktokUrl"
            className={`h-16 text-base px-6 premium-input shadow-none border-none ${
              urlError ? 'bg-red-50 text-red-900 placeholder:text-red-300' : 'bg-slate-100 text-slate-900'
            }`}
            placeholder="Paste TikTok link..."
            value={inputUrl}
            onChange={handleInputChange}
            required
            aria-invalid={urlError ? "true" : "false"}
          />
          {urlError && (
            <p className="absolute -bottom-6 left-2 text-xs text-red-500 flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              {urlError}
            </p>
          )}
        </div>

        <Button 
          type="submit"
          size="lg"
          className="h-14 px-8 text-base font-semibold rounded-xl bg-slate-900 text-white hover:bg-slate-800 premium-button shadow-lg shadow-slate-200"
        >
          Transcribe
        </Button>
      </form>
      {!urlError && (
        <p className="mt-4 text-center text-xs text-slate-400 font-medium">
          Try: https://vm.tiktok.com/ZNdLdh9ec/
        </p>
      )}
    </div>
  );
}
