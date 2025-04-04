import TranscriptionForm from "@/components/TranscriptionForm";
import LoadingIndicator from "@/components/LoadingIndicator";
import ResultContainer from "@/components/ResultContainer";
import ErrorMessage from "@/components/ErrorMessage";
import TipsCard from "@/components/TipsCard";
import FAQSection from "@/components/FAQSection";
import TranscriptionHistory from "@/components/TranscriptionHistory";
import UpgradeCard from "@/components/auth/UpgradeCard";
import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { transcribe, TranscriptionResponse } from "@/lib/transcription";
import { useAuth } from "@/contexts/AuthContext";

export default function Home() {
  const { 
    isAuthenticated, 
    firstTranscriptionCompleted, 
    setFirstTranscriptionCompleted 
  } = useAuth();
  
  const [url, setUrl] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [transcriptionResult, setTranscriptionResult] = useState("");
  const [formattedText, setFormattedText] = useState<string | null>(null);
  const [videoType, setVideoType] = useState<string | null>(null);
  const [keyTakeaway, setKeyTakeaway] = useState<string | null>(null);
  const [contentTags, setContentTags] = useState<string[] | null>(null);
  const [contentTitle, setContentTitle] = useState<string | null>(null);
  const [showUpgradeCard, setShowUpgradeCard] = useState(false);
  const queryClient = useQueryClient();
  
  const transcriptionMutation = useMutation({
    mutationFn: transcribe,
    onSuccess: (data: TranscriptionResponse) => {
      setTranscriptionResult(data.text);
      setFormattedText(data.formatted_text || null);
      setVideoType(data.video_type || null);
      setKeyTakeaway(data.key_takeaway || null);
      setContentTags(data.content_tags || null);
      setContentTitle(data.content_title || null);
      setErrorMessage("");
      console.log("Transcription completed successfully:", data);
      // Invalidate transcriptions query to refresh history
      queryClient.invalidateQueries({ queryKey: ["/api/transcriptions"] });
    },
    onError: (error) => {
      console.error("Transcription error:", error);
      
      // Extract more detailed error message if possible
      let errorMsg = "An unknown error occurred during transcription";
      
      if (error instanceof Error) {
        errorMsg = error.message;
      }
      
      // Check if error response has more details
      try {
        if ('cause' in error && error.cause && typeof error.cause === 'object') {
          const cause = error.cause as any;
          if (cause.data && cause.data.error) {
            errorMsg = cause.data.error;
          }
        }
      } catch (parseError) {
        console.error("Error parsing error details:", parseError);
      }
      
      setErrorMessage(errorMsg);
    }
  });
  
  const handleSubmit = (url: string) => {
    setUrl(url);
    transcriptionMutation.mutate(url);
  };
  
  const resetUI = () => {
    setUrl("");
    setTranscriptionResult("");
    setFormattedText(null);
    setVideoType(null);
    setKeyTakeaway(null);
    setContentTags(null);
    setContentTitle(null);
    setErrorMessage("");
    transcriptionMutation.reset();
  };

  // Handler to set transcription from history
  const handleSelectFromHistory = (text: string) => {
    setTranscriptionResult(text);
    setErrorMessage("");
    // Reset mutation state but keep the result
    transcriptionMutation.reset();
  };
  

  
  // Check if this is a user's first successful transcription
  useEffect(() => {
    if (isAuthenticated && transcriptionResult && !firstTranscriptionCompleted) {
      // Mark first transcription as completed
      setFirstTranscriptionCompleted(true);
      // Show upgrade card after first successful transcription
      setShowUpgradeCard(true);
    }
  }, [isAuthenticated, transcriptionResult, firstTranscriptionCompleted, setFirstTranscriptionCompleted]);
  
  const handleUpgrade = () => {
    // This would integrate with your payment provider in a real implementation
    console.log("User clicked upgrade");
    setShowUpgradeCard(false);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Column - Main Form */}
          <div className="lg:w-3/5">
            {/* Header Card */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden mb-6">
              <div className="bg-primary py-4 px-6">
                <h1 className="text-primary-foreground text-center text-2xl font-bold">TikTok Transcriber</h1>
              </div>
              
              {/* Main Form Section */}
              <div className="p-6">
                <TranscriptionForm onSubmit={handleSubmit} />
                
                {transcriptionMutation.isPending && (
                  <LoadingIndicator />
                )}
                
                {transcriptionResult && (
                  <ResultContainer 
                    transcriptionText={transcriptionResult}
                    formattedText={formattedText}
                    videoType={videoType}
                    keyTakeaway={keyTakeaway}
                    contentTags={contentTags}
                    contentTitle={contentTitle}
                    onNewTranscription={resetUI} 
                  />
                )}
                
                {errorMessage && (
                  <ErrorMessage errorText={errorMessage} />
                )}
              </div>
            </div>
            
            <TipsCard />
            <FAQSection />
          </div>
          
          {/* Right Column - Transcription History */}
          <div className="lg:w-2/5">
            <TranscriptionHistory onSelectTranscription={handleSelectFromHistory} />
          </div>
        </div>
      </div>
      
      {/* Upgrade Modal */}
      {showUpgradeCard && (
        <UpgradeCard 
          onClose={() => setShowUpgradeCard(false)} 
          onUpgrade={handleUpgrade} 
        />
      )}

    </div>
  );
}
