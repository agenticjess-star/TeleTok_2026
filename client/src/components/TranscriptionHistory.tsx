import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { RefreshCw, Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Transcription } from "@shared/schema";

// Define the API response type
interface TranscriptionsResponse {
  transcriptions: Transcription[];
}

export interface TranscriptionHistoryProps {
  onSelectTranscription?: (text: string) => void;
}

export default function TranscriptionHistory({ onSelectTranscription }: TranscriptionHistoryProps) {
  const { toast } = useToast();
  
  // Fetch transcription history
  const { data, isLoading, isError, error, refetch } = useQuery<TranscriptionsResponse>({
    queryKey: ["/api/transcriptions"],
    refetchOnWindowFocus: false,
  });

  // Handle copy to clipboard
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text).then(
      () => {
        toast({
          title: "Copied to clipboard",
          description: "The transcription has been copied to your clipboard.",
        });
      },
      (err) => {
        console.error("Failed to copy text: ", err);
        toast({
          title: "Copy failed",
          description: "Failed to copy to clipboard.",
          variant: "destructive",
        });
      }
    );
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return formatDistanceToNow(date, { addSuffix: true });
    } catch (error) {
      return "Unknown date";
    }
  };

  // Truncate long URLs for display
  const truncateUrl = (url: string, maxLength = 35) => {
    if (url.length <= maxLength) return url;
    return url.substring(0, maxLength) + "...";
  };

  // Truncate long text for preview
  const truncateText = (text: string, maxLength = 150) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardHeader className="pb-3">
          <CardTitle className="text-xl flex justify-between items-center">
            <span>Recent Transcriptions</span>
            <Button variant="ghost" size="icon" disabled>
              <RefreshCw className="h-4 w-4" />
              <span className="sr-only">Refresh</span>
            </Button>
          </CardTitle>
          <CardDescription>Your previous transcription history</CardDescription>
        </CardHeader>
        <CardContent>
          {[1, 2, 3].map((i) => (
            <div key={i} className="mb-4">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-20 w-full" />
              </div>
              {i < 3 && <Separator className="my-4" />}
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card className="w-full">
        <CardHeader className="pb-3">
          <CardTitle className="text-xl flex justify-between items-center">
            <span>Recent Transcriptions</span>
            <Button variant="ghost" size="icon" onClick={() => refetch()}>
              <RefreshCw className="h-4 w-4" />
              <span className="sr-only">Refresh</span>
            </Button>
          </CardTitle>
          <CardDescription>Your previous transcription history</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6 text-destructive">
            <p>Failed to load transcription history.</p>
            <Button 
              variant="secondary" 
              onClick={() => refetch()}
              className="mt-2"
            >
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const transcriptions = data?.transcriptions || [];

  if (transcriptions.length === 0) {
    return (
      <Card className="w-full">
        <CardHeader className="pb-3">
          <CardTitle className="text-xl flex justify-between items-center">
            <span>Recent Transcriptions</span>
            <Button variant="ghost" size="icon" onClick={() => refetch()}>
              <RefreshCw className="h-4 w-4" />
              <span className="sr-only">Refresh</span>
            </Button>
          </CardTitle>
          <CardDescription>Your previous transcription history</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6 text-muted-foreground">
            <p>No transcriptions found. Try transcribing a TikTok video!</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-xl flex justify-between items-center">
          <span>Recent Transcriptions</span>
          <Button variant="ghost" size="icon" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4" />
            <span className="sr-only">Refresh</span>
          </Button>
        </CardTitle>
        <CardDescription>Your previous transcription history</CardDescription>
      </CardHeader>
      <CardContent className="max-h-[500px] overflow-y-auto">
        {transcriptions.map((transcription: Transcription, index: number) => (
          <div key={transcription.id} className={cn("mb-4")}>
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-start">
                <h3 className="font-medium text-sm break-all">
                  <a 
                    href={transcription.tiktok_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="hover:underline text-primary"
                  >
                    {truncateUrl(transcription.tiktok_url)}
                  </a>
                </h3>
                <span className="text-xs text-muted-foreground">
                  {formatDate(transcription.created_at.toString())}
                </span>
              </div>
              
              <div className="group relative bg-muted p-3 rounded-md text-sm">
                <p className="whitespace-pre-wrap">{truncateText(transcription.transcription_text)}</p>
                
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button 
                    variant="secondary" 
                    size="icon" 
                    className="h-7 w-7"
                    onClick={() => handleCopy(transcription.transcription_text)}
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span className="sr-only">Copy</span>
                  </Button>
                  
                  {onSelectTranscription && (
                    <Button 
                      variant="default" 
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => onSelectTranscription(transcription.transcription_text)}
                    >
                      Use This
                    </Button>
                  )}
                </div>
              </div>
            </div>
            
            {index < transcriptions.length - 1 && <Separator className="my-4" />}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}