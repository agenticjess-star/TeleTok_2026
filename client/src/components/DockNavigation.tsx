import { Home, History, Users, User, HelpCircle } from "lucide-react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Dock, DockIcon } from "@/components/magicui/dock";
import { useAuth } from "@/contexts/AuthContext";
import { HelpDrawer } from "@/components/HelpDrawer";

const navigationItems = [
  { href: "/", icon: Home, label: "Home" },
  { href: "/archive", icon: History, label: "Archive" },
  { href: "/groups", icon: Users, label: "Groups" },
  { href: "/account", icon: User, label: "Account" },
];

export function DockNavigation() {
  const { isAuthenticated } = useAuth();
  const [location] = useLocation();

  if (!isAuthenticated) return null;

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
      <TooltipProvider>
        <Dock direction="middle" className="glacier-card border-white/20 bg-white/80 backdrop-blur-xl">
          {navigationItems.map((item) => (
            <DockIcon key={item.label}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link
                    href={item.href}
                    className={cn(
                      buttonVariants({ variant: "ghost", size: "icon" }),
                      "size-12 rounded-full transition-all duration-200",
                      location === item.href 
                        ? "bg-purple-100 text-purple-600 shadow-lg" 
                        : "text-gray-600 hover:text-purple-600 hover:bg-purple-50"
                    )}
                  >
                    <item.icon className="size-5" />
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="top" className="glacier-card border-white/20">
                  <p className="font-medium">{item.label}</p>
                </TooltipContent>
              </Tooltip>
            </DockIcon>
          ))}
          
          <Separator orientation="vertical" className="h-8 bg-gray-200" />
          
          <DockIcon>
            <HelpDrawer />
          </DockIcon>
        </Dock>
      </TooltipProvider>
    </div>
  );
}