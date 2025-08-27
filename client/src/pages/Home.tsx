import TranscriptionForm from "@/components/TranscriptionForm";
import LoadingIndicator from "@/components/LoadingIndicator";
import ResultContainer from "@/components/ResultContainer";
import ErrorMessage from "@/components/ErrorMessage";
import TipsCard from "@/components/TipsCard";
import FAQSection from "@/components/FAQSection";
import TranscriptionHistory from "@/components/TranscriptionHistory";
import UpgradeCard from "@/components/auth/UpgradeCard";
import { MobileHeader } from "@/components/MobileHeader";
import { SessionHistory } from "@/components/SessionHistory";
import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { transcribe, TranscriptionResponse } from "@/lib/transcription";
import { useAuth } from "@/contexts/AuthContext";
import AuthModal from "@/components/auth/AuthModal";
import { Button } from "@/components/ui/button";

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
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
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
      
      // Add to session history for non-authenticated users
      if (!isAuthenticated && (window as any).addSessionTranscription) {
        (window as any).addSessionTranscription({
          tiktok_url: url,
          transcription_text: data.text,
          formatted_text: data.formatted_text,
          content_title: data.content_title
        });
      }
      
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

  const handleUpgradePrompt = () => {
    setAuthMode("signup");
    setShowAuthModal(true);
  };

  return (
    <div className="min-h-screen">
      <MobileHeader />
      
      <main className="mobile-safe py-6 space-y-6">
        {/* Primary Action Card - Elevated with glacier theme */}
        <div className="glacier-card rounded-2xl overflow-hidden">
          <div className="p-6">
            <div className="text-center mb-6">
              <h2 className="text-xl font-medium text-gray-900 mb-2">
                Start Transcribing
              </h2>
              <p className="text-sm text-gray-600">
                Paste your TikTok video URL below
              </p>
            </div>
            <TranscriptionForm onSubmit={handleSubmit} />
          </div>
        </div>

        {/* Dynamic Content States */}
        {transcriptionMutation.isPending && (
          <div className="glacier-card rounded-2xl p-8">
            <LoadingIndicator />
          </div>
        )}

        {errorMessage && (
          <div className="glacier-card rounded-2xl overflow-hidden">
            <ErrorMessage errorText={errorMessage} />
          </div>
        )}

        {transcriptionResult && (
          <>
            <div className="glacier-card rounded-2xl overflow-hidden">
              <ResultContainer 
                transcriptionText={transcriptionResult}
                formattedText={formattedText}
                videoType={videoType}
                keyTakeaway={keyTakeaway}
                contentTags={contentTags}
                contentTitle={contentTitle}
                onNewTranscription={resetUI} 
              />
            </div>
            
            {/* New Transcription Button - Prominently displayed */}
            <div className="text-center mt-6">
              <Button 
                onClick={resetUI}
                size="lg"
                className="elevated-button px-8 py-3 text-lg font-medium rounded-xl"
              >
                Transcribe Another Video
              </Button>
            </div>
          </>
        )}

        {/* Session History for non-authenticated users - Only show when no active transcription */}
        {!isAuthenticated && !transcriptionMutation.isPending && !transcriptionResult && (
          <SessionHistory onUpgradePrompt={handleUpgradePrompt} />
        )}

        {/* Recent Transcriptions for authenticated users - Only show when no active transcription */}
        {isAuthenticated && !transcriptionMutation.isPending && !transcriptionResult && (
          <div className="glacier-card rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-medium text-gray-900">Recent Transcriptions</h2>
              <p className="text-sm text-gray-600 mt-1">Your recently processed videos</p>
            </div>
            <TranscriptionHistory onSelectTranscription={handleSelectFromHistory} />
          </div>
        )}
      </main>

      {/* Upgrade Modal */}
      {showUpgradeCard && (
        <UpgradeCard 
          onClose={() => setShowUpgradeCard(false)} 
          onUpgrade={handleUpgrade} 
        />
      )}

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        defaultView={authMode}
      />
    </div>
  );
}
