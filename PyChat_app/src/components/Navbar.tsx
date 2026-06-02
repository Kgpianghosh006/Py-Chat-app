import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sun, Moon, LogIn, LogOut } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SidebarTrigger } from "./ui/sidebar";
import { useAuth } from "./AuthContext";
import AuthModal from "./AuthModal";
import avatarImg from "@/assets/avatar.png";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<"login" | "register">("login");

  // Apply theme on mount
  useState(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  });

  const toggleTheme = () => {
    const newDark = !darkMode;
    setDarkMode(newDark);
    document.documentElement.classList.toggle("dark", newDark);
    localStorage.setItem("theme", newDark ? "dark" : "light");
  };

  const handleSignIn = () => {
    setAuthTab("login");
    setAuthModalOpen(true);
  };

  const handleSignOut = async () => {
    try {
      await logout();
    } catch {
      // silently fail
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center justify-between px-4 py-3 md:px-6">
          {/* Left: Sidebar trigger + Brand */}
          <div className="flex items-center gap-3">
            <SidebarTrigger className="hover:bg-accent transition-colors rounded-lg" />
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
                <span className="text-white text-base font-bold">P</span>
              </div>
              <span className="text-2xl sm:text-3xl font-extrabold tracking-tight gradient-text">
                Py-Chat
              </span>
            </div>
          </div>

          {/* Right: Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="rounded-xl hover:bg-accent transition-all cursor-pointer"
              title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {darkMode ? (
                <Sun className="h-[1.15rem] w-[1.15rem] text-amber-400" />
              ) : (
                <Moon className="h-[1.15rem] w-[1.15rem]" />
              )}
            </Button>

            {/* Auth Controls */}
            {isAuthenticated ? (
              <Button
                variant="default"
                size="sm"
                onClick={handleSignOut}
                className="rounded-xl hover:shadow-md transition-all cursor-pointer gap-1.5 flex"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={handleSignIn}
                className="rounded-xl border-primary/30 hover:border-primary hover:bg-primary/5 transition-all cursor-pointer gap-1.5 flex"
              >
                <LogIn className="h-4 w-4" />
                Sign In
              </Button>
            )}

            {/* Avatar + username indicator */}
            <div className="flex items-center gap-2">
              {isAuthenticated && user?.username && (
                <span className="text-xs font-medium text-muted-foreground hidden sm:block max-w-[80px] truncate">
                  {user.username}
                </span>
              )}
              <Avatar className="h-9 w-9 ring-2 ring-border hover:ring-primary/50 transition-all cursor-pointer shadow-sm">
                <AvatarImage
                  src={isAuthenticated ? avatarImg : avatarImg}
                  alt={user?.username || "User"}
                />
                <AvatarFallback className="bg-gradient-to-br from-purple-500 to-blue-600 text-white text-sm font-semibold">
                  {user?.username?.[0]?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>
        </div>
      </header>

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialTab={authTab}
      />
    </>
  );
}