import { Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useState, useEffect } from "react";

export default function LoadingIndicator() {
  const [progress, setProgress] = useState(0);
  
  // Simulate progress for better UX
  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prevProgress) => {
        // Slowly increase up to 90%, then wait for actual completion
        if (prevProgress >= 90) {
          clearInterval(timer);
          return 90;
        }
        return prevProgress + (Math.random() * 2);
      });
    }, 1000);
    
    return () => {
      clearInterval(timer);
    };
  }, []);
  
  return (
    <div className="py-12 px-6 flex flex-col items-center text-center">
      <div className="relative mb-8">
        <div className="w-20 h-20 rounded-full border-4 border-purple-200 border-t-purple-500 animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 opacity-60 glacier-glow"></div>
        </div>
      </div>
      
      <h2 className="text-2xl font-medium text-gray-900 mb-3">Processing Your Video</h2>
      <p className="text-gray-600 mb-8 max-w-sm">
        Converting TikTok video to readable text using AI transcription
      </p>
      
      <div className="w-full max-w-md mb-6">
        <Progress value={progress} className="h-3 bg-gray-200" />
        <p className="text-xs text-gray-500 mt-2">{Math.round(progress)}% complete</p>
      </div>
      
      <div className="space-y-4 w-full max-w-md">
        <div className="flex items-center text-sm">
          <div className="w-6 h-6 mr-3 rounded-full bg-purple-100 flex items-center justify-center">
            <div className={`w-3 h-3 rounded-full transition-colors ${progress > 10 ? 'bg-purple-500' : 'bg-gray-300'}`}></div>
          </div>
          <span className={`font-medium transition-colors ${progress > 10 ? 'text-gray-900' : 'text-gray-500'}`}>Downloading TikTok video</span>
        </div>
        
        <div className="flex items-center text-sm">
          <div className="w-6 h-6 mr-3 rounded-full bg-purple-100 flex items-center justify-center">
            <div className={`w-3 h-3 rounded-full transition-colors ${progress > 40 ? 'bg-purple-500' : 'bg-gray-300'}`}></div>
          </div>
          <span className={`font-medium transition-colors ${progress > 40 ? 'text-gray-900' : 'text-gray-500'}`}>Extracting audio content</span>
        </div>
        
        <div className="flex items-center text-sm">
          <div className="w-6 h-6 mr-3 rounded-full bg-purple-100 flex items-center justify-center">
            <div className={`w-3 h-3 rounded-full transition-colors ${progress > 60 ? 'bg-purple-500' : 'bg-gray-300'}`}></div>
          </div>
          <span className={`font-medium transition-colors ${progress > 60 ? 'text-gray-900' : 'text-gray-500'}`}>Converting speech to text</span>
        </div>
        
        <div className="flex items-center text-sm">
          <div className="w-6 h-6 mr-3 rounded-full bg-purple-100 flex items-center justify-center">
            <div className={`w-3 h-3 rounded-full transition-colors ${progress > 80 ? 'bg-purple-500' : 'bg-gray-300'}`}></div>
          </div>
          <span className={`font-medium transition-colors ${progress > 80 ? 'text-gray-900' : 'text-gray-500'}`}>AI formatting & analysis</span>
        </div>
      </div>
      
      <p className="text-gray-500 text-xs mt-8 max-w-xs">
        This usually takes 30-60 seconds depending on video length
      </p>
    </div>
  );
}
