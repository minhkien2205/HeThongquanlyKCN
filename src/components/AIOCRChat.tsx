import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Bot, 
  User, 
  RefreshCw, 
  Search, 
  Clock, 
  ShieldCheck, 
  AlertCircle, 
  Loader2, 
  ExternalLink,
  Trash2,
  Globe,
  MoreVertical,
  Paperclip,
  Mic,
  StopCircle,
  ThumbsUp,
  ThumbsDown,
  BarChart3
} from 'lucide-react';
import { toast } from 'sonner';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '../lib/utils';
import { AIChatMessage, AIAuditLog, OCRRecord } from '../types';
import { useAuth } from '../AuthContext';
import { vectorService, VectorChunk } from '../services/vectorService';
import { geminiService } from '../services/geminiService';
import { AIAnalyticsModal } from './AIAnalyticsModal';

const TIMEOUT_MS = 45000; // 45 seconds

export const AIOCRChat: React.FC = () => {
  const [messages, setMessages] = useState<AIChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Xin chào! Tôi là Trợ lý ảo SmartIPM. Tôi có thể giúp gì cho bạn về quy trình pháp lý, tra cứu hồ sơ hoặc các quy định tại Khu công nghiệp?',
      timestamp: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [detectedLang, setDetectedLang] = useState<'vi' | 'en'>('vi');
  const [streamingContent, setStreamingContent] = useState('');
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user, hasPermission } = useAuth();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // US 12.03: Authority-based filtering logic
  const getQueryFilters = () => {
    if (!user) return null;

    const filters: any = {
      kcnIds: user.managedKcnIds || [],
      departmentId: user.departmentId,
    };

    if (user.role === 'Doanh nghiệp thứ cấp') {
      filters.enterpriseId = user.enterpriseId;
      filters.mst = user.mst;
    }

    if (user.role === 'Super Admin' || user.role === 'Lãnh đạo Ban Quản lý') {
      delete filters.departmentId;
    }

    return filters;
  };

  const logAIAudit = (log: AIAuditLog) => {
    console.log('[AI_AUDIT_LOG]', log);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingContent]);

  const detectLanguage = (text: string): 'vi' | 'en' => {
    const vietnameseChars = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
    return vietnameseChars.test(text) ? 'vi' : 'en';
  };

  const handleRefresh = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: detectedLang === 'vi' 
          ? 'Phiên làm việc đã được làm mới. Tôi có thể giúp gì cho bạn?' 
          : 'Session refreshed. How can I help you today?',
        timestamp: new Date().toISOString()
      }
    ]);
    setStreamingContent('');
    toast.success(detectedLang === 'vi' ? 'Đã làm mới phiên hội thoại' : 'Conversation session refreshed');
  };

  const processAIRequest = async (userMsg: string, lang: 'vi' | 'en') => {
    setIsTyping(true);
    setStreamingContent('');
    
    const chatId = `chat-${Date.now()}`;
    const filters = getQueryFilters();

    try {
      // 1. Vector Search (US 12.03)
      const chunks = await vectorService.search(userMsg, filters);
      
      // 2. Generate Legal Advice (US 12.04)
      const response = await geminiService.generateLegalAdvice(
        userMsg,
        chunks,
        lang,
        chatId
      );

      // Simulate streaming for better UX
      const tokens = response.text.split(' ');
      let currentIdx = 0;
      
      const streamInterval = setInterval(() => {
        if (currentIdx < tokens.length) {
          setStreamingContent(prev => prev + (currentIdx === 0 ? '' : ' ') + tokens[currentIdx]);
          currentIdx++;
        } else {
          clearInterval(streamInterval);
          
          const newAssistantMsg: AIChatMessage = {
            id: Date.now().toString(),
            role: 'assistant',
            content: response.text,
            timestamp: new Date().toISOString(),
            citations: response.citations.map(c => ({
              ...c,
              url: `/ocr/records/${c.recordId}?page=${c.page}` // Link to document
            }))
          };
          
          setMessages(prev => [...prev, newAssistantMsg]);
          setStreamingContent('');
          setIsTyping(false);
          
          // US 12.05: Immutable Audit Log
          geminiService.saveAuditLog({
            userId: user?.id || 'unknown',
            userName: user?.name || user?.fullName || 'Unknown',
            userRole: user?.role || 'Unknown',
            question: userMsg,
            answer: response.text,
            rawPrompt: response.rawPrompt,
            filters: filters,
            resultCount: response.citations.length,
            status: 'SUCCESS',
            ipAddress: '127.0.0.1' // Simulated IP
          });

          // Check for "Knowledge Blind" answers
          const isBlind = response.text.includes('không tìm thấy thông tin chính xác') || 
                          response.text.includes('could not find accurate information');
          
          if (isBlind) {
            console.log('[KNOWLEDGE_BLIND_DETECTED]', { question: userMsg, chatId });
          }
        }
      }, 30);

    } catch (err: any) {
      setIsTyping(false);
      toast.error(lang === 'vi' 
        ? 'Lỗi hệ thống AI. Vui lòng thử lại sau.' 
        : 'AI system error. Please try again later.');
      
      logAIAudit({
        id: Date.now().toString(),
        userId: user?.id || 'unknown',
        userName: user?.name || 'Unknown',
        userRole: user?.role || 'Unknown',
        question: userMsg,
        answer: '',
        filters: filters,
        resultCount: 0,
        status: 'ERROR',
        timestamp: new Date().toISOString()
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const lang = detectLanguage(input);
    setDetectedLang(lang);

    const newUserMsg: AIChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, newUserMsg]);
    const currentInput = input;
    setInput('');
    
    processAIRequest(currentInput, lang);
  };

  const handleFeedback = async (messageId: string, rating: 'up' | 'down') => {
    if (!user) return;
    
    try {
      await geminiService.saveFeedback({
        messageId,
        userId: user.id,
        userName: user.name || user.fullName,
        rating
      });
      toast.success(detectedLang === 'vi' ? 'Cảm ơn bạn đã đánh giá!' : 'Thank you for your feedback!');
    } catch (err) {
      console.error('Feedback error:', err);
    }
  };

  const renderContent = (content: string, citations?: any[]) => {
    if (!citations || citations.length === 0) return content;
    
    let processedContent = content;
    citations.forEach(cite => {
      const tag = `[${cite.id}]`;
      const link = `[${tag}](${cite.url})`;
      // Use a regex to replace the tag only if it's not already part of a link
      const regex = new RegExp(`\\${tag}(?!\\]\\()`, 'g');
      processedContent = processedContent.replace(regex, link);
    });
    
    return processedContent;
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 bg-white flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/20">
            <Bot className="text-white" size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900 tracking-tight">Trợ lý ảo SmartIPM</h3>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hệ thống On-premise Bảo mật</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {hasPermission('ai_analytics', 'view') && (
            <button 
              onClick={() => setIsAnalyticsOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-xs font-black hover:bg-blue-100 transition-all border border-blue-100"
            >
              <BarChart3 size={16} />
              Thống kê AI
            </button>
          )}
          <button 
            onClick={handleRefresh}
            className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
            title="Làm mới phiên"
          >
            <RefreshCw size={20} />
          </button>
          <button className="p-3 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all">
            <MoreVertical size={20} />
          </button>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-slate-50/50">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "flex gap-4 max-w-[85%]",
              msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
            )}
          >
            <div className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm",
              msg.role === 'assistant' ? "bg-blue-600 text-white" : "bg-white text-slate-600 border border-slate-200"
            )}>
              {msg.role === 'assistant' ? <Bot size={20} /> : <User size={20} />}
            </div>
            <div className="space-y-2">
              <div className={cn(
                "p-4 rounded-2xl shadow-sm",
                msg.role === 'assistant' 
                  ? "bg-white border border-slate-100 text-slate-700" 
                  : "bg-blue-600 text-white"
              )}>
                <div className="prose prose-sm max-w-none prose-slate">
                  <ReactMarkdown 
                    remarkPlugins={[remarkGfm]}
                    components={{
                      p: ({ children }) => <p className="text-sm font-medium leading-relaxed mb-0">{children}</p>,
                      strong: ({ children }) => <strong className="font-black">{children}</strong>,
                      a: ({ children, href }) => (
                        <a 
                          href={href} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline inline-flex items-center gap-1 font-bold"
                        >
                          {children} <ExternalLink size={10} />
                        </a>
                      )
                    }}
                  >
                    {renderContent(msg.content, msg.citations)}
                  </ReactMarkdown>
                </div>
                
                {msg.citations && msg.citations.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tài liệu tham khảo:</p>
                    <div className="flex flex-wrap gap-2">
                      {msg.citations.map((cite, idx) => (
                        <a 
                          key={idx}
                          href={cite.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 text-slate-600 rounded-lg text-[10px] font-bold hover:bg-slate-100 transition-all border border-slate-200"
                        >
                          <Search size={12} />
                          [{cite.id}] {cite.title} {cite.page ? `- Trang ${cite.page}` : ''}
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {msg.role === 'assistant' && msg.id !== 'welcome' && (
                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleFeedback(msg.id, 'up')}
                        className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all"
                        title="Hữu ích"
                      >
                        <ThumbsUp size={14} />
                      </button>
                      <button 
                        onClick={() => handleFeedback(msg.id, 'down')}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        title="Không hữu ích"
                      >
                        <ThumbsDown size={14} />
                      </button>
                    </div>
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Đánh giá câu trả lời</span>
                  </div>
                )}
              </div>
              <p className={cn(
                "text-[10px] font-bold text-slate-400",
                msg.role === 'user' ? "text-right" : ""
              )}>
                {new Date(msg.timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </motion.div>
        ))}

        {/* Streaming Placeholder */}
        {isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-4 max-w-[85%]"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Bot size={20} />
            </div>
            <div className="space-y-2">
              <div className="p-4 rounded-2xl bg-white border border-slate-100 text-slate-700 shadow-sm">
                {streamingContent ? (
                  <div className="prose prose-sm max-w-none prose-slate">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {streamingContent}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <Loader2 size={16} className="animate-spin text-blue-600" />
                    <span className="text-sm font-bold text-slate-400 italic">
                      {detectedLang === 'vi' ? 'AI đang trả lời...' : 'AI is responding...'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 bg-white border-t border-slate-100">
        <form onSubmit={handleSubmit} className="relative">
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                placeholder="Nhập câu hỏi của bạn tại đây..."
                className="w-full pl-6 pr-24 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:outline-none focus:ring-4 focus:ring-blue-500/5 resize-none h-[56px] custom-scrollbar"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button type="button" className="p-2 text-slate-400 hover:text-blue-600 transition-all">
                  <Paperclip size={20} />
                </button>
                <button type="button" className="p-2 text-slate-400 hover:text-blue-600 transition-all">
                  <Mic size={20} />
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className={cn(
                "w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-lg",
                input.trim() && !isTyping 
                  ? "bg-blue-600 text-white shadow-blue-600/20 hover:bg-blue-700" 
                  : "bg-slate-100 text-slate-400 cursor-not-allowed"
              )}
            >
              {isTyping ? <StopCircle size={24} className="animate-pulse" /> : <Send size={24} />}
            </button>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <Globe size={12} />
                <span>Auto-detect: {detectedLang === 'vi' ? 'Tiếng Việt' : 'English'}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <ShieldCheck size={12} className="text-green-500" />
                <span>Dữ liệu nội bộ bảo mật</span>
              </div>
            </div>
            <p className="text-[10px] font-bold text-slate-300 italic">
              Nhấn Enter để gửi, Shift + Enter để xuống dòng
            </p>
          </div>
        </form>
      </div>

      <AIAnalyticsModal 
        isOpen={isAnalyticsOpen} 
        onClose={() => setIsAnalyticsOpen(false)} 
      />
    </div>
  );
};


