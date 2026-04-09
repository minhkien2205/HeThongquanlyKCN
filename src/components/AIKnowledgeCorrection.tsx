import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AlertCircle, 
  CheckCircle2, 
  ChevronRight, 
  Search, 
  Filter, 
  ThumbsDown, 
  HelpCircle, 
  Save, 
  Plus, 
  FileText,
  History,
  User,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { aiAnalyticsService } from '../services/AIAnalyticsService';
import { AIKnowledgeCorrection } from '../types';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

export const AIKnowledgeCorrectionQueue: React.FC = () => {
  const [queue, setQueue] = useState<AIKnowledgeCorrection[]>([]);
  const [selectedItem, setSelectedItem] = useState<AIKnowledgeCorrection | null>(null);
  const [goldAnswer, setGoldAnswer] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [filter, setFilter] = useState<'all' | 'downvoted' | 'no_knowledge'>('all');

  useEffect(() => {
    loadQueue();
  }, []);

  const loadQueue = async () => {
    const data = await aiAnalyticsService.getCorrectionQueue();
    setQueue(data);
  };

  const handleResolve = async () => {
    if (!selectedItem || !goldAnswer.trim()) return;
    
    setIsSaving(true);
    try {
      await aiAnalyticsService.resolveCorrection(selectedItem.id, goldAnswer);
      toast.success('Đã cập nhật câu trả lời mẫu (Gold Standard)');
      setQueue(prev => prev.filter(item => item.id !== selectedItem.id));
      setSelectedItem(null);
      setGoldAnswer('');
    } catch (err) {
      toast.error('Lỗi khi lưu câu trả lời');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredQueue = queue.filter(item => 
    filter === 'all' || item.reason === filter
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar Queue */}
      <div className="w-[450px] border-r border-slate-200 bg-white flex flex-col">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-xl font-black text-slate-900 tracking-tight mb-4">Hàng đợi Hiệu đính</h2>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setFilter('all')}
              className={cn(
                "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                filter === 'all' ? "bg-slate-900 text-white" : "bg-slate-50 text-slate-400 hover:bg-slate-100"
              )}
            >
              Tất cả
            </button>
            <button 
              onClick={() => setFilter('downvoted')}
              className={cn(
                "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                filter === 'downvoted' ? "bg-red-50 text-red-600" : "bg-slate-50 text-slate-400 hover:bg-slate-100"
              )}
            >
              Downvoted
            </button>
            <button 
              onClick={() => setFilter('no_knowledge')}
              className={cn(
                "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                filter === 'no_knowledge' ? "bg-orange-50 text-orange-600" : "bg-slate-50 text-slate-400 hover:bg-slate-100"
              )}
            >
              Mù tri thức
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {filteredQueue.length > 0 ? (
            <div className="divide-y divide-slate-50">
              {filteredQueue.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setSelectedItem(item);
                    setGoldAnswer(item.goldStandardAnswer || '');
                  }}
                  className={cn(
                    "w-full p-6 text-left transition-all hover:bg-slate-50 group relative",
                    selectedItem?.id === item.id ? "bg-blue-50/50" : ""
                  )}
                >
                  {selectedItem?.id === item.id && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600" />
                  )}
                  <div className="flex items-center justify-between mb-2">
                    <span className={cn(
                      "px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest",
                      item.reason === 'downvoted' ? "bg-red-50 text-red-600" : "bg-orange-50 text-orange-600"
                    )}>
                      {item.reason === 'downvoted' ? 'Downvoted' : 'Mù tri thức'}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400">
                      {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                    {item.question}
                  </h4>
                  <p className="text-xs text-slate-400 font-medium line-clamp-2 italic">
                    "{item.originalAnswer}"
                  </p>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center">
              <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-4">
                <CheckCircle2 className="text-green-500" size={32} />
              </div>
              <h4 className="text-sm font-black text-slate-900 mb-1">Hàng đợi trống</h4>
              <p className="text-xs text-slate-400 font-medium">Tất cả các lỗ hổng tri thức đã được xử lý.</p>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col bg-white">
        <AnimatePresence mode="wait">
          {selectedItem ? (
            <motion.div
              key={selectedItem.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex-1 flex flex-col p-8 overflow-y-auto custom-scrollbar"
            >
              {/* Question Section */}
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600">
                    <HelpCircle size={20} />
                  </div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">Câu hỏi vướng mắc</h3>
                </div>
                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                  <p className="text-lg font-bold text-slate-800 leading-relaxed">{selectedItem.question}</p>
                </div>
              </div>

              {/* Original Answer Section */}
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600">
                    <ThumbsDown size={20} />
                  </div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">Câu trả lời cũ của AI</h3>
                </div>
                <div className="p-6 bg-red-50/30 rounded-3xl border border-red-100/50">
                  <p className="text-sm font-medium text-slate-600 leading-relaxed italic">"{selectedItem.originalAnswer}"</p>
                </div>
              </div>

              {/* Gold Standard Input Section */}
              <div className="flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
                      <Save size={20} />
                    </div>
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">Câu trả lời mẫu (Gold Standard)</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="flex items-center gap-2 px-4 py-2 bg-slate-50 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-100 transition-all">
                      <Plus size={16} />
                      Bổ sung tài liệu gốc
                    </button>
                  </div>
                </div>
                
                <div className="flex-1 flex flex-col relative">
                  <textarea
                    value={goldAnswer}
                    onChange={(e) => setGoldAnswer(e.target.value)}
                    placeholder="Nhập câu trả lời chuẩn xác nhất để huấn luyện lại AI..."
                    className="flex-1 w-full p-6 bg-slate-50 border border-slate-200 rounded-3xl text-sm font-bold focus:outline-none focus:ring-4 focus:ring-blue-500/5 resize-none custom-scrollbar"
                  />
                  <div className="absolute bottom-6 right-6">
                    <button 
                      onClick={handleResolve}
                      disabled={isSaving || !goldAnswer.trim()}
                      className={cn(
                        "flex items-center gap-2 px-8 py-4 rounded-2xl text-sm font-black transition-all shadow-xl",
                        goldAnswer.trim() 
                          ? "bg-blue-600 text-white shadow-blue-600/20 hover:bg-blue-700" 
                          : "bg-slate-100 text-slate-400 cursor-not-allowed"
                      )}
                    >
                      {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                      {isSaving ? 'Đang lưu...' : 'Cập nhật bộ nhớ AI'}
                    </button>
                  </div>
                </div>
                <p className="mt-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">
                  * Hệ thống sẽ tự động cập nhật kho tri thức và xếp hạng lại các đoạn văn bản liên quan
                </p>
              </div>
            </motion.div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
              <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mb-6">
                <FileText className="text-slate-200" size={48} />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-2">Chọn một yêu cầu hiệu đính</h3>
              <p className="text-sm text-slate-400 font-medium max-w-md leading-relaxed">
                Vui lòng chọn một câu hỏi từ danh sách bên trái để bắt đầu quy trình hiệu đính và tối ưu hóa tri thức cho hệ thống AI.
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
