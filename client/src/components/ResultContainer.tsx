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
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-2">
        <div>
          <h3 className="text-2xl font-bold tracking-tight text-slate-900">
            {contentTitle || "Transcription Result"}
          </h3>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 uppercase tracking-wider">
              {videoType || "TikTok Video"}
            </span>
            <span className="text-xs text-slate-400 font-medium">{wordCount} words</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm"
            className={`h-10 px-4 rounded-xl border-slate-200 transition-all ${
              copied ? 'bg-green-50 text-green-600 border-green-200' : 'text-slate-600 hover:bg-slate-50'
            }`}
            onClick={copyTranscriptionToClipboard}
          >
            {copied ? (
              <><Check className="h-4 w-4 mr-2" /> Copied</>
            ) : (
              <><Copy className="h-4 w-4 mr-2" /> Copy</>
            )}
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            className="h-10 px-4 rounded-xl border-slate-200 text-slate-600 hover:bg-slate-50"
            onClick={shareTranscription}
          >
            <Share2 className="h-4 w-4 mr-2" /> Share
          </Button>
        </div>
      </div>

      <div className="premium-card overflow-hidden bg-white">
        <Tabs 
          defaultValue="formatted" 
          value={!formattedText ? "original" : undefined}
          onValueChange={(value) => setActiveTab(value)}
          className="w-full"
        >
          <div className="px-6 pt-6">
            <TabsList className="w-full max-w-md bg-slate-100/50 p-1 rounded-xl">
              <TabsTrigger 
                value="formatted" 
                disabled={!formattedText}
                className="flex-1 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all"
              >
                <FileDigit className="h-4 w-4 mr-2" /> AI Summary
              </TabsTrigger>
              <TabsTrigger 
                value="original" 
                className="flex-1 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all"
              >
                <FileText className="h-4 w-4 mr-2" /> Transcript
              </TabsTrigger>
            </TabsList>
          </div>
          
          <div className="p-6">
            <TabsContent value="original" className="mt-0">
              <div className="bg-slate-50/50 p-6 rounded-2xl border border-slate-100 text-slate-700 leading-relaxed max-h-[500px] overflow-y-auto">
                {transcriptionText.split('\n').map((paragraph, index) => (
                  <p key={index} className={index > 0 ? "mt-4" : ""}>
                    {paragraph || <br />}
                  </p>
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="formatted" className="mt-0 space-y-6">
              {processedFormattedText ? (
                <div className="space-y-6">
                  {keyTakeaway && (
                    <div className="bg-primary/5 p-6 rounded-2xl border border-primary/10 text-slate-900">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-primary mb-2">Key Takeaway</h3>
                      <p className="text-lg font-medium leading-snug">{keyTakeaway}</p>
                    </div>
                  )}
                  
                  {contentTags && contentTags.length > 0 && (
                    <div className="flex flex-wrap gap-2 px-1">
                      {contentTags.map((tag, index) => (
                        <span 
                          key={index} 
                          className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="bg-slate-50/50 p-6 rounded-2xl border border-slate-100 text-slate-700 max-h-[500px] overflow-y-auto">
                    <div className="prose prose-slate max-w-none prose-p:leading-relaxed">
                      {processedFormattedText.split('\n').map((line, index) => {
                        if (line.startsWith('#')) {
                          const level = line.match(/^#+/)?.[0].length || 1;
                          const text = line.replace(/^#+\s*/, '');
                          if (level === 1) return <h2 key={index} className="text-2xl font-bold mt-6 mb-4 text-slate-900">{text}</h2>;
                          if (level === 2) return <h3 key={index} className="text-xl font-bold mt-5 mb-3 text-slate-800">{text}</h3>;
                          return <h4 key={index} className="text-lg font-semibold mt-4 mb-2 text-slate-800">{text}</h4>;
                        }
                        if (line.match(/^\s*[\-\*]\s+/)) {
                          const text = line.replace(/^\s*[\-\*]\s+/, '');
                          return <li key={index} className="ml-4 mb-1">{text}</li>;
                        }
                        return line ? <p key={index} className={index > 0 ? "mt-3" : ""}>{line}</p> : <br key={index} />;
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-20 text-center text-slate-400 font-medium">
                  AI formatting not available
                </div>
              )}
            </TabsContent>
          </div>
        </Tabs>

        <div className="px-6 py-5 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={downloadTranscription}
            className="text-slate-500 hover:text-slate-900 h-10 px-4 rounded-xl"
          >
            <Download className="h-4 w-4 mr-2" /> Download .txt
          </Button>
          <Button 
            variant="ghost"
            size="sm"
            onClick={onNewTranscription}
            className="text-primary hover:bg-primary/5 h-10 px-4 rounded-xl font-semibold"
          >
            <RotateCcw className="h-4 w-4 mr-2" /> New Video
          </Button>
        </div>
      </div>
    </div>
  );
}
