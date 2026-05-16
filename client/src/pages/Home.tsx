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
import { Bot, Zap, Search, BookOpen, ArrowRight } from "lucide-react";

function HeroSection({ onSignUp }: { onSignUp: () => void }) {
  return (
    <section className="px-4 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="text-center space-y-3"
      >
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase mb-2">
          <Zap className="h-3 w-3" /> TikTok → Text, instantly
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl leading-[1.1]">
          Turn any TikTok into<br />
          <span className="text-primary">searchable knowledge</span>
        </h1>
        <p className="text-base text-slate-500 max-w-sm mx-auto leading-relaxed">
          Paste a link. Get a full transcript, AI summary, key takeaways, and tags — in seconds.
        </p>
      </motion.div>

      {/* Value props */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="grid grid-cols-3 gap-3 max-w-sm mx-auto"
      >
        {[
          { icon: Search, label: "Search it" },
          { icon: BookOpen, label: "Save it" },
          { icon: Bot, label: "Via Telegram" },
        ].map(({ icon: Icon, label }) => (
          <div key={label} className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
            <Icon className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium text-slate-600">{label}</span>
          </div>
        ))}
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
        className="text-center text-xs text-slate-400 max-w-xs mx-auto"
      >
        Works anywhere TikTok is shared — paste a link, share text, or even send it straight from your Telegram bot.
      </motion.p>
    </section>
  );
}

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

  const handleUpgrade = () => setShowUpgradeCard(false);
  const handleUpgradePrompt = () => {
    setAuthMode("signup");
    setShowAuthModal(true);
  };

  const isIdle = !transcriptionMutation.isPending && !transcriptionResult && !errorMessage;

  return (
    <div className="min-h-screen pb-20">
      <MobileHeader />

      <main className="mobile-safe py-8 pb-32 space-y-8 page-enter">
        {/* Hero — only show when idle */}
        <AnimatePresence>
          {isIdle && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <HeroSection onSignUp={handleUpgradePrompt} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Primary Action Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="pwa-card mx-4"
        >
          <div className="p-6 sm:p-8">
            {isIdle && (
              <p className="text-sm font-medium text-slate-700 mb-4">
                Paste a TikTok URL, share text, or a short link
              </p>
            )}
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
              className="premium-card p-12 text-center mx-4"
            >
              <LoadingIndicator />
            </motion.div>
          )}

          {errorMessage && !transcriptionMutation.isPending && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="premium-card overflow-hidden mx-4"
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
              className="space-y-6 mx-4"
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
        {isIdle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="space-y-12 mx-4"
          >
            {!isAuthenticated ? (
              <SessionHistory onUpgradePrompt={handleUpgradePrompt} />
            ) : (
              <div className="premium-card overflow-hidden">
                <div className="p-6 sm:p-8 border-b border-slate-100">
                  <h2 className="text-xl font-semibold text-slate-900">Recent Transcriptions</h2>
                  <p className="text-slate-500 mt-1 text-sm">From the web app and your Telegram bot</p>
                </div>
                <TranscriptionHistory onSelectTranscription={handleSelectFromHistory} />
              </div>
            )}
          </motion.div>
        )}

        {/* Telegram CTA for signed-in users without bot configured */}
        {isIdle && isAuthenticated && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mx-4"
          >
            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5 flex items-center gap-4">
              <div className="p-2.5 bg-blue-100 rounded-xl shrink-0">
                <Bot className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-blue-900">Connect your Telegram bot</p>
                <p className="text-xs text-blue-600 mt-0.5">Send TikTok links from any chat — they'll appear in your history here.</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="border-blue-200 text-blue-700 hover:bg-blue-100 shrink-0"
                onClick={() => window.location.href = "/account"}
              >
                Set up <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </div>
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
