import {
  MessageSquare,
  MessageSquarePlus,
  Trash2,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { NavLink, useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getSevenDaysChats,
  getTodaysChats,
  getYesterdaysChats,
  clearAllChats,
} from "@/lib/api";
import { cn } from "@/lib/utils";

interface IChat {
  id: string;
  title: string;
  created_at: string;
}

export function AppSidebar() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [recentChats, setRecentChats] = useState<IChat[]>([]);
  const [yesterdaysChats, setYesterdaysChat] = useState<IChat[]>([]);
  const [sevenDaysChats, setSevenDaysChat] = useState<IChat[]>([]);
  const [isClearing, setIsClearing] = useState(false);

  const { data: toDaysData } = useQuery<IChat[]>({
    queryKey: ["todaysChat"],
    queryFn: getTodaysChats,
  });

  const { data: yesterdaysData } = useQuery<IChat[]>({
    queryKey: ["yesterdaysChat"],
    queryFn: getYesterdaysChats,
  });

  const { data: sevenDaysData } = useQuery<IChat[]>({
    queryKey: ["sevenDaysChat"],
    queryFn: getSevenDaysChats,
  });

  useEffect(() => {
    if (toDaysData) setRecentChats(toDaysData);
  }, [toDaysData]);

  useEffect(() => {
    if (yesterdaysData) setYesterdaysChat(yesterdaysData);
  }, [yesterdaysData]);

  useEffect(() => {
    if (sevenDaysData) setSevenDaysChat(sevenDaysData);
  }, [sevenDaysData]);

  const cleanTitle = (title: string | null): string => {
    if (!title) return "New Chat";
    let cleaned = title.trim();
    // Strip markdown bold/italic stars (e.g. **Title:** foo → foo)
    cleaned = cleaned.replace(/\*+/g, "");
    // Strip any leading "Title:" label Gemini sometimes adds
    cleaned = cleaned.replace(/^title:\s*/i, "");
    // Strip wrapping quotes
    if (
      (cleaned.startsWith("'") && cleaned.endsWith("'")) ||
      (cleaned.startsWith('"') && cleaned.endsWith('"'))
    ) {
      cleaned = cleaned.slice(1, -1);
    }
    return cleaned.trim() || "New Chat";
  };

  const handleClearAll = async () => {
    if (!confirm("Are you sure you want to clear all chat history?")) return;
    setIsClearing(true);
    try {
      await clearAllChats();
      setRecentChats([]);
      setYesterdaysChat([]);
      setSevenDaysChat([]);
      queryClient.invalidateQueries({ queryKey: ["todaysChat"] });
      queryClient.invalidateQueries({ queryKey: ["yesterdaysChat"] });
      queryClient.invalidateQueries({ queryKey: ["sevenDaysChat"] });
      navigate("/");
    } catch {
      // silently fail
    } finally {
      setIsClearing(false);
    }
  };

  const totalChats =
    recentChats.length + yesterdaysChats.length + sevenDaysChats.length;

  const renderChatGroup = (title: string, chats: IChat[], alwaysShow = false) => {
    if (chats.length === 0 && !alwaysShow) return null;
    return (
      <SidebarGroup>
        <SidebarGroupLabel className="text-[11px] text-muted-foreground uppercase tracking-widest px-4 pt-2 pb-1 font-semibold">
          {title}
        </SidebarGroupLabel>
        <SidebarGroupContent>
          {chats.length > 0 ? (
            <SidebarMenu>
              {chats.map((chat: IChat) => (
                <SidebarMenuItem key={chat.id}>
                  <NavLink to={`chats/${chat.id}`}>
                    {({ isActive }) => (
                      <SidebarMenuButton
                        className={cn(
                          "flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all cursor-pointer group",
                          isActive
                            ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm"
                            : "hover:bg-sidebar-accent/50 text-sidebar-foreground/80 hover:text-sidebar-foreground"
                        )}
                      >
                        <MessageSquare className="w-4 h-4 shrink-0 opacity-60 group-hover:opacity-100 transition-opacity" />
                        <span className="text-sm truncate">
                          {cleanTitle(chat.title)}
                        </span>
                      </SidebarMenuButton>
                    )}
                  </NavLink>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          ) : (
            <p className="px-4 py-1.5 text-[11px] text-muted-foreground/40 italic">
              No chats
            </p>
          )}
        </SidebarGroupContent>
      </SidebarGroup>
    );
  };

  return (
    <Sidebar className="border-r border-sidebar-border">
      <SidebarContent className="flex flex-col h-full">
        {/* New Chat Button */}
        <div className="px-3 pt-4 pb-2">
          <Button
            variant="secondary"
            className="w-full justify-start cursor-pointer gap-2.5 rounded-xl h-11 text-sm font-medium
              bg-sidebar-accent hover:bg-sidebar-accent/80 transition-all shadow-sm hover:shadow-md"
            asChild
          >
            <NavLink to="/chats/new">
              <MessageSquarePlus className="w-4 h-4" />
              New Chat
            </NavLink>
          </Button>
        </div>

        {/* Chat Groups — always show all 3 sections */}
        <div className="flex-1 overflow-y-auto px-1">
          {renderChatGroup("Recent Chats", recentChats)}
          {renderChatGroup("Yesterday", yesterdaysChats, true)}
          {renderChatGroup("Last 7 Days", sevenDaysChats, true)}

          {/* Empty state */}
          {totalChats === 0 && (
            <div className="px-4 py-8 text-center">
              <MessageSquare className="w-8 h-8 mx-auto text-muted-foreground/40 mb-2" />
              <p className="text-xs text-muted-foreground/60">
                No conversations yet
              </p>
              <p className="text-xs text-muted-foreground/40 mt-0.5">
                Start a new chat to begin
              </p>
            </div>
          )}
        </div>

        {/* Footer — Clear All */}
        {totalChats > 0 && (
          <SidebarFooter className="p-3 border-t border-sidebar-border">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearAll}
              disabled={isClearing}
              className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10
                rounded-xl cursor-pointer transition-all text-xs"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {isClearing ? "Clearing..." : "Clear All Chats"}
            </Button>
          </SidebarFooter>
        )}
      </SidebarContent>
    </Sidebar>
  );
}
