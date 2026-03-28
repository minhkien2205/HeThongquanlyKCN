import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  Printer,
  Maximize2,
  Minimize2,
  FileText,
  AlertCircle,
  ShieldAlert
} from 'lucide-react';
import { OCRRecord, Folder } from '../types';
import { toast } from 'sonner';

interface DocumentPreviewerProps {
  record: OCRRecord;
  folder: Folder;
  onClose: () => void;
  userRole: string;
  userName: string;
  userEmail: string;
}

const DocumentPreviewer: React.FC<DocumentPreviewerProps> = ({ 
  record, 
  folder, 
  onClose, 
  userRole,
  userName,
  userEmail
}) => {
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(5); // Mock total pages
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const previewRef = useRef<HTMLDivElement>(null);

  // Mock IP address
  const mockIp = '192.168.1.45';
  const currentTime = new Date().toLocaleString('vi-VN');
  
  const isViewer = userRole === 'VIEWER' || userRole === 'can_bo';
  const canDownloadPrint = folder.permissions.some(p => 
    (p.targetName === userName || p.targetName === userRole) && 
    (p.level === 'EDITOR' || p.level === 'MANAGER')
  ) || userRole === 'admin';

  const showWatermark = folder.isWatermarkEnabled || isViewer;

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => setIsLoading(false), 1000);
    
    // Disable right click and copy for sensitive documents
    const handleContextMenu = (e: MouseEvent) => {
      if (isViewer) {
        e.preventDefault();
        toast.error('Tài liệu được bảo vệ. Không cho phép sao chép hoặc lưu ảnh.', {
          icon: <ShieldAlert className="text-red-600" size={18} />
        });
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isViewer && (e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'p')) {
        e.preventDefault();
        toast.error('Thao tác bị chặn bởi chính sách bảo mật hệ thống.');
      }
    };

    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isViewer]);

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 25, 200));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 25, 50));
  const handleRotate = () => setRotation(prev => (prev + 90) % 360);

  const handlePrint = () => {
    if (!canDownloadPrint) {
      toast.error('Bạn không có quyền in tài liệu này.');
      return;
    }
    window.print();
  };

  const handleDownload = () => {
    if (!canDownloadPrint) {
      toast.error('Bạn không có quyền tải xuống tài liệu này.');
      return;
    }
    toast.success('Đang chuẩn bị tệp tin để tải xuống...');
    // Mock download
  };

  // Watermark content
  const watermarkText = `${userName} - ${userEmail} - ${mockIp} - ${currentTime}`;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex flex-col bg-slate-900/95 backdrop-blur-sm overflow-hidden"
    >
      {/* Print styles to block printing for unauthorized users */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * { visibility: hidden; }
          .print-error-message { visibility: visible; position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; width: 100%; }
          ${!canDownloadPrint ? '.print-blocker { display: block !important; }' : ''}
        }
        ${isViewer ? `
          .document-content {
            user-select: none !important;
            -webkit-user-select: none !important;
          }
        ` : ''}
      `}} />

      {!canDownloadPrint && (
        <div className="hidden print-error-message print-blocker text-2xl font-bold text-red-600">
          Tài liệu được bảo vệ. Không cho phép in ấn.
        </div>
      )}

      {/* Header Toolbar */}
      <div className="h-16 bg-slate-800 border-b border-slate-700 px-6 flex items-center justify-between text-white">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
            <FileText size={20} />
          </div>
          <div>
            <h2 className="text-sm font-black truncate max-w-md">{record.recordName}</h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
              {record.recordCode} • {record.fileFormat} • {record.fileSize}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-slate-700/50 p-1 rounded-2xl border border-slate-600">
          <button onClick={handleZoomOut} className="p-2 hover:bg-slate-600 rounded-xl transition-all" title="Thu nhỏ">
            <ZoomOut size={18} />
          </button>
          <span className="text-xs font-black w-12 text-center">{zoom}%</span>
          <button onClick={handleZoomIn} className="p-2 hover:bg-slate-600 rounded-xl transition-all" title="Phóng to">
            <ZoomIn size={18} />
          </button>
          <div className="w-px h-4 bg-slate-600 mx-1" />
          <button onClick={handleRotate} className="p-2 hover:bg-slate-600 rounded-xl transition-all" title="Xoay">
            <RotateCw size={18} />
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <button 
              onClick={handleDownload}
              disabled={!canDownloadPrint}
              className={`p-2 rounded-xl transition-all ${canDownloadPrint ? 'hover:bg-slate-700 text-white' : 'text-slate-500 cursor-not-allowed'}`}
              title="Tải xuống"
            >
              <Download size={20} />
            </button>
            <button 
              onClick={handlePrint}
              disabled={!canDownloadPrint}
              className={`p-2 rounded-xl transition-all ${canDownloadPrint ? 'hover:bg-slate-700 text-white' : 'text-slate-500 cursor-not-allowed'}`}
              title="In"
            >
              <Printer size={20} />
            </button>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all flex items-center justify-center"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Main Preview Area */}
      <div className="flex-1 overflow-auto p-8 flex justify-center bg-slate-900 custom-scrollbar relative">
        <AnimatePresence>
          {isLoading ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-white"
            >
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm font-bold animate-pulse">Đang tải tài liệu...</p>
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative shadow-2xl bg-white document-content"
              style={{ 
                width: `${zoom}%`,
                maxWidth: '1200px',
                transform: `rotate(${rotation}deg)`,
                transition: 'transform 0.3s ease, width 0.3s ease'
              }}
            >
              {/* Watermark Overlay (Simulated) */}
              {showWatermark && (
                <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden opacity-30 select-none">
                  <div className="absolute inset-[-50%] flex flex-wrap content-start justify-center rotate-[-35deg]">
                    {[...Array(50)].map((_, i) => (
                      <div key={i} className="p-12 text-slate-400 font-bold text-sm whitespace-nowrap">
                        {watermarkText}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Document Content Rendering */}
              <div className="p-12 min-h-[1000px] flex flex-col gap-8">
                {/* Mock Content based on format */}
                {record.fileFormat === 'PDF' ? (
                  <div className="space-y-6">
                    <div className="h-8 w-3/4 bg-slate-100 rounded" />
                    <div className="h-4 w-full bg-slate-50 rounded" />
                    <div className="h-4 w-full bg-slate-50 rounded" />
                    <div className="h-4 w-5/6 bg-slate-50 rounded" />
                    <div className="h-64 w-full bg-slate-100 rounded flex items-center justify-center">
                      <FileText size={48} className="text-slate-300" />
                    </div>
                    <div className="h-4 w-full bg-slate-50 rounded" />
                    <div className="h-4 w-full bg-slate-50 rounded" />
                    <div className="h-4 w-2/3 bg-slate-50 rounded" />
                  </div>
                ) : record.fileFormat === 'JPG' || record.fileFormat === 'PNG' ? (
                  <img 
                    src={`https://picsum.photos/seed/${record.id}/1200/1600`} 
                    alt="Preview" 
                    className="w-full h-auto rounded shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-4">
                    <AlertCircle size={64} />
                    <p className="text-lg font-bold">Định dạng {record.fileFormat} được hỗ trợ xem trực tiếp.</p>
                    <div className="max-w-md text-center text-sm">
                      Hệ thống đang kết xuất nội dung từ tệp tin gốc. Vui lòng đợi trong giây lát.
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer / Pagination */}
      <div className="h-14 bg-slate-800 border-t border-slate-700 px-6 flex items-center justify-center text-white gap-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="p-2 hover:bg-slate-700 disabled:opacity-30 rounded-xl transition-all"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="flex items-center gap-2">
            <input 
              type="number" 
              value={currentPage}
              onChange={(e) => setCurrentPage(Number(e.target.value))}
              className="w-12 h-8 bg-slate-700 border border-slate-600 rounded-lg text-center text-xs font-black focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-xs font-bold text-slate-400">/ {totalPages}</span>
          </div>
          <button 
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="p-2 hover:bg-slate-700 disabled:opacity-30 rounded-xl transition-all"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="absolute right-6 flex items-center gap-3 text-[10px] font-black text-slate-500 uppercase tracking-widest">
          <ShieldAlert size={14} className="text-amber-500" />
          <span>Tài liệu được bảo vệ bởi AI OCR Security Engine</span>
        </div>
      </div>
    </motion.div>
  );
};

export default DocumentPreviewer;
