import { AlertCircle, HelpCircle, RefreshCw } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useState, useEffect } from "react";

interface ErrorMessageProps {
  errorText: string;
}

export default function ErrorMessage({ errorText }: ErrorMessageProps) {
  const [errorType, setErrorType] = useState<"url" | "download" | "transcription" | "general">("general");
  
  useEffect(() => {
    // Determine error type from error message to show relevant troubleshooting
    if (errorText.includes("Invalid TikTok URL") || errorText.includes("URL format")) {
      setErrorType("url");
    } else if (errorText.includes("download") || errorText.includes("video") || errorText.includes("empty file")) {
      setErrorType("download");
    } else if (errorText.includes("transcribe") || errorText.includes("audio") || errorText.includes("AssemblyAI")) {
      setErrorType("transcription");
    } else {
      setErrorType("general");
    }
  }, [errorText]);
  
  return (
    <div className="mt-6 mb-8">
      <Alert variant="destructive" className="mb-4">
        <AlertCircle className="h-5 w-5 mr-2" />
        <div>
          <AlertTitle className="text-lg font-medium mb-1">Transcription Failed</AlertTitle>
          <AlertDescription className="text-sm">
            {errorText}
          </AlertDescription>
        </div>
      </Alert>
      
      <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
        <div className="flex items-start mb-4">
          <HelpCircle className="h-5 w-5 mr-2 text-primary mt-0.5" />
          <h3 className="text-gray-800 font-medium">Troubleshooting Tips</h3>
        </div>
        
        <Accordion type="single" collapsible className="w-full">
          {errorType === "url" && (
            <AccordionItem value="url-tips">
              <AccordionTrigger className="text-sm text-gray-700 font-medium">URL Format Issues</AccordionTrigger>
              <AccordionContent className="text-sm">
                <ul className="list-disc pl-5 space-y-2 text-gray-600">
                  <li>Make sure you're using the URL directly from TikTok's share button</li>
                  <li>The URL should typically start with https://vm.tiktok.com/ or https://www.tiktok.com/@username/</li>
                  <li>Try refreshing the TikTok page and getting a new share URL</li>
                  <li>Make sure the video hasn't been deleted or made private</li>
                </ul>
              </AccordionContent>
            </AccordionItem>
          )}
          
          {errorType === "download" && (
            <AccordionItem value="download-tips">
              <AccordionTrigger className="text-sm text-gray-700 font-medium">Video Download Issues</AccordionTrigger>
              <AccordionContent className="text-sm">
                <ul className="list-disc pl-5 space-y-2 text-gray-600">
                  <li>The video may be restricted in your region or have been removed</li>
                  <li>TikTok may be blocking automated downloads for this specific video</li>
                  <li>Try using a different video from another creator</li>
                  <li>Videos with copyright claims may be harder to process</li>
                </ul>
              </AccordionContent>
            </AccordionItem>
          )}
          
          {errorType === "transcription" && (
            <AccordionItem value="transcription-tips">
              <AccordionTrigger className="text-sm text-gray-700 font-medium">Audio Processing Issues</AccordionTrigger>
              <AccordionContent className="text-sm">
                <ul className="list-disc pl-5 space-y-2 text-gray-600">
                  <li>The video may not contain any detectable speech</li>
                  <li>Background music or noise may be too loud for effective transcription</li>
                  <li>Try videos with clearer speech and less background noise</li>
                  <li>The audio quality might be too low for successful transcription</li>
                </ul>
              </AccordionContent>
            </AccordionItem>
          )}
          
          <AccordionItem value="general-tips">
            <AccordionTrigger className="text-sm text-gray-700 font-medium">General Troubleshooting</AccordionTrigger>
            <AccordionContent className="text-sm">
              <ul className="list-disc pl-5 space-y-2 text-gray-600">
                <li>Refresh your browser and try again</li>
                <li>Try a different TikTok video URL</li>
                <li>Check your internet connection</li>
                <li>The service might be experiencing temporary issues</li>
                <li>Wait a few minutes and try your request again</li>
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        
        <div className="mt-4 pt-4 border-t border-gray-200">
          <Button 
            variant="outline" 
            size="sm"
            className="w-full justify-center text-primary border-primary hover:bg-primary/10"
            onClick={() => window.location.reload()}
          >
            <RefreshCw className="h-4 w-4 mr-2" /> Refresh and Try Again
          </Button>
        </div>
      </div>
    </div>
  );
}
