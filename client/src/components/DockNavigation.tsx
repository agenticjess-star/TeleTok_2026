import { Home, History, Users, User, HelpCircle } from "lucide-react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { HelpDrawer } from "@/components/HelpDrawer";
import { motion } from "framer-motion";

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
    <nav className="pwa-dock">
      {navigationItems.map((item) => {
        const isActive = location === item.href;
        return (
          <Link key={item.label} href={item.href}>
            <div className={cn(
              "pwa-dock-item",
              isActive ? "text-primary" : "text-slate-400 hover:text-slate-600"
            )}>
              <item.icon className={cn("size-6 transition-transform duration-300", isActive && "scale-110")} />
              {isActive && (
                <motion.div 
                  layoutId="dock-active"
                  className="absolute -bottom-1 size-1 bg-primary rounded-full"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
            </div>
          </Link>
        );
      })}
      <div className="w-px h-6 bg-slate-200/50 mx-1" />
      <div className="pwa-dock-item text-slate-400">
        <HelpDrawer />
      </div>
    </nav>
  );
}
