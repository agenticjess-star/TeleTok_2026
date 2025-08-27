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
      <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
        <div className="mobile-safe flex h-14 items-center justify-between">
          <Link href="/">
            <div className="flex items-center space-x-2">
              <div className="glacier-glow rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 px-3 py-1.5 text-white font-bold text-lg">
                TTT
              </div>
            </div>
          </Link>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <div className="mt-6 space-y-3">
                {isAuthenticated ? (
                  <>
                    <Link href="/">
                      <Button
                        variant={location === "/" ? "secondary" : "ghost"}
                        className="w-full justify-start"
                      >
                        <div className="mr-2 h-4 w-4 rounded bg-gradient-to-r from-purple-500 to-pink-500" />
                        TTT
                      </Button>
                    </Link>
                    <Link href="/account">
                      <Button
                        variant={location === "/account" ? "secondary" : "ghost"}
                        className="w-full justify-start"
                      >
                        <User className="mr-2 h-4 w-4" />
                        Profile
                      </Button>
                    </Link>
                    <Link href="/archive">
                      <Button
                        variant={location === "/archive" ? "secondary" : "ghost"}
                        className="w-full justify-start"
                      >
                        <History className="mr-2 h-4 w-4" />
                        History
                      </Button>
                    </Link>
                    <Link href="/groups">
                      <Button
                        variant={location === "/groups" ? "secondary" : "ghost"}
                        className="w-full justify-start"
                      >
                        <Users className="mr-2 h-4 w-4" />
                        Groups
                      </Button>
                    </Link>
                    <div className="pt-4 border-t">
                      <Button
                        variant="outline"
                        className="w-full justify-start"
                        onClick={signOut}
                      >
                        <LogIn className="mr-2 h-4 w-4" />
                        Sign Out
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <Button
                      className="w-full elevated-button"
                      onClick={handleSignIn}
                    >
                      <LogIn className="mr-2 h-4 w-4" />
                      Sign In
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={handleSignUp}
                    >
                      <User className="mr-2 h-4 w-4" />
                      Sign Up
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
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