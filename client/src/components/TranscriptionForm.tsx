import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface TranscriptionFormProps {
  onSubmit: (url: string) => void;
}

export default function TranscriptionForm({ onSubmit }: TranscriptionFormProps) {
  const [inputUrl, setInputUrl] = useState("");
  
  const isTikTokUrl = (url: string): boolean => {
    const tiktokRegex = /https?:\/\/(www\.|vm\.)?tiktok\.com\/.+/i;
    return tiktokRegex.test(url);
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = inputUrl.trim();
    
    if (!url) {
      // Handle empty URL
      return;
    }
    
    if (!isTikTokUrl(url)) {
      // Handle invalid URL format
      return;
    }
    
    onSubmit(url);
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
          className="rounded-r-none focus:ring-2 focus:ring-primary focus:border-primary"
          placeholder="https://vm.tiktok.com/..."
          value={inputUrl}
          onChange={(e) => setInputUrl(e.target.value)}
          onKeyPress={handleKeyPress}
          required
        />
        <Button 
          className="rounded-l-none"
          onClick={handleSubmit}
        >
          Transcribe
        </Button>
      </div>
      <p className="mt-1 text-sm text-gray-500">Example: https://vm.tiktok.com/ZNdLdh9ec/</p>
    </div>
  );
}
