import { Menu, User, LogIn, History, Users, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import AuthModal from "@/components/auth/AuthModal";
import { HelpDrawer } from "@/components/HelpDrawer";

export function MobileHeader() {
  const { user, isAuthenticated, signOut } = useAuth();
  const [location] = useLocation();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");

  const handleSignIn = () => {
    setAuthMode("signin");
    setShowAuthModal(true);
  };

  const handleSignUp = () => {
    setAuthMode("signup");
    setShowAuthModal(true);
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/80 backdrop-blur-2xl">
        <div className="mobile-safe flex h-20 items-center justify-between px-6">
          <Link href="/">
            <div className="flex flex-col cursor-pointer">
              <span className="text-xl font-black tracking-tighter text-slate-900 leading-none">
                TTT.
              </span>
              <span className="text-[10px] font-bold text-primary uppercase tracking-widest mt-0.5">
                Pro Transcriber
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            {!isAuthenticated ? (
              <Button 
                variant="secondary" 
                size="sm" 
                onClick={handleSignIn}
                className="rounded-full px-5 h-10 font-bold text-xs uppercase tracking-widest bg-slate-100 text-slate-900 border-none shadow-none"
              >
                Sign In
              </Button>
            ) : (
              <div className="size-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center">
                <User className="size-5 text-slate-600" />
              </div>
            )}
          </div>
        </div>
      </header>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        defaultView={authMode}
      />
    </>
  );
}