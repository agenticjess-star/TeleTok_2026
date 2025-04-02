import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { useState } from "react";
import { Copy, Check } from "lucide-react";

interface ResultContainerProps {
  transcriptionText: string;
  onNewTranscription: () => void;
}

export default function ResultContainer({
  transcriptionText,
  onNewTranscription
}: ResultContainerProps) {
  const [copied, setCopied] = useState(false);
  
  const copyTranscriptionToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(transcriptionText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy text:", error);
    }
  };

  return (
    <div>
      <Card className="bg-gray-50 mb-6">
        <CardHeader className="flex-row justify-between items-center px-4 py-3 border-b">
          <h5 className="font-medium text-gray-700">Transcription Result</h5>
          <Button 
            variant="outline" 
            size="sm"
            className="text-primary border-primary hover:bg-primary/10"
            onClick={copyTranscriptionToClipboard}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 mr-1" /> Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 mr-1" /> Copy Text
              </>
            )}
          </Button>
        </CardHeader>
        <CardContent className="p-4">
          <pre className="whitespace-pre-wrap bg-gray-50 p-4 rounded-md text-gray-700 text-sm max-h-64 overflow-y-auto">
            {transcriptionText}
          </pre>
        </CardContent>
      </Card>
      
      <div className="flex justify-between">
        <Button 
          variant="outline" 
          className="text-gray-600 border-gray-300 hover:bg-gray-50"
          onClick={onNewTranscription}
        >
          New Transcription
        </Button>
      </div>
    </div>
  );
}
