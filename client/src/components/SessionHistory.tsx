import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Calendar, Clock, ExternalLink } from "lucide-react";
import { format } from "date-fns";

interface SessionTranscription {
  id: string;
  tiktok_url: string;
  transcription_text: string;
  formatted_text?: string;
  content_title?: string;
  created_at: Date;
}

interface SessionHistoryProps {
  onUpgradePrompt: () => void;
}

const MAX_FREE_TRANSCRIPTIONS = 2;

export function SessionHistory({ onUpgradePrompt }: SessionHistoryProps) {
  const [sessionTranscriptions, setSessionTranscriptions] = useState<SessionTranscription[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem("ttt_session_transcriptions");
    if (stored) {
      const parsed = JSON.parse(stored).map((t: any) => ({
        ...t,
        created_at: new Date(t.created_at)
      }));
      setSessionTranscriptions(parsed);
    }
  }, []);

  const addTranscription = (transcription: Omit<SessionTranscription, 'id' | 'created_at'>) => {
    const newTranscription: SessionTranscription = {
      ...transcription,
      id: crypto.randomUUID(),
      created_at: new Date()
    };

    const updated = [newTranscription, ...sessionTranscriptions].slice(0, MAX_FREE_TRANSCRIPTIONS);
    setSessionTranscriptions(updated);
    localStorage.setItem("ttt_session_transcriptions", JSON.stringify(updated));
  };

  const removeTranscription = (id: string) => {
    const updated = sessionTranscriptions.filter(t => t.id !== id);
    setSessionTranscriptions(updated);
    localStorage.setItem("ttt_session_transcriptions", JSON.stringify(updated));
  };

  const clearHistory = () => {
    setSessionTranscriptions([]);
    localStorage.removeItem("ttt_session_transcriptions");
  };

  const canAddMore = sessionTranscriptions.length < MAX_FREE_TRANSCRIPTIONS;

  // Expose addTranscription function globally for TranscriptionForm to use
  useEffect(() => {
    (window as any).addSessionTranscription = addTranscription;
    return () => {
      delete (window as any).addSessionTranscription;
    };
  }, [sessionTranscriptions]);

  if (sessionTranscriptions.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Recent Transcriptions</h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={clearHistory}
          className="text-gray-500 hover:text-gray-700"
        >
          <Trash2 className="h-4 w-4 mr-1" />
          Clear
        </Button>
      </div>

      <div className="space-y-3">
        {sessionTranscriptions.map((transcription) => (
          <Card key={transcription.id} className="glacier-card">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-sm font-medium line-clamp-1">
                    {transcription.content_title || "TikTok Transcription"}
                  </CardTitle>
                  <div className="flex items-center space-x-3 mt-1 text-xs text-gray-500">
                    <div className="flex items-center">
                      <Calendar className="h-3 w-3 mr-1" />
                      {format(transcription.created_at, "MMM d")}
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      {format(transcription.created_at, "h:mm a")}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-1 ml-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => window.open(transcription.tiktok_url, '_blank')}
                  >
                    <ExternalLink className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-gray-400 hover:text-red-500"
                    onClick={() => removeTranscription(transcription.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-xs text-gray-600 line-clamp-2">
                {transcription.formatted_text || transcription.transcription_text}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {!canAddMore && (
        <Card className="glacier-card border-dashed border-2 border-purple-200">
          <CardContent className="text-center py-6">
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-900">
                You've reached your limit of {MAX_FREE_TRANSCRIPTIONS} transcriptions
              </p>
              <p className="text-xs text-gray-600">
                Sign up for unlimited transcriptions and advanced features
              </p>
              <Button
                className="elevated-button mt-3"
                size="sm"
                onClick={onUpgradePrompt}
              >
                Sign Up for More
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}