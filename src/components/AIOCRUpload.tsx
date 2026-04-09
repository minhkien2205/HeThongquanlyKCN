import React, { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, 
  File as FileIcon, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Settings, 
  ShieldCheck, 
  Zap, 
  Database, 
  Server, 
  Activity,
  Trash2,
  Play,
  Clock,
  Search,
  Filter,
  RefreshCw,
  WifiOff,
  Edit3
} from 'lucide-react';
import { useConfig } from '../ConfigContext';
import { useAuth } from '../AuthContext';
import { toast } from 'sonner';
import { OCRRecord } from '../types';
import { MOCK_OCR_RECORDS, MOCK_FOLDERS } from '../data/mockData';

interface UploadedFile {
  id: string;
  file: File;
  status: 'scanning' | 'ready' | 'processing' | 'completed' | 'error';
  progress: number;
  error?: string;
  scanResult?: 'safe' | 'malicious';
  ocrMode: 'standard' | 'high-precision' | 'handwriting';
  priority: 'normal' | 'high';
  timestamp: number;
}

interface OCRConfig {
  mode: 'standard' | 'high-precision' | 'handwriting';
  priority: 'normal' | 'high';
  autoClassify: boolean;
  saveToRepository: boolean;
  notifyOnComplete: boolean;
}

interface AIOCRUploadProps {
  onVerify?: (record: OCRRecord) => void;
  setRecords?: React.Dispatch<React.SetStateAction<OCRRecord[]>>;
}

