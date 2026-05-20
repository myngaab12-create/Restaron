import { useState, useRef, useEffect } from "react";
import { Send, Bot } from "lucide-react";
import { useCreateOpenaiConversation } from "@workspace/api-client-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { API_BASE } from "@/lib/config";

export function AiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'assistant', content: string}[]>([
    { role: 'assistant', content: 'Сайн байна уу? Би бол Nomadstay-н ухаалаг туслагч. Танд юугаар туслах вэ?' }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const createConversation = useCreateOpenaiConversation();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleOpen = async () => {
    if (!isOpen && !conversationId) {
      try {
        const data = await createConversation.mutateAsync({ 
          data: { title: "New Chat" } 
        });
        console.log("✅ Conversation created with ID:", data.id);
        setConversationId(data.id);
      } catch (err: any) {
        console.warn("❌ Conversation creation failed, using fallback ID = 1");
        setConversationId(1);
      }
    }
    setIsOpen(!isOpen);
  };

  const handleSend = async () => {
    if (!input.trim() || !conversationId) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsTyping(true);

    try {
      const response = await fetch(`${API_BASE}/openai/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: userMessage })
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const text = await response.text();
      const lines = text.split('\n');
      let botReply = "";

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const dataStr = line.replace('data: ', '').trim();
            if (dataStr && dataStr !== '[DONE]') {
              const data = JSON.parse(dataStr);
              if (data.content) botReply += data.content;
            }
          } catch (e) {}
        }
      }

      setMessages(prev => [...prev, { role: 'assistant', content: botReply || "Хариу ирсэнгүй." }]);

    } catch (error) {
      console.error("❌ Chat error:", error);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "Уучлаарай, холбогдож чадсангүй. Дахин оролдоно уу." 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      <button 
        onClick={handleOpen} 
        className={`fixed bottom-6 right-6 z-50 p-4 rounded-full shadow-2xl transition-all duration-300 ${isOpen ? 'bg-background text-foreground border border-border' : 'bg-primary text-primary-foreground hover:scale-105'}`}
      >
        <Bot size={24} />
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-80 sm:w-96 h-[500px] max-h-[80vh] bg-background border border-border shadow-2xl z-50 flex flex-col rounded-sm">
          <div className="p-4 border-b border-border bg-muted/30">
            <h3 className="font-medium flex items-center gap-2">
              <Bot size={18} className="text-primary" />
              Ухаалаг Туслагч
            </h3>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 text-sm rounded-2xl ${
                  msg.role === 'user' 
                    ? 'bg-primary text-primary-foreground rounded-tr-none' 
                    : 'bg-muted text-foreground rounded-tl-none border'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-muted p-3 rounded-2xl flex gap-1">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-150"></span>
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-300"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          
          <div className="p-4 border-t border-border">
            <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Мессеж бичих..."
                disabled={isTyping || !conversationId}
              />
              <Button type="submit" size="icon" disabled={!input.trim() || isTyping || !conversationId}>
                <Send size={16} />
              </Button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
