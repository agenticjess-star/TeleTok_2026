import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import { AuthProvider } from "./contexts/AuthContext";
import { useState, useEffect } from "react";
import AuthModal from "./components/auth/AuthModal";
import WelcomeModal from "./components/auth/WelcomeModal";
import { useAuth } from "./contexts/AuthContext";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AuthWrapper() {
  const { 
    isAuthenticated,
    isFirstTimeUser,
    completeOnboarding,
    firstTranscriptionCompleted
  } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);

  useEffect(() => {
    // Show auth modal if not authenticated
    if (!isAuthenticated) {
      setShowAuthModal(true);
    } else {
      setShowAuthModal(false);
      
      // Show welcome modal for first-time users who aren't onboarded yet
      if (isFirstTimeUser) {
        setShowWelcomeModal(true);
      } else {
        setShowWelcomeModal(false);
      }
    }
  }, [isAuthenticated, isFirstTimeUser]);

  const handleStartTranscribing = () => {
    setShowWelcomeModal(false);
    completeOnboarding();
  };

  return (
    <>
      <Router />
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
      />
      <WelcomeModal 
        isOpen={showWelcomeModal} 
        onClose={() => setShowWelcomeModal(false)}
        onStartTranscribing={handleStartTranscribing}
      />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AuthWrapper />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
