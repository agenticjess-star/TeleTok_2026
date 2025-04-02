import { apiRequest } from "@/lib/queryClient";

interface TranscriptionResponse {
  text: string;
  url: string;
}

export async function transcribe(url: string): Promise<TranscriptionResponse> {
  const res = await apiRequest("POST", "/api/transcribe", { url });
  return res.json();
}
