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
    <div className="mb-6">
      <label htmlFor="tiktokUrl" className="block text-gray-700 text-sm font-medium mb-2">
        Enter TikTok URL:
      </label>
      <div className="flex">
        <Input
          type="text"
          id="tiktokUrl"
          className={`rounded-r-none focus:ring-2 focus:ring-primary focus:border-primary ${urlError ? 'border-red-500' : ''}`}
          placeholder="https://vm.tiktok.com/..."
          value={inputUrl}
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
          required
          aria-invalid={urlError ? "true" : "false"}
          aria-describedby={urlError ? "url-error" : undefined}
        />
        <Button 
          className="rounded-l-none"
          onClick={handleSubmit}
        >
          Transcribe
        </Button>
      </div>
      
      {urlError ? (
        <p id="url-error" className="mt-1 text-sm text-red-600 flex items-center">
          <AlertCircle className="h-3 w-3 mr-1" />
          {urlError}
        </p>
      ) : (
        <p className="mt-1 text-sm text-gray-500">Example: https://vm.tiktok.com/ZNdLdh9ec/</p>
      )}
    </div>
  );
}
