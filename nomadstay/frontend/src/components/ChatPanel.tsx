import { useState, useEffect, useRef } from "react";
import { api } from "@/lib/api";

interface ChatMessage {
  id: number;
  senderRole: string;
  senderName: string;
  content: string;
  createdAt: string;
}

export default function ChatPanel({ senderRole, senderName }: { senderRole: "admin" | "barmen"; senderName: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const fetchMessages = async () => {
    try {
      const msgs = await api.getChatMessages();
      setMessages(msgs);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch {}
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, []);

  const sendMessage = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      await api.sendChatMessage({ senderRole, senderName, content: input.trim() });
      setInput("");
      fetchMessages();
    } catch {} finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[70vh] border border-border bg-card">
      <div className="p-4 border-b border-border">
        <h2 className="font-medium">Admin ↔ Barmen чат</h2>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.senderRole === senderRole ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-xs px-4 py-2 text-sm ${m.senderRole === senderRole ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
              <p className="text-xs opacity-60 mb-1">{m.senderName}</p>
              <p>{m.content}</p>
              <p className="text-xs opacity-50 mt-1">{new Date(m.createdAt).toLocaleTimeString("mn-MN")}</p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="p-4 border-t border-border flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Мессеж бичих..."
          className="flex-1 border border-border bg-background px-3 h-10 text-sm focus:outline-none focus:border-primary"
        />
        <button
          onClick={sendMessage}
          disabled={loading}
          className="bg-primary text-primary-foreground px-4 h-10 text-sm disabled:opacity-50"
        >
          Илгээх
        </button>
      </div>
    </div>
  );
}