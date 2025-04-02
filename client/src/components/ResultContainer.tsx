import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { useState, useEffect } from "react";
import { Copy, Check, RotateCcw, Download, Share2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ResultContainerProps {
  transcriptionText: string;
  onNewTranscription: () => void;
}

export default function ResultContainer({
  transcriptionText,
  onNewTranscription
}: ResultContainerProps) {
  const [copied, setCopied] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const { toast } = useToast();
  
  useEffect(() => {
    // Count words in the transcription
    const words = transcriptionText.trim().split(/\s+/);
    setWordCount(words.length);
  }, [transcriptionText]);
  
  const copyTranscriptionToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(transcriptionText);
      setCopied(true);
      toast({
        title: "Copied to clipboard",
        description: "Transcription text has been copied!",
        duration: 2000
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy text:", error);
      toast({
        title: "Copy failed",
        description: "Could not copy to clipboard. Please try again.",
        variant: "destructive",
        duration: 3000
      });
    }
  };
  
  const downloadTranscription = () => {
    try {
      // Create a blob with the text content
      const blob = new Blob([transcriptionText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      
      // Create an anchor element and trigger download
      const a = document.createElement('a');
      a.href = url;
      a.download = `tiktok-transcription-${new Date().toISOString().split('T')[0]}.txt`;
      document.body.appendChild(a);
      a.click();
      
      // Clean up
      URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Download started",
        description: "Your transcription is being downloaded as a text file.",
        duration: 3000
      });
    } catch (error) {
      console.error("Failed to download text:", error);
      toast({
        title: "Download failed",
        description: "Could not download the transcription. Please try again.",
        variant: "destructive",
        duration: 3000
      });
    }
  };
  
  const shareTranscription = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'TikTok Transcription',
          text: transcriptionText
        });
        toast({
          title: "Sharing...",
          description: "Opening share dialog for your transcription.",
          duration: 2000
        });
      } else {
        // Fallback if Web Share API is not supported
        await copyTranscriptionToClipboard();
        toast({
          title: "Share not supported",
          description: "Copied to clipboard instead. You can paste it anywhere.",
          duration: 3000
        });
      }
    } catch (error) {
      console.error("Failed to share:", error);
      if (error instanceof Error && error.name !== 'AbortError') {
        toast({
          title: "Share failed",
          description: "Could not share the transcription. Try copying it instead.",
          variant: "destructive",
          duration: 3000
        });
      }
    }
  };

  return (
    <div className="mb-8">
      <Card className="bg-white border-gray-200 shadow-sm mb-4 overflow-hidden">
        <CardHeader className="flex-row justify-between items-center px-6 py-4 bg-gray-50 border-b">
          <div>
            <h3 className="font-semibold text-gray-800 text-lg">Transcription Result</h3>
            <p className="text-sm text-gray-500">{wordCount} words</p>
          </div>
          <div className="flex space-x-2">
            <Button 
              variant="outline" 
              size="sm"
              className={`${copied ? 'bg-green-50 text-green-600 border-green-200' : 'text-primary border-primary hover:bg-primary/10'}`}
              onClick={copyTranscriptionToClipboard}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 mr-1" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-1" /> Copy
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="bg-gray-50 p-4 rounded-md border border-gray-100 text-gray-800 max-h-80 overflow-y-auto">
            {transcriptionText.split('\n').map((paragraph, index) => (
              <p key={index} className={index > 0 ? "mt-4" : ""}>
                {paragraph || <br />}
              </p>
            ))}
          </div>
        </CardContent>
        <CardFooter className="px-6 py-4 bg-gray-50 border-t flex justify-between">
          <div className="flex space-x-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={downloadTranscription}
              className="text-gray-700 border-gray-300"
            >
              <Download className="h-4 w-4 mr-1" /> Download
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={shareTranscription}
              className="text-gray-700 border-gray-300"
            >
              <Share2 className="h-4 w-4 mr-1" /> Share
            </Button>
          </div>
          <Button 
            variant="default"
            size="sm"
            onClick={onNewTranscription}
            className="bg-primary text-white hover:bg-primary/90"
          >
            <RotateCcw className="h-4 w-4 mr-1" /> New Transcription
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
