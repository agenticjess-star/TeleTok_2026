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
      <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/70 backdrop-blur-xl">
        <div className="mobile-safe flex h-16 items-center justify-between">
          <Link href="/">
            <div className="flex items-center cursor-pointer">
              <span className="text-xl font-bold tracking-tight bg-gradient-to-br from-slate-900 to-slate-500 bg-clip-text text-transparent">
                TTT
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            {!isAuthenticated && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleSignIn}
                className="text-slate-600 font-medium"
              >
                Sign In
              </Button>
            )}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full hover:bg-slate-100">
                  <Menu className="h-5 w-5 text-slate-600" />
                  <span className="sr-only">Toggle menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] border-l border-slate-100 p-0">
                <div className="flex flex-col h-full bg-white">
                  <div className="p-8 border-b border-slate-50">
                    <h2 className="text-2xl font-bold tracking-tight">Menu</h2>
                  </div>
                  <div className="flex-1 p-6 space-y-2">
                    {isAuthenticated ? (
                      <>
                        <Link href="/">
                          <Button
                            variant={location === "/" ? "secondary" : "ghost"}
                            className="w-full justify-start h-12 rounded-xl px-4"
                          >
                            <History className="mr-3 h-5 w-5" />
                            Transcribe
                          </Button>
                        </Link>
                        <Link href="/archive">
                          <Button
                            variant={location === "/archive" ? "secondary" : "ghost"}
                            className="w-full justify-start h-12 rounded-xl px-4"
                          >
                            <History className="mr-3 h-5 w-5" />
                            History
                          </Button>
                        </Link>
                        <Link href="/groups">
                          <Button
                            variant={location === "/groups" ? "secondary" : "ghost"}
                            className="w-full justify-start h-12 rounded-xl px-4"
                          >
                            <Users className="mr-3 h-5 w-5" />
                            Groups
                          </Button>
                        </Link>
                        <Link href="/account">
                          <Button
                            variant={location === "/account" ? "secondary" : "ghost"}
                            className="w-full justify-start h-12 rounded-xl px-4"
                          >
                            <Settings className="mr-3 h-5 w-5" />
                            Settings
                          </Button>
                        </Link>
                      </>
                    ) : (
                      <div className="space-y-4 pt-4">
                        <Button
                          className="w-full h-12 rounded-xl bg-slate-900 text-white"
                          onClick={handleSignIn}
                        >
                          Sign In
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full h-12 rounded-xl border-slate-200"
                          onClick={handleSignUp}
                        >
                          Create Account
                        </Button>
                      </div>
                    )}
                  </div>
                  {isAuthenticated && (
                    <div className="p-6 border-t border-slate-50">
                      <Button
                        variant="ghost"
                        className="w-full justify-start h-12 rounded-xl text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={signOut}
                      >
                        <LogIn className="mr-3 h-5 w-5" />
                        Sign Out
                      </Button>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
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