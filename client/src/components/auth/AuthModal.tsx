import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import SignInForm from "./SignInForm";
import SignUpForm from "./SignUpForm";
import { useAuth } from "@/contexts/AuthContext";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultView?: "signin" | "signup";
}

export default function AuthModal({ 
  isOpen, 
  onClose, 
  defaultView = "signin" 
}: AuthModalProps) {
  const [view, setView] = useState<"signin" | "signup">(defaultView);
  const { isAuthenticated } = useAuth();

  // Close the modal if the user is authenticated
  if (isAuthenticated && isOpen) {
    onClose();
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl">
            {view === "signin" ? "Sign In" : "Create Account"}
          </DialogTitle>
          <DialogDescription className="text-center">
            {view === "signin" 
              ? "Sign in to your account to access your transcriptions."
              : "Create an account to save and access your transcriptions."}
          </DialogDescription>
        </DialogHeader>

        {view === "signin" ? (
          <SignInForm 
            onSuccess={onClose} 
            onCreateAccount={() => setView("signup")} 
          />
        ) : (
          <SignUpForm 
            onSuccess={() => setView("signin")} 
            onSignIn={() => setView("signin")} 
          />
        )}
      </DialogContent>
    </Dialog>
  );
}