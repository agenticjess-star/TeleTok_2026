import TranscriptionForm from "@/components/TranscriptionForm";
import LoadingIndicator from "@/components/LoadingIndicator";
import ResultContainer from "@/components/ResultContainer";
import ErrorMessage from "@/components/ErrorMessage";
import TranscriptionHistory from "@/components/TranscriptionHistory";
import UpgradeCard from "@/components/auth/UpgradeCard";
import { MobileHeader } from "@/components/MobileHeader";
import { SessionHistory } from "@/components/SessionHistory";
import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { transcribe, TranscriptionResponse } from "@/lib/transcription";
import { useAuth } from "@/contexts/AuthContext";
import AuthModal from "@/components/auth/AuthModal";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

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
      
      if (!isAuthenticated && (window as any).addSessionTranscription) {
        (window as any).addSessionTranscription({
          tiktok_url: url,
          transcription_text: data.text,
          formatted_text: data.formatted_text,
          content_title: data.content_title
        });
      }
      
      queryClient.invalidateQueries({ queryKey: ["/api/transcriptions"] });
    },
    onError: (error) => {
      let errorMsg = "An unknown error occurred during transcription";
      if (error instanceof Error) errorMsg = error.message;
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

  const handleSelectFromHistory = (text: string) => {
    setTranscriptionResult(text);
    setErrorMessage("");
    transcriptionMutation.reset();
  };
  
  useEffect(() => {
    if (isAuthenticated && transcriptionResult && !firstTranscriptionCompleted) {
      setFirstTranscriptionCompleted(true);
      setShowUpgradeCard(true);
    }
  }, [isAuthenticated, transcriptionResult, firstTranscriptionCompleted, setFirstTranscriptionCompleted]);
  
  const handleUpgrade = () => {
    setShowUpgradeCard(false);
  };

  const handleUpgradePrompt = () => {
    setAuthMode("signup");
    setShowAuthModal(true);
  };

  return (
    <div className="min-h-screen pb-20">
      <MobileHeader />
      
      <main className="mobile-safe py-8 pb-32 space-y-10 page-enter">
        {/* Hero Section */}
        <section className="text-center space-y-3 px-4">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl"
          >
            TikTok <span className="text-primary">Transcriber</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="text-base text-slate-500 max-w-md mx-auto leading-relaxed"
          >
            The fastest way to turn TikTok videos into structured, readable content.
          </motion.p>
        </section>

        {/* Primary Action Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="pwa-card mx-4"
        >
          <div className="p-8">
            <TranscriptionForm onSubmit={handleSubmit} />
          </div>
        </motion.div>

        {/* Dynamic Content States */}
        <AnimatePresence mode="wait">
          {transcriptionMutation.isPending && (
            <motion.div 
              key="loading"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="premium-card p-12 text-center"
            >
              <LoadingIndicator />
            </motion.div>
          )}

          {errorMessage && (
            <motion.div 
              key="error"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="premium-card overflow-hidden"
            >
              <ErrorMessage errorText={errorMessage} />
            </motion.div>
          )}

          {transcriptionResult && (
            <motion.div 
              key="result"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 100 }}
              className="space-y-8"
            >
              <div className="premium-card overflow-hidden">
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
              
              <div className="text-center">
                <Button 
                  onClick={resetUI}
                  size="lg"
                  className="premium-button px-10 h-14 text-lg font-medium rounded-2xl bg-slate-900 text-white hover:bg-slate-800 shadow-xl shadow-slate-200"
                >
                  Transcribe Another Video
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* History Sections */}
        {!transcriptionMutation.isPending && !transcriptionResult && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="space-y-12"
          >
            {!isAuthenticated ? (
              <SessionHistory onUpgradePrompt={handleUpgradePrompt} />
            ) : (
              <div className="premium-card overflow-hidden">
                <div className="p-8 border-b border-slate-100">
                  <h2 className="text-2xl font-semibold text-slate-900">Recent Transcriptions</h2>
                  <p className="text-slate-500 mt-1">Your recently processed videos</p>
                </div>
                <TranscriptionHistory onSelectTranscription={handleSelectFromHistory} />
              </div>
            )}
          </motion.div>
        )}
      </main>

      <UpgradeCard 
        isOpen={showUpgradeCard}
        onClose={() => setShowUpgradeCard(false)} 
        onUpgrade={handleUpgrade} 
      />

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        defaultView={authMode}
      />
    </div>
  );
}
