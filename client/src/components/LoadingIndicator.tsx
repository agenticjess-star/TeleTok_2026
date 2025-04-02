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
    <div className="my-6 p-6 bg-gray-50 border border-gray-100 rounded-lg flex flex-col items-center">
      <div className="animate-spin mb-4">
        <Loader2 size={32} className="text-primary" />
      </div>
      
      <h3 className="text-lg font-medium text-gray-800 mb-2">Transcribing your TikTok video...</h3>
      
      <div className="w-full max-w-md mb-4">
        <Progress value={progress} className="h-2" />
      </div>
      
      <div className="space-y-3 w-full max-w-md">
        <div className="flex items-center text-sm">
          <div className="w-5 h-5 mr-2 rounded-full bg-primary/20 flex items-center justify-center">
            <div className={`w-3 h-3 rounded-full ${progress > 10 ? 'bg-primary' : 'bg-gray-300'}`}></div>
          </div>
          <span className={progress > 10 ? 'text-gray-800' : 'text-gray-500'}>Downloading TikTok video</span>
        </div>
        
        <div className="flex items-center text-sm">
          <div className="w-5 h-5 mr-2 rounded-full bg-primary/20 flex items-center justify-center">
            <div className={`w-3 h-3 rounded-full ${progress > 40 ? 'bg-primary' : 'bg-gray-300'}`}></div>
          </div>
          <span className={progress > 40 ? 'text-gray-800' : 'text-gray-500'}>Extracting audio content</span>
        </div>
        
        <div className="flex items-center text-sm">
          <div className="w-5 h-5 mr-2 rounded-full bg-primary/20 flex items-center justify-center">
            <div className={`w-3 h-3 rounded-full ${progress > 60 ? 'bg-primary' : 'bg-gray-300'}`}></div>
          </div>
          <span className={progress > 60 ? 'text-gray-800' : 'text-gray-500'}>Converting speech to text</span>
        </div>
      </div>
      
      <p className="text-gray-500 text-sm mt-4 text-center">
        This might take a minute or two depending on the video length and internet speed.
      </p>
    </div>
  );
}
