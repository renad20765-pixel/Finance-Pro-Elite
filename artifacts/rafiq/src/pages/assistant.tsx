import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  useGetChatHistory,
  useSendChatMessage
} from '@workspace/api-client-react';

const SUGGESTIONS = [
  "حلل مصاريفي هذا الشهر",
  "كيف أدخر لشراء سيارة؟",
  "ما هي أفضل الاستثمارات الحلال؟",
  "ما أكثر فئة أنفق عليها؟"
];

export default function Assistant() {
  const [message, setMessage] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const { data: history, isLoading: loadingHistory, refetch } = useGetChatHistory();
  const sendMessage = useSendChatMessage();

  // Scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, sendMessage.isPending]);

  const handleSend = (text: string) => {
    if (!text.trim()) return;
    setMessage('');
    sendMessage.mutate({ data: { message: text } }, {
      onSuccess: () => refetch()
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(message);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background relative pb-[80px]">
      {/* Header */}
      <div className="px-6 py-4 bg-card border-b border-border flex items-center gap-3 sticky top-0 z-20 shadow-sm">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-emerald-700 flex items-center justify-center text-white shadow-md">
          <Sparkles size={20} />
        </div>
        <div>
          <h1 className="text-base font-bold text-foreground">رفيق</h1>
          <p className="text-xs text-primary font-medium">مساعدك المالي الذكي</p>
        </div>
      </div>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6"
      >
        {loadingHistory ? (
          <div className="flex justify-center items-center h-full">
            <Loader2 className="animate-spin text-primary" size={24} />
          </div>
        ) : history?.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-6 mt-10">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-2">
              <Sparkles size={32} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground mb-2">كيف يمكنني مساعدتك اليوم؟</h2>
              <p className="text-sm text-muted-foreground max-w-[250px] mx-auto">
                أنا رفيق، مساعدك المالي المدعوم بالذكاء الاصطناعي. يمكنني تحليل مصاريفك، ومساعدتك في الادخار.
              </p>
            </div>
            
            <div className="flex flex-wrap justify-center gap-2 mt-8">
              {SUGGESTIONS.map((text, i) => (
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  key={i}
                  onClick={() => handleSend(text)}
                  className="bg-card border border-border px-4 py-2 rounded-full text-sm font-medium text-foreground hover:bg-primary hover:text-white hover:border-primary transition-colors shadow-sm"
                >
                  {text}
                </motion.button>
              ))}
            </div>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {history?.map((msg, i) => (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={msg.id}
                className={cn(
                  "flex flex-col max-w-[85%]",
                  msg.role === 'user' ? "items-start mr-auto" : "items-end ml-auto"
                )}
              >
                <div className={cn(
                  "p-4 rounded-2xl text-sm leading-relaxed",
                  msg.role === 'user' 
                    ? "bg-primary text-white rounded-tr-sm shadow-md" 
                    : "bg-card border border-border text-foreground rounded-tl-sm shadow-sm"
                )}>
                  {msg.content}
                </div>
                <span className="text-[10px] text-muted-foreground mt-1.5 px-1">
                  {new Date(msg.createdAt).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </motion.div>
            ))}
            
            {sendMessage.isPending && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-end ml-auto max-w-[85%]"
              >
                <div className="bg-card border border-border p-4 rounded-2xl rounded-tl-sm shadow-sm flex gap-1 items-center">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-background border-t border-border absolute bottom-0 left-0 right-0 z-30">
        <div className="relative flex items-center">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="اسأل رفيق..."
            className="w-full bg-card border border-border rounded-2xl py-3 pr-4 pl-12 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm resize-none h-[52px] overflow-hidden"
            rows={1}
          />
          <button
            onClick={() => handleSend(message)}
            disabled={!message.trim() || sendMessage.isPending}
            className="absolute left-2 w-9 h-9 bg-primary text-white rounded-xl flex items-center justify-center hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <Send size={16} className="-ml-0.5 mt-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
