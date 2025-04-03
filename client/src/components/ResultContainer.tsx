import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { useState, useEffect } from "react";
import { Copy, Check, RotateCcw, Download, Share2, FileText, FileDigit, ScrollText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ResultContainerProps {
  transcriptionText: string;
  formattedText?: string | null;
  videoType?: string | null;
  keyTakeaway?: string | null;
  contentTags?: string[] | null;
  contentTitle?: string | null;
  onNewTranscription: () => void;
}

export default function ResultContainer({
  transcriptionText,
  formattedText,
  videoType,
  keyTakeaway,
  contentTags,
  contentTitle,
  onNewTranscription
}: ResultContainerProps) {
  const [copied, setCopied] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [activeTab, setActiveTab] = useState<string>("formatted");
  const [processedFormattedText, setProcessedFormattedText] = useState<string | null>(null);
  const { toast } = useToast();
  
  useEffect(() => {
    // Count words in the transcription
    const words = transcriptionText ? transcriptionText.trim().split(/\s+/) : [];
    setWordCount(words.length);
    
    // Process formatted text
    if (formattedText) {
      try {
        // Check if the formatted text is accidentally a JSON string
        if (formattedText.trim().startsWith('{') && formattedText.trim().endsWith('}')) {
          try {
            const parsed = JSON.parse(formattedText);
            if (parsed.formatted_text) {
              setProcessedFormattedText(parsed.formatted_text);
              return;
            }
          } catch (e) {
            // Not valid JSON or doesn't have the right structure
            console.log("Formatted text is not valid JSON:", e);
          }
        }
        
        // Regular formatted text
        setProcessedFormattedText(formattedText);
      } catch (error) {
        console.error("Error processing formatted text:", error);
        setProcessedFormattedText(formattedText);
      }
    } else {
      setProcessedFormattedText(null);
    }
  }, [transcriptionText, formattedText]);
  
  const getActiveText = () => {
    return activeTab === "formatted" && processedFormattedText 
      ? processedFormattedText 
      : transcriptionText;
  };
  
  const copyTranscriptionToClipboard = async () => {
    try {
      const textToCopy = getActiveText();
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      toast({
        title: "Copied to clipboard",
        description: `${activeTab === "formatted" ? "Formatted" : "Original"} text has been copied!`,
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
  
  const copyAllToClipboard = async () => {
    try {
      // For "Copy All", we always include both formatted and original texts
      let textToCopy = "";
      
      // Start with formatted text and key takeaway if available
      if (processedFormattedText) {
        if (keyTakeaway) {
          textToCopy += `KEY TAKEAWAY:\n${keyTakeaway}\n\n`;
        }
        textToCopy += `FORMATTED TRANSCRIPT:\n${processedFormattedText}\n\n`;
      }
      
      // Always add the original text
      textToCopy += `ORIGINAL TRANSCRIPT:\n${transcriptionText}`;
      
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      toast({
        title: "All content copied",
        description: "Both formatted and original transcripts have been copied to clipboard.",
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
      const textToDownload = getActiveText();
      
      // Create a blob with the text content
      const blob = new Blob([textToDownload], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      
      // Determine file name based on active tab
      const filePrefix = activeTab === "formatted" ? "formatted" : "original";
      
      // Create an anchor element and trigger download
      const a = document.createElement('a');
      a.href = url;
      a.download = `tiktok-${filePrefix}-${new Date().toISOString().split('T')[0]}.txt`;
      document.body.appendChild(a);
      a.click();
      
      // Clean up
      URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Download started",
        description: `Your ${activeTab === "formatted" ? "formatted" : "original"} transcription is being downloaded as a text file.`,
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
      const textToShare = getActiveText();
      const title = activeTab === "formatted" ? "Formatted TikTok Transcription" : "TikTok Transcription";
      
      if (navigator.share) {
        await navigator.share({
          title: title,
          text: textToShare
        });
        toast({
          title: "Sharing...",
          description: `Opening share dialog for your ${activeTab === "formatted" ? "formatted" : "original"} transcription.`,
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
            {formattedText && (
              <Button 
                variant="outline" 
                size="sm"
                className="text-primary border-primary hover:bg-primary/10"
                onClick={copyAllToClipboard}
              >
                <ScrollText className="h-4 w-4 mr-1" /> Copy All
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <Tabs 
            defaultValue="formatted" 
            value={!formattedText ? "original" : undefined}
            className="mb-4"
            onValueChange={(value) => setActiveTab(value)}
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="original" className="flex items-center">
                <FileText className="h-4 w-4 mr-1" /> 
                <span className="truncate">Original</span>
              </TabsTrigger>
              <TabsTrigger 
                value="formatted" 
                disabled={!formattedText}
                className="flex items-center"
              >
                <FileDigit className="h-4 w-4 mr-1" /> 
                <span className="truncate">{videoType ? `Formatted` : 'Formatted'}</span>
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="original" className="mt-4">
              <div className="bg-gray-50 p-4 rounded-md border border-gray-100 text-gray-800 max-h-80 overflow-y-auto">
                {transcriptionText.split('\n').map((paragraph, index) => (
                  <p key={index} className={index > 0 ? "mt-4" : ""}>
                    {paragraph || <br />}
                  </p>
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="formatted" className="mt-4">
              {processedFormattedText ? (
                <div>
                  {contentTitle && (
                    <div className="bg-gray-100 p-3 rounded-md border border-gray-200 text-gray-900 mb-3">
                      <h3 className="text-base font-medium">{contentTitle}</h3>
                    </div>
                  )}
                  
                  {keyTakeaway && (
                    <div className="bg-blue-50 p-4 rounded-md border border-blue-100 text-blue-900 mb-4">
                      <h3 className="text-sm font-medium mb-1">Key Takeaway:</h3>
                      <p className="text-sm">{keyTakeaway}</p>
                    </div>
                  )}
                  
                  {contentTags && contentTags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {contentTags.map((tag, index) => {
                        // Assign different colors to different tag positions
                        const tagColors = [
                          "bg-purple-100 text-purple-800 border-purple-200",
                          "bg-green-100 text-green-800 border-green-200",
                          "bg-amber-100 text-amber-800 border-amber-200"
                        ];
                        const colorClass = tagColors[index % tagColors.length];
                        
                        return (
                          <span 
                            key={index} 
                            className={`px-2.5 py-0.5 rounded-full text-xs border ${colorClass}`}
                          >
                            {tag}
                          </span>
                        );
                      })}
                    </div>
                  )}
                  <div className="bg-gray-50 p-4 rounded-md border border-gray-100 text-gray-800 max-h-80 overflow-y-auto">
                    <div className="prose prose-sm max-w-none">
                      {processedFormattedText.split('\n').map((line, index) => {
                        // Check if line is a heading (starts with #)
                        if (line.startsWith('#')) {
                          const level = line.match(/^#+/)?.[0].length || 1;
                          const text = line.replace(/^#+\s*/, '');
                          
                          if (level === 1) {
                            return <h2 key={index} className="text-xl font-bold mt-4 mb-2">{text}</h2>;
                          } else if (level === 2) {
                            return <h3 key={index} className="text-lg font-semibold mt-3 mb-2">{text}</h3>;
                          } else {
                            return <h4 key={index} className="text-base font-medium mt-2 mb-1">{text}</h4>;
                          }
                        }
                        
                        // Check if line is a list item (starts with - or 1.)
                        if (line.match(/^\s*[\-\*]\s+/)) {
                          const text = line.replace(/^\s*[\-\*]\s+/, '');
                          return <li key={index} className="ml-4">{text}</li>;
                        }
                        
                        if (line.match(/^\s*\d+\.\s+/)) {
                          const text = line.replace(/^\s*\d+\.\s+/, '');
                          return <li key={index} className="ml-4 list-decimal">{text}</li>;
                        }
                        
                        // Regular paragraph
                        return line ? <p key={index} className={index > 0 ? "mt-2" : ""}>{line}</p> : <br key={index} />;
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-gray-50 p-4 rounded-md border border-gray-100 text-gray-500 text-center">
                  <p>AI formatting not available for this transcription</p>
                  {videoType && videoType.includes("Error") && (
                    <p className="text-sm mt-2 text-gray-400">{videoType}</p>
                  )}
                </div>
              )}
            </TabsContent>
          </Tabs>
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
