import React from 'react';
import { motion } from 'motion/react';
import { 
  History, 
  FileText, 
  X,
  Download,
  Eye,
  RotateCcw,
  AlertCircle
} from 'lucide-react';
import { OCRRecord, FileVersion } from '../types';
import { toast } from 'sonner';

interface VersionHistoryModalProps {
  record: OCRRecord;
  onClose: () => void;
  setRecords: React.Dispatch<React.SetStateAction<OCRRecord[]>>;
  logAudit: (action: string, details: string, folderId?: string) => void;
  currentUser?: string;
}

const VersionHistoryModal: React.FC<VersionHistoryModalProps> = ({ 
  record, 
  onClose, 
  setRecords, 
  logAudit,
  currentUser = 'Nguyễn Minh Kiên'
}) => {
  const [confirmRestore, setConfirmRestore] = React.useState<FileVersion | null>(null);

  const handleRestore = (oldVersion: FileVersion) => {
    const currentVersionNum = parseFloat(record.version.replace('v', ''));
    const newVersionNum = currentVersionNum + 0.1;
    const newVersionStr = `v${newVersionNum.toFixed(1)}`;

    const currentAsHistory: FileVersion = {
      id: `v-${Date.now()}`,
      version: record.version,
      fileName: record.fileName,
      fileUrl: record.fileUrl || '#',
      fileSize: record.fileSize,
      uploader: record.uploader,
      createdAt: record.updatedAt,
      comment: `Lưu trữ trước khi khôi phục về ${oldVersion.version}`
    };

    setRecords(prev => prev.map(r => 
      r.id === record.id 
        ? { 
            ...r, 
            version: newVersionStr,
            fileName: oldVersion.fileName,
            fileSize: oldVersion.fileSize,
            uploader: currentUser,
            updatedAt: new Date().toISOString(),
            versionHistory: [currentAsHistory, ...(r.versionHistory || [])],
            ocrResult: 'Thành công'
          }
        : r
    ));
    
    logAudit('RESTORE_VERSION', `Đã khôi phục tệp [${record.id}] từ ${record.version} về ${oldVersion.version}. Phiên bản mới: ${newVersionStr}`, record.id, 'HIGH');
    toast.success(`Đã khôi phục về phiên bản ${oldVersion.version}. Phiên bản hiện tại là ${newVersionStr}`);
    setConfirmRestore(null);
    onClose();
  };

  const handleDownload = (v: any) => {
    toast.info(`Đang tải xuống phiên bản ${v.version}...`);
  };

  const handlePreview = (v: any) => {
    toast.info(`Đang mở bản xem trước cho phiên bản ${v.version}...`);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl"
      >
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600">
              <History size={24} />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">Lịch sử phiên bản</h2>
              <p className="text-sm text-slate-500 font-bold">{record.recordName}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-xl transition-all">
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar relative">
          {/* Vertical Line */}
          <div className="absolute left-[52px] top-12 bottom-12 w-0.5 bg-slate-100" />

          {/* Current Version Node */}
          <div className="relative flex gap-6">
            <div className="relative z-10 w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20 shrink-0">
              <FileText size={20} />
            </div>
            <div className="flex-1 p-6 bg-blue-50 rounded-3xl border border-blue-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-blue-600 text-white px-4 py-1 text-[10px] font-black uppercase tracking-widest rounded-bl-xl">
                Hiện tại
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-black text-slate-900">{record.version}</span>
                    <span className="text-xs text-slate-400 font-bold tracking-tight">
                      {new Date(record.updatedAt).toLocaleString('vi-VN')}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Người thực hiện</p>
                    <p className="text-sm font-bold text-slate-700">{record.uploader}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Kích thước</p>
                    <p className="text-sm font-bold text-slate-700">{record.fileSize}</p>
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <button onClick={() => handlePreview(record)} className="flex-1 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center justify-center gap-2 transition-all">
                    <Eye size={14} /> Xem trước
                  </button>
                  <button onClick={() => handleDownload(record)} className="flex-1 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center justify-center gap-2 transition-all">
                    <Download size={14} /> Tải xuống
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* History Nodes */}
          {record.versionHistory && record.versionHistory.length > 0 ? (
            record.versionHistory.map((v) => (
              <div key={v.id} className="relative flex gap-6">
                <div className="relative z-10 w-12 h-12 bg-white border-2 border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 shrink-0">
                  <History size={20} />
                </div>
                <div className="flex-1 p-6 bg-white rounded-3xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50/50 transition-all group">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-black text-slate-700">{v.version}</span>
                        <span className="text-xs text-slate-400 font-bold tracking-tight">
                          {new Date(v.createdAt).toLocaleString('vi-VN')}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Người thực hiện</p>
                        <p className="text-sm font-bold text-slate-600">{v.uploader}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Kích thước</p>
                        <p className="text-sm font-bold text-slate-600">{v.fileSize}</p>
                      </div>
                    </div>
                    {v.comment && (
                      <div className="p-3 bg-slate-100/50 rounded-xl">
                        <p className="text-xs text-slate-500 italic">"{v.comment}"</p>
                      </div>
                    )}
                    <div className="flex gap-2 pt-2">
                      <button onClick={() => handlePreview(v)} className="flex-1 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center justify-center gap-2 transition-all">
                        <Eye size={14} /> Xem
                      </button>
                      <button onClick={() => handleDownload(v)} className="flex-1 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center justify-center gap-2 transition-all">
                        <Download size={14} /> Tải
                      </button>
                      <button 
                        onClick={() => setConfirmRestore(v)}
                        className="flex-1 py-2 bg-red-50 border border-red-100 rounded-xl text-xs font-bold text-red-600 hover:bg-red-600 hover:text-white transition-all flex items-center justify-center gap-2"
                      >
                        <RotateCcw size={14} /> Khôi phục
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-slate-400 italic text-sm">Chưa có lịch sử phiên bản</div>
          )}
        </div>

        {/* Restore Confirmation Overlay */}
        {confirmRestore && (
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm z-20 flex items-center justify-center p-8">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-[2rem] p-8 w-full max-w-md shadow-2xl text-center"
            >
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <AlertCircle size={32} />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-2">Xác nhận khôi phục</h3>
              <p className="text-sm text-slate-500 font-bold mb-8">
                Bạn có chắc chắn muốn khôi phục phiên bản <span className="text-red-600">{confirmRestore.version}</span> không? 
                Phiên bản hiện tại ({record.version}) sẽ được lưu trữ dưới dạng lịch sử.
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setConfirmRestore(null)}
                  className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-2xl font-bold text-sm hover:bg-slate-200 transition-all"
                >
                  Hủy bỏ
                </button>
                <button 
                  onClick={() => handleRestore(confirmRestore)}
                  className="flex-1 py-3 bg-red-600 text-white rounded-2xl font-bold text-sm hover:bg-red-700 transition-all shadow-lg shadow-red-600/20"
                >
                  Đồng ý khôi phục
                </button>
              </div>
            </motion.div>
          </div>
        )}

        <div className="p-8 bg-slate-50 border-t border-slate-100 flex items-center justify-end">
          <button onClick={onClose} className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-slate-800 transition-all">Đóng</button>
        </div>
      </motion.div>
    </div>
  );
};

export default VersionHistoryModal;
