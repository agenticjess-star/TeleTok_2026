import { Switch, Route, Link, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Account from "@/pages/Account";
import Archive from "@/pages/Archive";
import Groups from "@/pages/Groups";
import CheckoutSuccess from "@/pages/CheckoutSuccess";
import CheckoutCancel from "@/pages/CheckoutCancel";
import { AuthProvider } from "./contexts/AuthContext";
import { useState, useEffect } from "react";
import AuthModal from "./components/auth/AuthModal";
import WelcomeModal from "./components/auth/WelcomeModal";
import { useAuth } from "./contexts/AuthContext";
import UserMenu from "./components/auth/UserMenu";
import { DockNavigation } from "./components/DockNavigation";
import { 
  SidebarProvider, 
  Sidebar, 
  SidebarContent, 
  SidebarTrigger,
  SidebarHeader,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset
} from "@/components/ui/sidebar";
import { 
  Home as HomeIcon, 
  Archive as ArchiveIcon,
  Tags as TagsIcon,
  User as UserIcon,
  Github
} from "lucide-react";
import { Button } from "@/components/ui/button";

function NavLink({ to, icon, label }: { to: string, icon: React.ReactNode, label: string }) {
  const [location] = useLocation();
  const isActive = location === to;
  
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild data-active={isActive}>
        <Link to={to} className="w-full flex items-center">
          {icon}
          <span>{label}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function AppSidebar() {
  return (
    <Sidebar>
      <SidebarHeader className="flex items-center justify-between">
        <Link to="/" className="flex items-center">
          <h1 className="text-xl font-bold">TikTok Transcriber</h1>
        </Link>
        <SidebarTrigger />
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          <NavLink 
            to="/" 
            icon={<HomeIcon className="mr-2 h-4 w-4" />} 
            label="Home" 
          />
          <NavLink 
            to="/archive" 
            icon={<ArchiveIcon className="mr-2 h-4 w-4" />} 
            label="Archive" 
          />
          <NavLink 
            to="/groups" 
            icon={<TagsIcon className="mr-2 h-4 w-4" />} 
            label="Groups" 
          />
          <NavLink 
            to="/account" 
            icon={<UserIcon className="mr-2 h-4 w-4" />} 
            label="Account" 
          />
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center justify-between mx-4">
          <Button variant="outline" size="sm" asChild>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="flex items-center">
              <Github className="mr-2 h-4 w-4" />
              <span>GitHub</span>
            </a>
          </Button>
          <UserMenu />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

function Router() {
  return (
    <div className="relative min-h-screen bg-slate-50/30 pb-20">
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/account" component={Account} />
        <Route path="/archive" component={Archive} />
        <Route path="/groups" component={Groups} />
        <Route path="/checkout/success" component={CheckoutSuccess} />
        <Route path="/checkout/cancel" component={CheckoutCancel} />
        <Route component={NotFound} />
      </Switch>
    </div>
  );
}

function AuthWrapper() {
  const { 
    isAuthenticated,
    isFirstTimeUser,
    completeOnboarding,
    firstTranscriptionCompleted
  } = useAuth();
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);

  useEffect(() => {
    // Show welcome modal for first-time users who aren't onboarded yet
    if (isAuthenticated && isFirstTimeUser) {
      setShowWelcomeModal(true);
    } else {
      setShowWelcomeModal(false);
    }
  }, [isAuthenticated, isFirstTimeUser]);

  const handleStartTranscribing = () => {
    setShowWelcomeModal(false);
    completeOnboarding();
  };

  return (
    <>
      <Router />
      <DockNavigation />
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
