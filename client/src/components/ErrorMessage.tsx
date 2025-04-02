import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ErrorMessageProps {
  errorText: string;
}

export default function ErrorMessage({ errorText }: ErrorMessageProps) {
  return (
    <Alert variant="destructive" className="mt-4">
      <AlertCircle className="h-4 w-4 mr-2" />
      <AlertDescription>
        {errorText}
      </AlertDescription>
    </Alert>
  );
}
