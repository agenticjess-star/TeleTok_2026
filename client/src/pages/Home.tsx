import TranscriptionForm from "@/components/TranscriptionForm";
import LoadingIndicator from "@/components/LoadingIndicator";
import ResultContainer from "@/components/ResultContainer";
import ErrorMessage from "@/components/ErrorMessage";
import TipsCard from "@/components/TipsCard";
import FAQSection from "@/components/FAQSection";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { transcribe } from "@/lib/transcription";

export default function Home() {
  const [url, setUrl] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [transcriptionResult, setTranscriptionResult] = useState("");
  
  const transcriptionMutation = useMutation({
    mutationFn: transcribe,
    onSuccess: (data) => {
      setTranscriptionResult(data.text);
      setErrorMessage("");
      console.log("Transcription completed successfully:", data);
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
    setErrorMessage("");
    transcriptionMutation.reset();
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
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
    </div>
  );
}
