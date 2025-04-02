import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { CheckCircle, AlertCircle } from "lucide-react";

export default function TipsCard() {
  return (
    <Card className="mb-6">
      <CardHeader className="bg-gray-700 py-3 px-6">
        <h2 className="text-white text-lg font-medium">Tips for Best Results</h2>
      </CardHeader>
      <CardContent className="p-6">
        <ul className="space-y-3 text-gray-600">
          <li className="flex items-start">
            <CheckCircle className="text-green-600 mt-1 mr-3 h-5 w-5" />
            <span>
              Use direct TikTok video links (starting with <code className="bg-gray-100 px-2 py-1 rounded text-sm">https://vm.tiktok.com/</code> or <code className="bg-gray-100 px-2 py-1 rounded text-sm">https://www.tiktok.com/</code>)
            </span>
          </li>
          <li className="flex items-start">
            <CheckCircle className="text-green-600 mt-1 mr-3 h-5 w-5" />
            <span>Videos with clear audio will produce better transcription results</span>
          </li>
          <li className="flex items-start">
            <CheckCircle className="text-green-600 mt-1 mr-3 h-5 w-5" />
            <span>The transcription process may take 30-60 seconds depending on video length</span>
          </li>
          <li className="flex items-start">
            <AlertCircle className="text-red-600 mt-1 mr-3 h-5 w-5" />
            <span>Private or restricted videos cannot be transcribed</span>
          </li>
        </ul>
      </CardContent>
    </Card>
  );
}