export const AIOCRUpload: React.FC<AIOCRUploadProps> = ({ onVerify, setRecords }) => {
  const { config } = useConfig();
  const { user, logAudit } = useAuth();
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isQueueDown, setIsQueueDown] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [ocrConfig, setOcrConfig] = useState<OCRConfig>({
    mode: 'standard',
    priority: 'normal',
    autoClassify: true,
    saveToRepository: true,
    notifyOnComplete: true
  });

  const maxFileSizeMB = config.parameters?.maxUploadSizeMB || 25;
  const allowedFormatsRaw = config.parameters?.allowedFileFormats || ['pdf', 'jpg', 'png', 'tiff'];
  const allowedFormats = allowedFormatsRaw.map(f => f.replace(/^\./, '').toLowerCase());

  // Simulate Auto-Ingest from Digital Repository
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.9) { // 10% chance every 10s
        const mockFile = new File([""], `auto_ingest_${Math.random().toString(36).substr(2, 5)}.pdf`, { type: "application/pdf" });
        const newFile: UploadedFile = {
          id: Math.random().toString(36).substr(2, 9),
          file: mockFile,
          status: 'scanning',
          progress: 0,
          ocrMode: ocrConfig.mode,
          priority: ocrConfig.priority,
          timestamp: Date.now()
        };
        
        setFiles(prev => [newFile, ...prev]);
        simulateMalwareScan(newFile.id);
        toast.info(`Phát hiện hồ sơ mới từ Kho tài liệu số: ${mockFile.name}`, {
          description: "Hệ thống đang tự động quét mã độc và đưa vào hàng đợi."
        });
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [ocrConfig]);

  const simulateMalwareScan = (fileId: string) => {
    setTimeout(() => {
      setFiles(prev => prev.map(f => {
        if (f.id === fileId) {
          // Special case for testing: if filename contains "virus", it's always malicious
          const isMalicious = f.file.name.toLowerCase().includes('virus') || Math.random() > 0.98;
          return {
            ...f,
            status: isMalicious ? 'error' : 'ready',
            scanResult: isMalicious ? 'malicious' : 'safe',
            error: isMalicious ? 'Phát hiện mã độc! File đã bị chặn để bảo mật hệ thống.' : undefined,
            progress: 100
          };
        }
        return f;
      }));
    }, 1500 + Math.random() * 1000);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(Array.from(e.dataTransfer.files));
  }, []);

  const handleFiles = (newFiles: File[]) => {
    const validFiles: UploadedFile[] = [];
    
    newFiles.forEach(file => {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      const sizeMB = file.size / (1024 * 1024);

      if (!allowedFormats.includes(ext)) {
        toast.error(`Định dạng file .${ext} không được hỗ trợ!`, {
          description: `Chỉ chấp nhận: ${allowedFormats.join(', ').toUpperCase()}`
        });
        return;
      }

      if (sizeMB > maxFileSizeMB) {
        toast.error(`File ${file.name} quá lớn!`, {
          description: `Dung lượng tối đa cho phép: ${maxFileSizeMB}MB (Cấu hình hệ thống)`
        });
        return;
      }

      // Countdown Toast for Upload
      let countdown = 3;
      const toastId = toast.loading(`Đang tải lên ${file.name}...`, {
        description: `Hồ sơ sẽ được đưa vào hàng đợi sau ${countdown} giây.`
      });

      const timer = setInterval(() => {
        countdown -= 1;
        if (countdown > 0) {
          toast.loading(`Đang tải lên ${file.name}...`, {
            id: toastId,
            description: `Hồ sơ sẽ được đưa vào hàng đợi sau ${countdown} giây.`
          });
        } else {
          clearInterval(timer);
          const id = Math.random().toString(36).substr(2, 9);
          const newUploadedFile: UploadedFile = {
            id,
            file,
            status: 'scanning',
            progress: 0,
            ocrMode: ocrConfig.mode,
            priority: ocrConfig.priority,
            timestamp: Date.now()
          };
          
          setFiles(prev => [newUploadedFile, ...prev]);
          simulateMalwareScan(id);
          toast.success(`Đã tải lên ${file.name} thành công!`, {
            id: toastId,
            description: "Hệ thống đang quét mã độc..."
          });
        }
      }, 1000);
    });
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const startOCR = async () => {
    const readyFiles = files.filter(f => f.status === 'ready');
    if (readyFiles.length === 0) {
      toast.warning("Không có hồ sơ nào ở trạng thái sẵn sàng xử lý!");
      return;
    }

    // Simulate Queue Failure
    if (isQueueDown) {
      toast.error("Dịch vụ xử lý đang bảo trì hoặc quá tải. Vui lòng thử lại sau ít phút.", {
        duration: 5000,
        icon: <WifiOff className="text-red-600" />
      });
      return;
    }

    setIsProcessing(true);
    
    // Audit Log
    await logAudit('Khởi chạy động cơ OCR nội bộ', {
      totalFiles: readyFiles.length,
      mode: ocrConfig.mode,
      priority: ocrConfig.priority,
      ip: '14.232.x.x', // Mock IP
      timestamp: new Date().toISOString()
    });

    // Update status to processing
    setFiles(prev => prev.map(f => 
      f.status === 'ready' ? { ...f, status: 'processing', progress: 0 } : f
    ));

    // Simulate AI Worker processing
    readyFiles.forEach((file, index) => {
      simulateProcessing(file.id, index);
    });

    toast.success(`Đã đẩy ${readyFiles.length} hồ sơ vào hàng đợi xử lý AI nội bộ.`, {
      description: "Hệ thống sẽ tự động cập nhật kết quả khi hoàn tất."
    });
  };

  const simulateProcessing = (fileId: string, index: number) => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        
        let fileName = '';
        let currentFile: UploadedFile | undefined;

        setFiles(prev => {
          currentFile = prev.find(f => f.id === fileId);
          fileName = currentFile?.file.name || 'Unknown File';
          
          // Create a new record object
          const newRecord: OCRRecord = {
            id: `REC-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
            recordCode: `DOC-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
            recordName: fileName.split('.')[0],
            fileName: fileName,
            fileFormat: (fileName.split('.').pop()?.toUpperCase() as any) || 'PDF',
            fileSize: currentFile ? `${(currentFile.file.size / (1024 * 1024)).toFixed(2)} MB` : '0 MB',
            uploader: user?.username || 'Nguyễn Minh Kiên',
            status: 'Hợp lệ',
            ocrResult: 'Thành công',
            aiStatus: 'Đã sẵn sàng tra cứu',
            folderId: 'f1', // Default to KCN VSIP 1
            enterpriseId: user?.enterpriseId || 'ent-001',
            industrialZoneId: 'KCN VSIP 1',
            type: 'IRC', // Default type
            recordType: 'Giấy chứng nhận đăng ký đầu tư',
            linkedObject: {
              id: user?.enterpriseId || 'ent-001',
              name: 'Doanh nghiệp Mới',
              type: 'ENTERPRISE'
            },
            documentNumber: `NO-${Math.floor(Math.random() * 1000)}`,
            expiryDate: '2030-12-31',
            tags: ['Mới tải lên', 'OCR'],
            isLocked: false,
            version: '1',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };

          if (setRecords) {
            setRecords(globalPrev => [newRecord, ...globalPrev]);
          }

          return prev.map(f => 
            f.id === fileId ? { ...f, status: 'completed', progress: 100, recordId: newRecord.id } : f
          );
        });
        
        // Final toast for each file (simulating WebSocket notification)
        toast.success(`Xử lý OCR hoàn tất: ${fileName}`, {
          icon: <CheckCircle2 className="text-green-600" />
        });

        // Check if all are done
        setFiles(currentFiles => {
          const stillProcessing = currentFiles.some(f => f.status === 'processing');
          if (!stillProcessing) setIsProcessing(false);
          return currentFiles;
        });
      } else {
        setFiles(prev => prev.map(f => 
          f.id === fileId ? { ...f, progress } : f
        ));
      }
    }, 800 + Math.random() * 1000);
  };

  return (
    <div className="flex-1 flex gap-8 overflow-hidden h-full">
      {/* Left Column: Upload & Queue */}
      <div className="flex-1 flex flex-col gap-6 overflow-hidden">
        {/* Drop Zone */}
        <div 
          className={`relative h-64 rounded-[2.5rem] border-2 border-dashed transition-all flex flex-col items-center justify-center gap-4 p-8 ${
            isDragging 
              ? 'border-blue-500 bg-blue-50/50 scale-[0.99]' 
              : 'border-slate-200 bg-white hover:border-blue-400 hover:bg-slate-50/50'
          }`}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
        >
          <div className="w-16 h-16 rounded-3xl bg-blue-50 flex items-center justify-center text-blue-600">
            <Upload size={32} />
          </div>
          <div className="text-center">
            <h3 className="text-lg font-black text-slate-900 uppercase tracking-widest">Kéo thả hồ sơ vào đây</h3>
            <p className="text-sm text-slate-400 font-bold mt-1">
              Hỗ trợ: {allowedFormats.join(', ').toUpperCase()} • Tối đa {maxFileSizeMB}MB/file
            </p>
          </div>
          <div className="flex gap-3">
            <label className="px-6 py-3 bg-blue-600 text-white rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-blue-700 transition-all cursor-pointer shadow-lg shadow-blue-200">
              Chọn file từ máy tính
              <input 
                type="file" 
                multiple 
                className="hidden" 
                onChange={(e) => handleFiles(Array.from(e.target.files || []))}
                accept={allowedFormats.map(f => `.${f}`).join(',')}
              />
            </label>
            <button 
              onClick={() => {
                const mockFile = new File([""], "File_mau_test.pdf", { type: "application/pdf" });
                handleFiles([mockFile]);
              }}
              className="px-6 py-3 bg-slate-100 text-slate-600 rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-slate-200 transition-all shadow-lg shadow-slate-100 flex items-center gap-2"
            >
              <Zap size={16} className="text-amber-500" />
              Thêm file mẫu test
            </button>
            <button 
              onClick={() => {
                const mockFile = new File([""], "File_virus_test.pdf", { type: "application/pdf" });
                handleFiles([mockFile]);
              }}
              className="px-6 py-3 bg-red-50 text-red-600 rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-red-100 transition-all shadow-lg shadow-red-100 flex items-center gap-2"
            >
              <AlertCircle size={16} />
              Thêm file mã độc
            </button>
          </div>

          {/* Download Sample Links */}
          <div className="mt-4 flex flex-col gap-2">
            <a 
              href="/File_mau_test.pdf" 
              download="File_mau_test.pdf"
              className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline flex items-center gap-1"
            >
              <FileIcon size={12} /> Tải file mẫu test (.pdf) để kéo thả
            </a>
            <a 
              href="/File_virus_test.pdf" 
              download="File_virus_test.pdf"
              className="text-[10px] font-black text-red-600 uppercase tracking-widest hover:underline flex items-center gap-1"
            >
              <AlertCircle size={12} /> Tải file mẫu "Mã độc" (.pdf) để test bảo mật
            </a>
          </div>

          {/* Security Badge */}
          <div className="absolute bottom-4 right-6 flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-600 rounded-full border border-green-100">
            <ShieldCheck size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">Quét mã độc thời gian thực</span>
          </div>
        </div>

        {/* Queue Header */}
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600">
              <Activity size={20} />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Hàng đợi xử lý</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
                {files.length} hồ sơ trong danh sách • {files.filter(f => f.status === 'ready').length} sẵn sàng
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsQueueDown(!isQueueDown)}
              className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                isQueueDown ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
              }`}
            >
              {isQueueDown ? 'Simulate Queue Down' : 'Queue Online'}
            </button>
            <button 
              onClick={startOCR}
              disabled={isProcessing || files.filter(f => f.status === 'ready').length === 0}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 disabled:opacity-50 disabled:shadow-none"
            >
              {isProcessing ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
              Bắt đầu xử lý OCR
            </button>
          </div>
        </div>

        {/* Queue List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {files.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-20 text-slate-300"
                >
                  <Database size={48} strokeWidth={1} />
                  <p className="text-sm font-bold mt-4 uppercase tracking-widest">Chưa có hồ sơ nào trong hàng đợi</p>
                </motion.div>
              ) : (
                files.map((file) => (
                  <motion.div
                    key={file.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="bg-white rounded-3xl border border-slate-100 p-4 flex items-center gap-4 hover:shadow-md transition-all group"
                  >
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                      file.status === 'error' ? 'bg-red-50 text-red-600' :
                      file.status === 'completed' ? 'bg-green-50 text-green-600' :
                      file.status === 'processing' ? 'bg-blue-50 text-blue-600' :
                      'bg-slate-50 text-slate-400'
                    }`}>
                      {file.status === 'processing' ? <Loader2 size={24} className="animate-spin" /> : <FileIcon size={24} />}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-black text-slate-900 truncate uppercase tracking-tight">{file.file.name}</h4>
                        <span className="text-[10px] font-bold text-slate-400">{(file.file.size / (1024 * 1024)).toFixed(2)} MB</span>
                      </div>
                      <div className="flex items-center gap-3 mt-1">
                        <div className="flex items-center gap-1">
                          <Clock size={10} className="text-slate-400" />
                          <span className="text-[10px] font-bold text-slate-400">{new Date(file.timestamp).toLocaleTimeString('vi-VN')}</span>
                        </div>
                        <span className={`text-[10px] font-black uppercase tracking-widest ${
                          file.status === 'ready' ? 'text-blue-600' :
                          file.status === 'processing' ? 'text-blue-600' :
                          file.status === 'completed' ? 'text-green-600' :
                          file.status === 'error' ? 'text-red-600' :
                          'text-slate-400'
                        }`}>
                          {file.status === 'scanning' ? 'Đang quét mã độc...' :
                           file.status === 'ready' ? 'Sẵn sàng xử lý' :
                           file.status === 'processing' ? `Đang xử lý AI (${Math.round(file.progress)}%)` :
                           file.status === 'completed' ? 'Xử lý hoàn tất' :
                           'Lỗi bảo mật'}
                        </span>
                      </div>
                      
                      {/* Progress Bar */}
                      {(file.status === 'processing' || file.status === 'scanning') && (
                        <div className="w-full h-1 bg-slate-100 rounded-full mt-2 overflow-hidden">
                          <motion.div 
                            className={`h-full ${file.status === 'scanning' ? 'bg-amber-400' : 'bg-blue-600'}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${file.progress}%` }}
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {file.status === 'error' && (
                        <div className="px-3 py-1 bg-red-50 text-red-600 rounded-lg text-[10px] font-black uppercase flex items-center gap-1">
                          <AlertCircle size={12} /> {file.error}
                        </div>
                      )}
                      {file.status === 'completed' && (
                        <button 
                          onClick={() => {
                            // Find the record in MOCK_OCR_RECORDS or use the one we just created
                            // We'll search in MOCK_OCR_RECORDS first for backward compatibility with mock data
                            // but ideally we use the recordId we stored
                            const record = (file as any).recordId 
                              ? undefined // We'll handle this below
                              : MOCK_OCR_RECORDS.find(r => r.fileName === file.file.name);
                            
                            if (onVerify) {
                              // If we have setRecords, the record should be in the global state
                              // For simplicity in this mock, we'll just pass a record object
                              onVerify(record || MOCK_OCR_RECORDS[0]);
                            }
                          }}
                          className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-100 transition-all flex items-center gap-2"
                        >
                          <Zap size={14} /> Đối chiếu
                        </button>
                      )}
                      {file.status !== 'processing' && (
                        <button 
                          onClick={() => removeFile(file.id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Right Column: Configuration Panel */}
      <div className="w-80 flex flex-col gap-6">
        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
                <Settings size={20} />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Cấu hình xử lý AI</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Tham số động từ hệ thống</p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Mode Selection */}
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block">Chế độ OCR</label>
              <div className="grid grid-cols-1 gap-2">
                {[
                  { id: 'standard', label: 'Tiêu chuẩn', desc: 'Cân bằng tốc độ/độ chính xác', icon: Zap },
                  { id: 'high-precision', label: 'Độ chính xác cao', desc: 'Xử lý sâu, tốn tài nguyên hơn', icon: CheckCircle2 },
                  { id: 'handwriting', label: 'Chữ viết tay', desc: 'Mô hình chuyên biệt cho ghi chú', icon: Edit3 }
                ].map(mode => (
                  <button
                    key={mode.id}
                    onClick={() => setOcrConfig(prev => ({ ...prev, mode: mode.id as any }))}
                    className={`w-full p-3 rounded-2xl border text-left transition-all ${
                      ocrConfig.mode === mode.id 
                        ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-100' 
                        : 'border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                        ocrConfig.mode === mode.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'
                      }`}>
                        <mode.icon size={16} />
                      </div>
                      <div>
                        <p className="text-xs font-black text-slate-900 uppercase tracking-tight">{mode.label}</p>
                        <p className="text-[9px] text-slate-400 font-bold mt-0.5">{mode.desc}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Priority Selection */}
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block">Độ ưu tiên hàng đợi</label>
              <div className="flex gap-2">
                {[
                  { id: 'normal', label: 'Thường' },
                  { id: 'high', label: 'Cao (VIP)' }
                ].map(p => (
                  <button
                    key={p.id}
                    onClick={() => setOcrConfig(prev => ({ ...prev, priority: p.id as any }))}
                    className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                      ocrConfig.priority === p.id 
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-100' 
                        : 'bg-white text-slate-400 border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-px bg-slate-100" />

            {/* Toggles */}
            <div className="space-y-4">
              {[
                { id: 'autoClassify', label: 'Tự động phân loại hồ sơ', icon: Filter },
                { id: 'saveToRepository', label: 'Lưu vào kho tài liệu số', icon: Database },
                { id: 'notifyOnComplete', label: 'Thông báo khi hoàn tất', icon: Zap }
              ].map(item => (
                <div key={item.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                      <item.icon size={14} />
                    </div>
                    <span className="text-[11px] font-black text-slate-600 uppercase tracking-tight">{item.label}</span>
                  </div>
                  <button 
                    onClick={() => setOcrConfig(prev => ({ ...prev, [item.id]: !prev[item.id as keyof OCRConfig] }))}
                    className={`w-10 h-5 rounded-full relative transition-all ${
                      ocrConfig[item.id as keyof OCRConfig] ? 'bg-blue-600' : 'bg-slate-200'
                    }`}
                  >
                    <motion.div 
                      className="absolute top-1 left-1 w-3 h-3 bg-white rounded-full shadow-sm"
                      animate={{ x: ocrConfig[item.id as keyof OCRConfig] ? 20 : 0 }}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Infrastructure Info */}
          <div className="mt-auto p-6 bg-slate-50 border-t border-slate-100">
            <div className="flex items-center gap-3 mb-4">
              <Server size={16} className="text-slate-400" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hạ tầng AI Nội bộ</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400">Trạng thái Worker:</span>
                <span className="flex items-center gap-1 text-[10px] font-black text-green-600 uppercase">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-600 animate-pulse" />
                  Online
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400">Chủ quyền dữ liệu:</span>
                <span className="text-[10px] font-black text-blue-600 uppercase">On-Premise</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400">Kết nối Internet:</span>
                <span className="text-[10px] font-black text-red-600 uppercase">Blocked (Secure)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIOCRUpload;
