import { apiRequest } from "@/lib/queryClient";

export interface TranscriptionResponse {
  text: string;
  url: string;
  formatted_text?: string | null;
  video_type?: string | null;
  key_takeaway?: string | null;
  content_tags?: string[] | null;
  content_title?: string | null;
}

export async function transcribe(url: string): Promise<TranscriptionResponse> {
  const res = await apiRequest("POST", "/api/transcribe", { url });
  return res.json();
}
