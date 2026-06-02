import { useEffect, useRef, useState } from "react";
import { SendHorizonal, Sparkles, Bot } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import vs2015 from "react-syntax-highlighter/dist/esm/styles/prism/atom-dark";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getChatMessages, promptGPT } from "@/lib/api";
import TypingLoader from "@/components/TypingLoader";

export default function Homepage() {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [input, setInput] = useState("");
  const [chatID, setChatID] = useState("");
  const { chat_uid } = useParams();

  useEffect(() => {
    if (chat_uid && chat_uid !== "new") {
      setChatID(chat_uid);
    } else {
      setChatID(crypto.randomUUID());
    }
  }, [chat_uid]);

  const [messages, setMessages] = useState<
    { role: string; content: string }[]
  >([]);

  const mutation = useMutation({
    mutationFn: promptGPT,
    onSuccess: (res) => {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.reply },
      ]);
      // Refresh sidebar chat lists
      queryClient.invalidateQueries({ queryKey: ["todaysChat"] });
      queryClient.invalidateQueries({ queryKey: ["yesterdaysChat"] });
      queryClient.invalidateQueries({ queryKey: ["sevenDaysChat"] });
    },
    onError: (error) => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Something went wrong while getting the response.",
        },
      ]);
    },
  });

  const { data: chatData } = useQuery({
    queryKey: ["chatMessages", chatID],
    queryFn: () => getChatMessages(chatID),
    enabled: !!chatID && chat_uid !== "new" && !!chat_uid,
  });

  useEffect(() => {
    if (chatID && chatData && chatData.length > 0) {
      setMessages(chatData);
    }
  }, [chatID, chatData]);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (location.pathname === "/" || location.pathname === "/chats/new") {
      setMessages([]);
    }
  }, [location.pathname]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    if (location.pathname === "/" || location.pathname === "/chats/new") {
      navigate(`/chats/${chatID}`);
    }

    const newMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, newMessage]);

    mutation.mutate({ chat_id: chatID, content: input });
    setInput("");
  };

  const isNewChat =
    messages.length === 0 &&
    (location.pathname === "/" || location.pathname === "/chats/new");

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-background text-foreground">
      {/* Messages area */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        {isNewChat ? (
          /* Welcome Screen */
          <div className="flex flex-col items-center justify-center h-full px-4 text-center">
            <div className="relative mb-6">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-400 flex items-center justify-center shadow-2xl shadow-purple-500/30">
                <Sparkles className="w-10 h-10 text-white" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-400 border-4 border-background" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-3 gradient-text">
              Welcome to Py-Chat
            </h2>
            <p className="text-muted-foreground max-w-md text-sm sm:text-base leading-relaxed">
              Your intelligent AI assistant powered by Google Gemini.
              <br />
              Start a conversation below to begin.
            </p>
            <div className="flex flex-wrap gap-2 mt-8 justify-center">
              {[
                "Explain quantum computing",
                "Write a Python script",
                "Help me debug code",
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => setInput(suggestion)}
                  className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-accent
                    text-sm text-muted-foreground hover:text-foreground transition-all
                    cursor-pointer hover:shadow-md hover:scale-[1.02] active:scale-[0.98]"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Chat Messages */
          <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-4">
            {messages.map((msg, idx) =>
              msg.role === "user" ? (
                <div
                  key={idx}
                  className="flex justify-end animate-fade-in-up"
                  style={{ animationDelay: `${Math.min(idx * 50, 200)}ms` }}
                >
                  <div className="max-w-[85%] sm:max-w-[70%] rounded-2xl rounded-br-md px-5 py-3.5 bg-primary text-primary-foreground shadow-lg shadow-primary/10">
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                      {msg.content}
                    </p>
                  </div>
                </div>
              ) : (
                <div
                  key={idx}
                  className="flex gap-3 animate-fade-in-up"
                  style={{ animationDelay: `${Math.min(idx * 50, 200)}ms` }}
                >
                  <div className="shrink-0 mt-1">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center shadow-md">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0 prose-chat text-sm leading-relaxed bg-card border border-border/50 rounded-2xl rounded-tl-md px-5 py-4 shadow-sm">
                    <ReactMarkdown
                      components={{
                        code({ className, children }) {
                          const match = /language-(\w+)/.exec(className || "");
                          return match ? (
                            <SyntaxHighlighter
                              style={vs2015}
                              language={match[1]}
                              PreTag="div"
                              className="rounded-lg !my-3 !text-[13px]"
                            >
                              {String(children).replace(/\n$/, "")}
                            </SyntaxHighlighter>
                          ) : (
                            <code className="bg-muted rounded px-1.5 py-0.5 text-[13px] font-mono">
                              {children}
                            </code>
                          );
                        },
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                </div>
              )
            )}

            {mutation.isPending && (
              <div className="flex gap-3 animate-fade-in-up">
                <div className="shrink-0 mt-1">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center shadow-md animate-subtle-pulse">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                </div>
                <div className="bg-card border border-border/50 rounded-2xl rounded-tl-md px-5 py-3 shadow-sm">
                  <TypingLoader />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="border-t border-border/50 p-3 sm:p-4 bg-background/80 backdrop-blur-xl">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-end gap-2 bg-card border border-border/50 rounded-2xl p-2 shadow-lg shadow-black/5 focus-within:ring-2 focus-within:ring-ring/30 focus-within:border-primary/30 transition-all">
            <Textarea
              placeholder="Send a message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              className="flex-1 resize-none min-h-[44px] max-h-[160px] border-0 bg-transparent px-3 py-2.5 text-sm
                focus-visible:outline-none focus-visible:ring-0 placeholder:text-muted-foreground/60 shadow-none"
              rows={1}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || mutation.isPending}
              className="p-2.5 rounded-xl bg-primary text-primary-foreground hover:opacity-90
                active:scale-95 transition-all disabled:opacity-30 disabled:cursor-not-allowed
                cursor-pointer shadow-md shadow-primary/20 shrink-0"
            >
              <SendHorizonal className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[11px] text-muted-foreground/50 text-center mt-2">
            Py-Chat can make mistakes. Consider checking important information.
          </p>
        </div>
      </div>
    </div>
  );
}
