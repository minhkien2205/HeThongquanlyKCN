import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  X, 
  FileUp,
  Download
} from 'lucide-react';
import { OCRRecord } from '../types';
import { toast } from 'sonner';

interface UploadFileModalProps {
  onClose: () => void;
  isNewVersion?: boolean;
  targetRecord?: OCRRecord | null;
  selectedFolderId: string | null;
  records: OCRRecord[];
  setRecords: React.Dispatch<React.SetStateAction<OCRRecord[]>>;
  logAudit: (action: string, details: string, folderId?: string) => void;
  currentUser?: string;
}

const UploadFileModal: React.FC<UploadFileModalProps> = ({ 
  onClose, 
  isNewVersion, 
  targetRecord,
  selectedFolderId,
  records,
  setRecords,
  logAudit,
  currentUser = 'Nguyễn Minh Kiên'
}) => {
  const [uploadStep, setUploadStep] = useState<'select' | 'metadata' | 'uploading' | 'success'>('select');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [metadata, setMetadata] = useState({
    recordType: targetRecord?.type || 'IRC',
    enterprise: targetRecord?.linkedObject.name || '',
    tags: targetRecord?.tags?.join(', ') || '',
    comment: ''
  });
  const [uploadProgress, setUploadProgress] = useState(0);
  const [scanningMalware, setScanningMalware] = useState(false);

  // Check if locked by someone else
  const isLockedByOther = targetRecord?.isLocked && targetRecord?.lockedBy !== currentUser;

  React.useEffect(() => {
    if (!isNewVersion || !targetRecord) return;

    // Check if already locked by someone else
    const isLockedByOtherOnMount = targetRecord.isLocked && targetRecord.lockedBy !== currentUser;

    if (isLockedByOtherOnMount) {
      toast.error(`Tệp tin này đang được [${targetRecord.lockedBy}] cập nhật. Vui lòng thử lại sau.`);
      onClose();
      return;
    }

    // Lock the file when opening modal if not already locked
    if (!targetRecord.isLocked) {
      setRecords(prev => prev.map(r => 
        r.id === targetRecord.id 
          ? { ...r, isLocked: true, lockedBy: currentUser, lockedAt: new Date().toISOString() }
          : r
      ));
    }

    return () => {
      // Unlock the file when closing modal (if it was locked by current user)
      // We use a functional update to ensure we have the latest records state
      setRecords(prev => prev.map(r => 
        r.id === targetRecord.id && r.lockedBy === currentUser
          ? { ...r, isLocked: false, lockedBy: undefined, lockedAt: undefined }
          : r
      ));
    };
  }, [isNewVersion, targetRecord?.id, currentUser, setRecords, onClose]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setUploadStep('metadata');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    
    setUploadStep('uploading');
    setScanningMalware(true);
    
    // Simulate malware scan
    await new Promise(resolve => setTimeout(resolve, 1500));
    setScanningMalware(false);
    
    // Simulate upload progress
    for (let i = 0; i <= 100; i += 10) {
      setUploadProgress(i);
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    // Simulate MQ event for AI OCR
    toast.info('Đã kích hoạt đường ống AI OCR cho tệp tin này');

    if (isNewVersion && targetRecord) {
      const currentVersionNum = parseFloat(targetRecord.version.replace('v', ''));
      const newVersionNum = currentVersionNum + 1.0;
      const newVersionStr = `v${newVersionNum.toFixed(1)}`;
      
      const oldVersion: any = {
        id: `v-${Date.now()}`,
        version: targetRecord.version,
        fileName: targetRecord.fileName,
        fileUrl: targetRecord.fileUrl || '#',
        fileSize: targetRecord.fileSize,
        uploader: targetRecord.uploader,
        createdAt: targetRecord.updatedAt,
        comment: metadata.comment || 'Cập nhật phiên bản mới'
      };

      setRecords(prev => prev.map(r => 
        r.id === targetRecord.id 
          ? { 
              ...r, 
              version: newVersionStr,
              fileName: selectedFile.name,
              fileSize: `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB`,
              uploader: currentUser,
              updatedAt: new Date().toISOString(),
              versionHistory: [oldVersion, ...(r.versionHistory || [])],
              ocrResult: 'Chờ xử lý',
              isLocked: false, // Unlock after success
              lockedBy: undefined,
              lockedAt: undefined
            }
          : r
      ));
      logAudit('UPLOAD_VERSION', `Uploaded version ${newVersionStr} for file "${targetRecord.recordName}"`, targetRecord.id);
    } else {
      const newRecord: OCRRecord = {
        id: `ocr-${Date.now()}`,
        recordCode: `NEW-${Math.floor(Math.random() * 1000)}`,
        recordName: selectedFile.name.split('.')[0],
        fileName: selectedFile.name,
        fileFormat: selectedFile.name.split('.').pop()?.toUpperCase() || 'FILE',
        fileSize: `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB`,
        uploader: 'Nguyễn Minh Kiên',
        version: 'v1.0',
        type: metadata.recordType,
        folderId: selectedFolderId || 'f1',
        linkedObject: {
          id: 'e1',
          name: metadata.enterprise || 'Chưa xác định',
          type: 'ENTERPRISE'
        },
        documentNumber: 'Đang chờ...',
        expiryDate: 'Đang chờ...',
        status: 'Hợp lệ',
        ocrResult: 'Chờ xử lý',
        tags: metadata.tags.split(',').map(t => t.trim()),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setRecords(prev => [newRecord, ...prev]);
      logAudit('UPLOAD_FILE', `Uploaded new file "${newRecord.recordName}" to folder ID ${selectedFolderId}`, newRecord.id);
    }

    setUploadStep('success');
    toast.success(isNewVersion ? 'Đã cập nhật phiên bản mới' : 'Tải lên thành công');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-[2.5rem] w-full max-w-xl overflow-hidden shadow-2xl"
      >
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600">
              <UploadCloud size={24} />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                {isNewVersion ? 'Tải lên phiên bản mới' : 'Tải lên tài liệu'}
              </h2>
              <p className="text-sm text-slate-500 font-bold">
                {isNewVersion ? `Cập nhật cho: ${targetRecord?.recordName}` : 'Hỗ trợ PDF, Word, Excel, CAD...'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-xl transition-all">
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        <div className="p-8">
          {uploadStep === 'select' && (
            <div 
              className="border-2 border-dashed border-slate-200 rounded-[2rem] p-12 text-center hover:border-blue-400 hover:bg-blue-50/50 transition-all cursor-pointer group"
              onClick={() => document.getElementById('fileInput')?.click()}
            >
              <input type="file" id="fileInput" className="hidden" onChange={handleFileSelect} />
              <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center text-slate-400 mx-auto mb-6 group-hover:scale-110 group-hover:bg-blue-100 group-hover:text-blue-600 transition-all">
                <FileUp size={40} />
              </div>
              <h3 className="text-lg font-black text-slate-900 mb-2">Kéo thả hoặc click để chọn tệp</h3>
              <p className="text-sm text-slate-500 font-bold">Dung lượng tối đa 50MB</p>
            </div>
          )}

          {uploadStep === 'metadata' && selectedFile && (
            <div className="space-y-6">
              <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm">
                  <FileText size={24} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-black text-slate-900 truncate">{selectedFile.name}</p>
                  <p className="text-xs text-slate-500 font-bold">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                </div>
                <button onClick={() => setUploadStep('select')} className="text-xs font-black text-red-600 hover:underline">Thay đổi</button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Loại hồ sơ</label>
                  <select 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20"
                    value={metadata.recordType}
                    onChange={(e) => setMetadata({...metadata, recordType: e.target.value})}
                  >
                    <option value="IRC">IRC (Đăng ký đầu tư)</option>
                    <option value="ERC">ERC (Đăng ký kinh doanh)</option>
                    <option value="GPXD">GPXD (Giấy phép xây dựng)</option>
                    <option value="PCCC_NghiemThu">PCCC Nghiệm thu</option>
                    <option value="OTHER">Khác</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Doanh nghiệp</label>
                  <input 
                    type="text"
                    placeholder="Tên doanh nghiệp..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20"
                    value={metadata.enterprise}
                    onChange={(e) => setMetadata({...metadata, enterprise: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tags (Cách nhau bởi dấu phẩy)</label>
                <input 
                  type="text"
                  placeholder="Ví dụ: Quan trọng, 2024, KCN VSIP..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20"
                  value={metadata.tags}
                  onChange={(e) => setMetadata({...metadata, tags: e.target.value})}
                />
              </div>

              {isNewVersion && (
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ghi chú phiên bản</label>
                  <textarea 
                    placeholder="Lý do cập nhật phiên bản mới..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20 h-24 resize-none"
                    value={metadata.comment}
                    onChange={(e) => setMetadata({...metadata, comment: e.target.value})}
                  />
                </div>
              )}
            </div>
          )}

          {uploadStep === 'uploading' && (
            <div className="py-12 text-center space-y-6">
              <div className="relative w-32 h-32 mx-auto">
                <svg className="w-full h-full" viewBox="0 0 100 100">
                  <circle className="text-slate-100 stroke-current" strokeWidth="8" fill="transparent" r="40" cx="50" cy="50" />
                  <circle 
                    className="text-blue-600 stroke-current transition-all duration-300" 
                    strokeWidth="8" 
                    strokeDasharray={251.2}
                    strokeDashoffset={251.2 - (251.2 * uploadProgress) / 100}
                    strokeLinecap="round" 
                    fill="transparent" 
                    r="40" cx="50" cy="50" 
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl font-black text-slate-900">{uploadProgress}%</span>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  {scanningMalware ? 'Đang quét mã độc...' : 'Đang tải tệp lên...'}
                </h3>
                <p className="text-sm text-slate-500 font-bold">Vui lòng không đóng cửa sổ này</p>
              </div>
            </div>
          )}

          {uploadStep === 'success' && (
            <div className="py-12 text-center space-y-6">
              <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 size={40} />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">Hoàn tất!</h3>
                <p className="text-sm text-slate-500 font-bold">Tài liệu đã được lưu trữ và đưa vào hàng đợi AI OCR</p>
              </div>
              <button 
                onClick={onClose}
                className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-slate-800 transition-all"
              >
                Đóng
              </button>
            </div>
          )}
        </div>

        {uploadStep === 'metadata' && (
          <div className="p-8 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
            <button onClick={onClose} className="px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold text-sm hover:bg-slate-100 transition-all">Hủy</button>
            <button 
              onClick={handleUpload} 
              disabled={isLockedByOther}
              className={`px-8 py-3 rounded-2xl font-bold text-sm transition-all shadow-lg ${
                isLockedByOther 
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none' 
                  : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/20'
              }`}
            >
              {isLockedByOther ? 'Đang bị khóa' : 'Bắt đầu tải lên'}
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default UploadFileModal;
