import { Button } from "@/components/ui/button";
import { FileQuestion, Home } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50 p-4">
      <div className="text-center max-w-lg mx-auto bg-white rounded-lg shadow-sm p-8 border border-gray-200">
        <div className="mb-6 rounded-full bg-red-50 p-5 inline-block">
          <FileQuestion className="h-12 w-12 text-red-500" />
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-3">404 - Page Not Found</h1>
        
        <p className="text-gray-600 mb-8 max-w-md mx-auto">
          The page you're looking for doesn't exist or may have been moved.
          Please check the URL or return to the homepage to try again.
        </p>
        
        <Button asChild className="bg-primary hover:bg-primary/90 px-6">
          <Link href="/">
            <Home className="h-4 w-4 mr-2" /> Back to Homepage
          </Link>
        </Button>
        
        <p className="mt-6 text-sm text-gray-500">
          If you believe this is an error, please contact our support team.
        </p>
      </div>
    </div>
  );
}
