import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Filter, 
  Download, 
  Upload, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Eye, 
  Edit3, 
  Link as LinkIcon, 
  Trash2,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  FileCheck,
  Zap,
  LayoutDashboard,
  UploadCloud,
  FileSearch,
  AlertTriangle,
  BarChart3,
  Folder as FolderIcon,
  FolderPlus,
  ChevronDown,
  ChevronRight as ChevronRightIcon,
  MoreHorizontal,
  Shield,
  Users,
  User as UserIcon,
  Building2,
  Lock,
  Unlock,
  Plus,
  X,
  Move,
  History,
  FileUp,
  Check,
  Loader2,
  BrainCircuit
} from 'lucide-react';
import { OCRRecord, Folder, FolderPermission, AuditLog, User, ComplianceAlert, AIKnowledgeStatus } from '../types';
import { MOCK_OCR_RECORDS, MOCK_FOLDERS, MOCK_AUDIT_LOGS, MOCK_COMPLIANCE_ALERTS } from '../data/mockData';
import { vectorService } from '../services/vectorService';
import { toast } from 'sonner';
import { useAuth } from '../AuthContext';
import UploadFileModal from './UploadFileModal';
import VersionHistoryModal from './VersionHistoryModal';
import MoveFolderModal from './MoveFolderModal';
import FolderPermissionsModal from './FolderPermissionsModal';
import DocumentPreviewer from './DocumentPreviewer';
import { AIOCROverview } from './AIOCROverview';
import { AIOCRUpload } from './AIOCRUpload';
import { AIOCRVerification } from './AIOCRVerification';
import AIOCRCompliance from './AIOCRCompliance';
import AIOCRAudit from './AIOCRAudit';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type OCRTab = 'overview' | 'repository' | 'upload' | 'extraction' | 'alerts' | 'audit';

export interface FolderItemProps {
  folder: Folder;
  depth: number;
  folders: Folder[];
  selectedFolderId: string | null;
  setSelectedFolderId: (id: string | null) => void;
  setContextMenu: (menu: { x: number; y: number; folder: Folder } | null) => void;
  onDragStart: (e: React.DragEvent, folderId: string) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, targetFolderId: string) => void;
  draggedFolderId: string | null;
}

const FolderItem: React.FC<FolderItemProps> = ({ 
  folder, 
  depth, 
  folders, 
  selectedFolderId, 
  setSelectedFolderId, 
  setContextMenu,
  onDragStart,
  onDragOver,
  onDrop,
  draggedFolderId
}) => {
  const [isExpanded, setIsExpanded] = useState(depth < 1);
  const children = folders.filter(f => folder.childFolderIds.includes(f.id) && !f.isDeleted);
  const isSelected = selectedFolderId === folder.id;
  const isBeingDragged = draggedFolderId === folder.id;

  return (
    <div 
      className={`select-none transition-opacity ${isBeingDragged ? 'opacity-40' : 'opacity-100'}`}
      draggable
      onDragStart={(e) => onDragStart(e, folder.id)}
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, folder.id)}
    >
      <motion.div
        layout
        onClick={() => setSelectedFolderId(folder.id)}
        onContextMenu={(e) => {
          e.preventDefault();
          setContextMenu({ x: e.clientX, y: e.clientY, folder });
        }}
        className={`flex items-center gap-2 px-3 py-2 rounded-xl cursor-pointer transition-all group ${
          isSelected ? 'bg-blue-50 text-blue-600' : 'hover:bg-slate-50 text-slate-600'
        }`}
        style={{ marginLeft: `${depth * 12}px` }}
      >
        <div 
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(!isExpanded);
          }}
          className="p-1 hover:bg-slate-200 rounded-md transition-all"
        >
          {children.length > 0 ? (
            <motion.div
              animate={{ rotate: isExpanded ? 90 : 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
            >
              <ChevronRightIcon size={14} className={isSelected ? 'text-blue-600' : 'text-slate-400'} />
            </motion.div>
          ) : (
            <div className="w-[14px]" />
          )}
        </div>
        <FolderIcon size={18} className={isSelected ? 'text-blue-600' : 'text-blue-400'} />
        <span className={`text-sm font-bold truncate ${isSelected ? 'text-blue-700' : 'text-slate-700'}`}>
          {folder.name}
        </span>
        {folder.permissions.length > 0 && (
          <Shield size={12} className="text-slate-300 ml-auto opacity-0 group-hover:opacity-100 transition-all" />
        )}
      </motion.div>

      <AnimatePresence initial={false}>
        {isExpanded && children.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            {children.map(child => (
              <FolderItem 
                key={child.id} 
                folder={child} 
                depth={depth + 1} 
                folders={folders}
                selectedFolderId={selectedFolderId}
                setSelectedFolderId={setSelectedFolderId}
                setContextMenu={setContextMenu}
                onDragStart={onDragStart}
                onDragOver={onDragOver}
                onDrop={onDrop}
                draggedFolderId={draggedFolderId}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export interface AIOCRRecordsProps {
  onVerify?: (record: OCRRecord) => void;
}

export const AIOCRRecords: React.FC<AIOCRRecordsProps> = ({ onVerify }) => {
  const { user } = useAuth();
  const isAuthorizedForOverview = user?.role === 'Super Admin' || user?.role === 'Lãnh đạo';
  const [activeTab, setActiveTab] = useState<OCRTab>(isAuthorizedForOverview ? 'overview' : 'repository');
  const [records, setRecords] = useState<OCRRecord[]>(MOCK_OCR_RECORDS);
  const [folders, setFolders] = useState<Folder[]>(MOCK_FOLDERS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(MOCK_AUDIT_LOGS);
  const [complianceAlerts, setComplianceAlerts] = useState<ComplianceAlert[]>(MOCK_COMPLIANCE_ALERTS);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>('f1');
  const [expandedFolderIds, setExpandedFolderIds] = useState<string[]>(['f1', 'f2']);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showVersionHistoryModal, setShowVersionHistoryModal] = useState(false);
  const [showPreviewer, setShowPreviewer] = useState(false);
  const [editingFolder, setEditingFolder] = useState<Folder | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<OCRRecord | null>(null);
  const [isUploadingNewVersion, setIsUploadingNewVersion] = useState(false);
  const [extractingRecord, setExtractingRecord] = useState<OCRRecord | null>(MOCK_OCR_RECORDS[0]);
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [selectedFormat, setSelectedFormat] = useState('all');
  const [selectedTime, setSelectedTime] = useState('all');
  const [selectedClassification, setSelectedClassification] = useState('all');
  const [isSearching, setIsSearching] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; folder?: Folder; record?: OCRRecord } | null>(null);
  const [draggedFolderId, setDraggedFolderId] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isRecycleBinView, setIsRecycleBinView] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const sanitizeQuery = (query: string) => {
    // Lọc bỏ/Escape các ký tự đặc biệt nguy hiểm để chặn truy vấn rác/phá hoại
    const dangerousChars = /[*+.?^${}()|[\]\\]/g;
    if (dangerousChars.test(query)) {
      toast.error('Cú pháp tìm kiếm chứa ký tự không hợp lệ. Vui lòng chỉ nhập văn bản thông thường.', {
        className: 'bg-red-50 text-red-600 border-red-100 font-bold'
      });
      return query.replace(dangerousChars, '');
    }
    return query;
  };

  const filteredRecords = records.filter(record => {
    if (isRecycleBinView) {
      return record.isDeleted;
    }
    
    if (record.isDeleted) return false;

    // Rào chắn Phân quyền: Chỉ trả về tài liệu của doanh nghiệp A (giả định user thuộc doanh nghiệp e1)
    // Nếu là Super Admin, Lãnh đạo, Ban quản lý hoặc Chuyên viên thì xem được tất cả
    const isAdmin = user?.role === 'Super Admin' || 
                    user?.role === 'Lãnh đạo' || 
                    user?.role === 'Ban quản lý KCN/CCN' || 
                    user?.role === 'Chuyên viên chuyên ngành';
    const userEnterpriseId = user?.enterpriseId || 'e1'; 
    if (!isAdmin && record.enterpriseId && record.enterpriseId !== userEnterpriseId) return false;

    const sanitizedSearch = sanitizeQuery(searchQuery).toLowerCase();

    // Tìm kiếm Tương đối (Fuzzy Search giả lập)
    const fuzzyMatch = (text: string, query: string) => {
      if (!query) return true;
      if (text.toLowerCase().includes(query)) return true;
      
      // Giả lập gợi ý sai chính tả: "Biên bãn" -> "Biên bản"
      if (query === 'biên bãn' && text.toLowerCase().includes('biên bản')) return true;
      
      return false;
    };

    const matchesSearch = 
      fuzzyMatch(record.recordCode, sanitizedSearch) ||
      fuzzyMatch(record.recordName, sanitizedSearch) ||
      fuzzyMatch(record.documentNumber, sanitizedSearch) ||
      (record.raw_ocr_data && Object.values(record.raw_ocr_data).some(val => fuzzyMatch(val, sanitizedSearch)));
    
    const matchesType = selectedType === 'all' || record.type === selectedType;
    
    // Kiểm tra đệ quy: Nếu chọn thư mục cha, hiển thị cả tệp trong thư mục con
    const isDescendant = (currentFolderId: string, targetFolderId: string): boolean => {
      if (currentFolderId === targetFolderId) return true;
      const folder = folders.find(f => f.id === currentFolderId);
      if (!folder || !folder.parentId) return false;
      return isDescendant(folder.parentId, targetFolderId);
    };
    const matchesFolder = !selectedFolderId || isDescendant(record.folderId, selectedFolderId);

    // Faceted Filters
    const matchesFormat = selectedFormat === 'all' || record.fileFormat === selectedFormat;
    
    const matchesTime = () => {
      if (selectedTime === 'all') return true;
      const createdAt = new Date(record.createdAt);
      const now = new Date();
      const diffDays = (now.getTime() - createdAt.getTime()) / (1000 * 3600 * 24);
      if (selectedTime === '7d') return diffDays <= 7;
      if (selectedTime === '30d') return diffDays <= 30;
      return true;
    };

    const matchesClassification = selectedClassification === 'all' || record.type === selectedClassification;
    
    return matchesSearch && matchesType && matchesFolder && matchesFormat && matchesTime() && matchesClassification;
  });

  const hasProcessingFiles = records.some(r => r.ocrResult === 'Chờ xử lý');
  const showProcessingWarning = searchQuery && filteredRecords.length === 0 && hasProcessingFiles;

  const toggleFolder = (folderId: string) => {
    setExpandedFolderIds(prev => 
      prev.includes(folderId) 
        ? prev.filter(id => id !== folderId)
        : [...prev, folderId]
    );
  };

  const logAudit = (action: string, details: string, recordId?: string, priority: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW') => {
    const auditEntry: AuditLog = {
      id: `audit-${Date.now()}`,
      userId: 'nguyenminhkien220504@gmail.com',
      userName: 'Nguyễn Minh Kiên',
      action,
      summary: details,
      details,
      timestamp: new Date().toISOString(),
      module: 'ocr',
      recordId: recordId || '',
      ipAddress: '192.168.1.45',
      status: 'success',
      priority
    };
    setAuditLogs(prev => [auditEntry, ...prev]);
    console.log(`[AUDIT LOG - ${priority}]`, auditEntry);
    // In a real app, this would call an API
  };

  const handleAddFolder = (parentId: string | null) => {
    const folderName = prompt('Nhập tên thư mục mới:');
    if (!folderName) return;

    // Check for duplicate name in the same level
    const siblings = folders.filter(f => f.parentId === parentId);
    if (siblings.some(s => s.name.toLowerCase() === folderName.toLowerCase())) {
      toast.error('Tên thư mục đã tồn tại. Vui lòng chọn tên khác.', {
        className: 'bg-red-50 text-red-600 border-red-100 font-bold'
      });
      return;
    }

    const parentFolder = folders.find(f => f.id === parentId);
    const newId = `f-${Date.now()}`;
    const newPath = parentFolder ? `${parentFolder.path}/${folderName}` : `/${folderName}`;

    const newFolder: Folder = {
      id: newId,
      name: folderName,
      parentId,
      path: newPath,
      isInheriting: true,
      isWatermarkEnabled: false,
      permissions: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      childFolderIds: [],
      fileIds: []
    };

    setFolders(prev => {
      const updated = [...prev, newFolder];
      if (parentId) {
        return updated.map(f => f.id === parentId ? { ...f, childFolderIds: [...f.childFolderIds, newId] } : f);
      }
      return updated;
    });

    logAudit('CREATE_FOLDER', `Created folder "${folderName}" at ${newPath}`, newId);
    toast.success('Đã tạo thư mục mới');
  };

  const handleFolderAction = (action: string, folder: Folder) => {
    setContextMenu(null);
    switch (action) {
      case 'permissions':
        setEditingFolder(folder);
        setShowPermissionsModal(true);
        break;
      case 'delete':
        if (folder.childFolderIds.length > 0 || folder.fileIds.length > 0) {
          toast.error('Thư mục này đang chứa dữ liệu. Bắt buộc phải xóa hoặc di chuyển toàn bộ tệp tin bên trong trước khi xóa thư mục gốc.', {
            className: 'bg-red-50 text-red-600 border-red-100 font-bold'
          });
        } else {
          setFolders(prev => prev.map(f => f.id === folder.id ? { 
            ...f, 
            isDeleted: true, 
            deletedAt: new Date().toISOString(),
            deletedBy: 'Nguyễn Minh Kiên',
            originalPath: f.path,
            retentionDays: 30
          } : f));
          logAudit('SOFT_DELETE_FOLDER', `Moved folder "${folder.name}" to Recycle Bin`, folder.id);
          toast.success('Đã chuyển thư mục vào thùng rác');
        }
        break;
      case 'rename':
        const newName = prompt('Nhập tên mới:', folder.name);
        if (newName && newName !== folder.name) {
          const siblings = folders.filter(f => f.parentId === folder.parentId && f.id !== folder.id);
          if (siblings.some(s => s.name.toLowerCase() === newName.toLowerCase())) {
            toast.error('Tên thư mục đã tồn tại. Vui lòng chọn tên khác.');
            return;
          }
          setFolders(prev => prev.map(f => f.id === folder.id ? { ...f, name: newName, updatedAt: new Date().toISOString() } : f));
          logAudit('RENAME_FOLDER', `Renamed folder "${folder.name}" to "${newName}"`, folder.id);
          toast.success('Đã đổi tên thư mục');
        }
        break;
      case 'add':
        handleAddFolder(folder.id);
        break;
      case 'move':
        setEditingFolder(folder);
        setShowMoveModal(true);
        break;
    }
  };

  const toggleLockFile = (record: OCRRecord) => {
    const isLocking = !record.isLocked;
    setRecords(prev => prev.map(r => r.id === record.id ? {
      ...r,
      isLocked: isLocking,
      lockedBy: isLocking ? 'Nguyễn Minh Kiên' : undefined,
      updatedAt: new Date().toISOString()
    } : r));
    
    logAudit(isLocking ? 'LOCK_FILE' : 'UNLOCK_FILE', `${isLocking ? 'Locked' : 'Unlocked'} file "${record.recordName}"`, record.id);
    toast.success(isLocking ? 'Đã khóa tệp tin' : 'Đã mở khóa tệp tin');
  };

  const handleSoftDeleteRecord = (record: OCRRecord) => {
    const folder = folders.find(f => f.id === record.folderId);
    setRecords(prev => prev.map(r => r.id === record.id ? { 
      ...r, 
      isDeleted: true, 
      deletedAt: new Date().toISOString(),
      deletedBy: 'Nguyễn Minh Kiên',
      originalPath: folder ? `${folder.path}/${r.recordName}` : `/${r.recordName}`,
      retentionDays: 30
    } : r));
    logAudit('SOFT_DELETE_RECORD', `Moved record "${record.recordName}" to Recycle Bin`, record.id);
    toast.success('Đã chuyển tệp tin vào thùng rác');
    setContextMenu(null);
  };

  const handleRestore = (item: OCRRecord | Folder) => {
    if ('recordName' in item) {
      setRecords(prev => prev.map(r => r.id === item.id ? { ...r, isDeleted: false } : r));
      logAudit('RESTORE_RECORD', `Restored record "${item.recordName}" from Recycle Bin`, item.id);
    } else {
      setFolders(prev => prev.map(f => f.id === item.id ? { ...f, isDeleted: false } : f));
      logAudit('RESTORE_FOLDER', `Restored folder "${item.name}" from Recycle Bin`, item.id);
    }
    toast.success('Đã khôi phục thành công');
    setContextMenu(null);
  };

  const handlePermanentDelete = (item: OCRRecord | Folder) => {
    // RBAC: Only Super Admin can permanent delete. Mocking role check here.
    const userRole = 'admin'; // This should be dynamic
    if (userRole !== 'admin') {
      toast.error('Bạn không có quyền xóa vĩnh viễn. Chỉ Super Admin mới có quyền này.');
      return;
    }

    if (confirm('BẠN CÓ CHẮC CHẮN MUỐN XÓA VĨNH VIỄN? Thao tác này không thể hoàn tác và dữ liệu sẽ bị xóa khỏi máy chủ sau khi backup.')) {
      if ('recordName' in item) {
        setRecords(prev => prev.filter(r => r.id !== item.id));
        logAudit('PERMANENT_DELETE_RECORD', `Permanently deleted record "${item.recordName}"`, item.id, 'HIGH');
      } else {
        setFolders(prev => prev.filter(f => f.id !== item.id));
        logAudit('PERMANENT_DELETE_FOLDER', `Permanently deleted folder "${item.name}"`, item.id, 'HIGH');
      }
      toast.success('Đã xóa vĩnh viễn dữ liệu');
      setContextMenu(null);
    }
  };

  const handleLoadToAI = async (record: OCRRecord) => {
    if (record.ocrResult !== 'Thành công') {
      toast.error('Chỉ hồ sơ đã xác thực OCR thành công mới có thể nạp vào AI');
      return;
    }

    await vectorService.loadToAI(record, (status) => {
      setRecords(prev => prev.map(r => r.id === record.id ? { ...r, aiStatus: status } : r));
    });
    
    logAudit('AI_VECTORIZATION', `Loaded document "${record.recordName}" into AI Knowledge Base`, record.id, 'MEDIUM');
    toast.success(`Đã nạp tri thức "${record.recordName}" thành công`);
  };

  const handlePreview = (record: OCRRecord) => {
    setSelectedRecord(record);
    setShowPreviewer(true);
    logAudit('VIEW_FILE', `Viewed document "${record.recordName}" (${record.recordCode})`, record.id, 'LOW');
  };

  const handleDragStart = (e: React.DragEvent, folderId: string) => {
    setDraggedFolderId(folderId);
    e.dataTransfer.setData('folderId', folderId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetFolderId: string) => {
    e.preventDefault();
    const sourceFolderId = e.dataTransfer.getData('folderId');
    
    if (sourceFolderId === targetFolderId) return;
    
    // Prevent dropping into its own descendants
    const isDescendant = (parent: string, child: string): boolean => {
      const folder = folders.find(f => f.id === parent);
      if (!folder) return false;
      if (folder.childFolderIds.includes(child)) return true;
      return folder.childFolderIds.some(id => isDescendant(id, child));
    };

    if (isDescendant(sourceFolderId, targetFolderId)) {
      toast.error('Không thể di chuyển thư mục vào chính thư mục con của nó');
      return;
    }

    setFolders(prev => {
      const sourceFolder = prev.find(f => f.id === sourceFolderId);
      const targetFolder = prev.find(f => f.id === targetFolderId);
      if (!sourceFolder || !targetFolder) return prev;

      // Remove from old parent
      const updatedFolders = prev.map(f => {
        if (f.id === sourceFolder.parentId) {
          return { ...f, childFolderIds: f.childFolderIds.filter(id => id !== sourceFolderId) };
        }
        if (f.id === targetFolderId) {
          return { ...f, childFolderIds: [...f.childFolderIds, sourceFolderId] };
        }
        if (f.id === sourceFolderId) {
          const newPath = `${targetFolder.path}/${sourceFolder.name}`;
          return { ...f, parentId: targetFolderId, path: newPath };
        }
        return f;
      });

      return updatedFolders;
    });

    toast.success('Đã di chuyển thư mục');
    setDraggedFolderId(null);
  };

  const getStatusStyles = (status: OCRRecord['status']) => {
    switch (status) {
      case 'Hợp lệ':
        return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'Sắp hết hạn':
        return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'Hết hạn':
        return 'bg-red-50 text-red-600 border-red-100';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  const getOCRResultStyles = (result: OCRRecord['ocrResult']) => {
    switch (result) {
      case 'Thành công':
        return 'text-emerald-600';
      case 'Cần kiểm tra':
        return 'text-amber-600';
      case 'Chờ xử lý':
        return 'text-blue-600 animate-pulse';
      case 'Lỗi lập chỉ mục':
        return 'text-red-600';
      default:
        return 'text-slate-600';
    }
  };

  const getAIStatusStyles = (status?: AIKnowledgeStatus) => {
    switch (status) {
      case 'Đã sẵn sàng tra cứu': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'Đang xử lý': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'Lỗi nạp AI': return 'bg-red-50 text-red-600 border-red-100';
      case 'Chờ nạp AI': return 'bg-slate-50 text-slate-500 border-slate-100';
      default: return 'bg-slate-50 text-slate-400 border-slate-100';
    }
  };

  const handleSaveExtraction = (updatedRecord: OCRRecord) => {
    setRecords(prev => prev.map(r => r.id === updatedRecord.id ? updatedRecord : r));
    
    // Auto-resolve compliance alerts for this record
    setComplianceAlerts(prev => prev.map(alert => 
      alert.recordId === updatedRecord.id ? { ...alert, status: 'RESOLVED' } : alert
    ));

    setExtractingRecord(null);
    toast.success('Đã xác thực dữ liệu hồ sơ. Các cảnh báo liên quan đã được tự động giải quyết.');
  };

  const handleDropFile = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      const existingRecord = records.find(r => 
        r.folderId === selectedFolderId && 
        r.fileName.toLowerCase() === file.name.toLowerCase()
      );

      if (existingRecord) {
        if (existingRecord.isLocked && existingRecord.lockedBy !== 'Nguyễn Minh Kiên') {
          toast.error(`Tệp tin này đang được [${existingRecord.lockedBy}] cập nhật. Vui lòng thử lại sau.`);
          return;
        }
        setSelectedRecord(existingRecord);
        setIsUploadingNewVersion(true);
        setShowUploadModal(true);
        // We can't easily pass the File object to the modal through state here without changing props,
        // but for a mock we'll just open the modal.
      } else {
        // Normal upload
        setIsUploadingNewVersion(false);
        setSelectedRecord(null);
        setShowUploadModal(true);
      }
    }
  };

  const tabs = [
    { id: 'overview', label: 'Tổng quan OCR', icon: LayoutDashboard, hidden: !isAuthorizedForOverview },
    { id: 'repository', label: 'Kho hồ sơ số', icon: FileText },
    { id: 'upload', label: 'Upload & OCR', icon: UploadCloud },
    { id: 'extraction', label: 'Trích xuất và Đối chiếu', icon: FileSearch },
    { id: 'alerts', label: 'Cảnh báo và Ticket', icon: AlertTriangle },
    { id: 'audit', label: 'Báo cáo tuân thủ', icon: History },
  ];

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header Section */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
              <FileCheck size={20} />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight font-verdana not-italic">AI OCR Hồ sơ & Số hóa</h1>
              <p className="text-xs text-slate-500 font-medium">Tự động trích xuất, phân loại và kiểm soát tuân thủ hồ sơ KCN</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-7 h-7 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-600">
                  U{i}
                </div>
              ))}
            </div>
            <button className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all">
              <Zap size={18} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-6">
        {tabs.map(tab => !tab.hidden && (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as OCRTab)}
              className={`pb-3 text-xs font-bold transition-all relative ${
                activeTab === tab.id ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <motion.div 
                  layoutId="activeTabOCR"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full"
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div 
        className={cn(
          "flex-1 flex overflow-hidden relative transition-all",
          activeTab !== 'extraction' && "p-6 gap-6",
          isDraggingOver && "bg-blue-50/50"
        )}
        onClick={() => setContextMenu(null)}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={(e) => {
          if (activeTab === 'repository') {
            handleDropFile(e);
          }
        }}
      >
        <AnimatePresence mode="wait">
          {activeTab === 'overview' ? (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex-1 overflow-hidden"
            >
              <AIOCROverview />
            </motion.div>
          ) : activeTab === 'upload' ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex-1 overflow-hidden"
          >
            <AIOCRUpload 
              onVerify={(record) => {
                setExtractingRecord(record);
                setActiveTab('extraction');
              }} 
              setRecords={setRecords}
            />
          </motion.div>
        ) : activeTab === 'alerts' ? (
          <motion.div
            key="alerts"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex-1 overflow-hidden"
          >
            <AIOCRCompliance 
              alerts={complianceAlerts} 
              setAlerts={setComplianceAlerts} 
            />
          </motion.div>
        ) : activeTab === 'extraction' ? (
          <motion.div
            key="extraction"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex-1 overflow-hidden"
          >
            <AIOCRVerification 
              record={extractingRecord || records[0]} 
              records={records}
              onBack={() => {
                setActiveTab('repository');
              }} 
              onSelectRecord={(r) => setExtractingRecord(r)}
              onSave={handleSaveExtraction}
              onCreateTicket={(record, reason) => {
                toast.info('Đang chuyển hướng sang module G2B (Epic 09) để tạo Ticket...');
                console.log('Redirecting to G2B Ticket Creation:', { record, reason });
                // In a real app: setActiveTab('g2b-tickets');
              }}
            />
          </motion.div>
        ) : activeTab === 'audit' ? (
          <motion.div
            key="audit"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex-1 overflow-hidden"
          >
            <AIOCRAudit />
          </motion.div>
        ) : (
          <motion.div
            key="repository"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex-1 overflow-hidden flex gap-8"
          >
            {/* Context Menu */}
            <AnimatePresence>
              {contextMenu && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed bg-white border border-slate-200 rounded-2xl shadow-2xl py-2 w-56 z-[60]"
              style={{ top: contextMenu.y, left: contextMenu.x }}
              onClick={(e) => e.stopPropagation()}
            >
              {contextMenu.folder && (
                <>
                  <div className="px-4 py-2 border-b border-slate-100 mb-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Thư mục: {contextMenu.folder.name}</p>
                  </div>
                  {contextMenu.folder.isDeleted ? (
                    <>
                      <button onClick={() => handleRestore(contextMenu.folder!)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-blue-600 hover:bg-blue-50 flex items-center gap-3">
                        <History size={16} /> Khôi phục
                      </button>
                      <button onClick={() => handlePermanentDelete(contextMenu.folder!)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-3">
                        <Trash2 size={16} /> Xóa vĩnh viễn
                      </button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => handleFolderAction('add', contextMenu.folder!)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3">
                        <Plus size={16} className="text-blue-600" /> Thêm thư mục con
                      </button>
                      <button onClick={() => handleFolderAction('rename', contextMenu.folder!)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3">
                        <Edit3 size={16} className="text-slate-400" /> Đổi tên
                      </button>
                      <button onClick={() => handleFolderAction('move', contextMenu.folder!)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3">
                        <Move size={16} className="text-slate-400" /> Di chuyển (Move to)
                      </button>
                      <button onClick={() => handleFolderAction('permissions', contextMenu.folder!)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3">
                        <Shield size={16} className="text-blue-600" /> Phân quyền
                      </button>
                      <div className="h-px bg-slate-100 my-1" />
                      <button onClick={() => handleFolderAction('delete', contextMenu.folder!)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-3">
                        <Trash2 size={16} /> Xóa thư mục
                      </button>
                    </>
                  )}
                </>
              )}

              {contextMenu.record && (
                <>
                  <div className="px-4 py-2 border-b border-slate-100 mb-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tệp tin: {contextMenu.record.recordName}</p>
                  </div>
                  {contextMenu.record.isDeleted ? (
                    <>
                      <button onClick={() => handleRestore(contextMenu.record!)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-blue-600 hover:bg-blue-50 flex items-center gap-3">
                        <History size={16} /> Khôi phục
                      </button>
                      <button onClick={() => handlePermanentDelete(contextMenu.record!)} className="w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-3">
                        <Trash2 size={16} /> Xóa vĩnh viễn
                      </button>
                    </>
                  ) : (
                    <>
                      <button 
                        onClick={() => {
                          setSelectedRecord(contextMenu.record!);
                          setIsUploadingNewVersion(true);
                          setShowUploadModal(true);
                          setContextMenu(null);
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3"
                      >
                        <Upload size={16} className="text-blue-600" /> Cập nhật phiên bản mới
                      </button>
                      <button 
                        onClick={() => {
                          setSelectedRecord(contextMenu.record!);
                          setShowVersionHistoryModal(true);
                          setContextMenu(null);
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3"
                      >
                        <History size={16} className="text-amber-600" /> Lịch sử phiên bản
                      </button>
                      <button 
                        onClick={() => {
                          toggleLockFile(contextMenu.record!);
                          setContextMenu(null);
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3"
                      >
                        {contextMenu.record.isLocked ? <Unlock size={16} className="text-amber-600" /> : <Lock size={16} className="text-slate-400" />}
                        {contextMenu.record.isLocked ? 'Mở khóa tệp tin' : 'Khóa tệp tin'}
                      </button>
                      <div className="h-px bg-slate-100 my-1" />
                      <button 
                        onClick={() => handleSoftDeleteRecord(contextMenu.record!)}
                        className="w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-3"
                      >
                        <Trash2 size={16} /> Xóa tệp tin
                      </button>
                    </>
                  )}
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Permissions Modal */}
        <AnimatePresence>
          {showPermissionsModal && editingFolder && (
            <FolderPermissionsModal 
              folder={editingFolder} 
              onClose={() => {
                setShowPermissionsModal(false);
                setEditingFolder(null);
              }} 
              setFolders={setFolders}
              logAudit={logAudit}
            />
          )}
        </AnimatePresence>

        {/* Move Modal */}
        <AnimatePresence>
          {showMoveModal && editingFolder && (
            <MoveFolderModal 
              folder={editingFolder} 
              onClose={() => {
                setShowMoveModal(false);
                setEditingFolder(null);
              }} 
              folders={folders}
              setFolders={setFolders}
              logAudit={logAudit}
            />
          )}
        </AnimatePresence>

        {/* Upload Modal */}
        <AnimatePresence>
          {showUploadModal && (
            <UploadFileModal 
              onClose={() => {
                setShowUploadModal(false);
                setIsUploadingNewVersion(false);
                setSelectedRecord(null);
              }}
              isNewVersion={isUploadingNewVersion}
              targetRecord={selectedRecord}
              selectedFolderId={selectedFolderId}
              records={records}
              setRecords={setRecords}
              logAudit={logAudit}
            />
          )}
        </AnimatePresence>

        {/* Version History Modal */}
        <AnimatePresence>
          {showVersionHistoryModal && selectedRecord && (
            <VersionHistoryModal 
              record={selectedRecord}
              onClose={() => {
                setShowVersionHistoryModal(false);
                setSelectedRecord(null);
              }}
              setRecords={setRecords}
              logAudit={logAudit}
            />
          )}
        </AnimatePresence>

        {/* Document Previewer Overlay */}
        <AnimatePresence>
          {showPreviewer && selectedRecord && (
            <DocumentPreviewer 
              record={selectedRecord}
              folder={folders.find(f => f.id === selectedRecord.folderId)!}
              onClose={() => {
                setShowPreviewer(false);
                setSelectedRecord(null);
              }}
              userRole="admin" // Mock role
              userName="Nguyễn Minh Kiên"
              userEmail="nguyenminhkien220504@gmail.com"
            />
          )}
        </AnimatePresence>

        {/* Folder Tree Sidebar */}
        <div className="w-80 bg-white rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Cây thư mục</h3>
            <button 
              onClick={() => handleAddFolder(null)}
              className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-all"
            >
              <FolderPlus size={18} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            {folders.filter(f => !f.parentId && !f.isDeleted).map(rootFolder => (
              <FolderItem 
                key={rootFolder.id} 
                folder={rootFolder} 
                depth={0} 
                folders={folders}
                selectedFolderId={selectedFolderId}
                setSelectedFolderId={(id) => {
                  setSelectedFolderId(id);
                  setIsRecycleBinView(false);
                }}
                setContextMenu={setContextMenu}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                draggedFolderId={draggedFolderId}
              />
            ))}
          </div>
          
          <div className="px-4 py-2">
            <div className="h-px bg-slate-100 w-full mb-2" />
            <button 
              onClick={() => {
                setIsRecycleBinView(true);
                setSelectedFolderId(null);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all ${isRecycleBinView ? 'bg-red-50 text-red-600 shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <Trash2 size={18} className={isRecycleBinView ? 'text-red-600' : 'text-slate-400'} />
              <span className="text-sm font-black uppercase tracking-widest">Thùng rác</span>
            </button>
          </div>

          <div className="p-4 bg-slate-50 border-t border-slate-100 space-y-4">
            <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Bộ lọc đa chiều</p>
              
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-500 px-2">Định dạng</label>
                <select 
                  value={selectedFormat}
                  onChange={(e) => setSelectedFormat(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="all">Tất cả</option>
                  <option value="PDF">PDF</option>
                  <option value="Word">Word</option>
                  <option value="Excel">Excel</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-500 px-2">Thời gian</label>
                <select 
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="all">Tất cả thời gian</option>
                  <option value="7d">7 ngày qua</option>
                  <option value="30d">30 ngày qua</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-500 px-2">Phân loại</label>
                <select 
                  value={selectedClassification}
                  onChange={(e) => setSelectedClassification(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="all">Tất cả phân loại</option>
                  <option value="IRC">IRC</option>
                  <option value="ERC">ERC</option>
                  <option value="GPXD">GPXD</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs font-bold text-slate-500 px-2">
              <Shield size={14} />
              <span>Bảo mật theo tiêu chuẩn ISO 27001</span>
            </div>
          </div>
        </div>

        {/* Grid View / Table */}
        <div className="flex-1 bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          {/* Toolbar */}
          <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1 max-w-2xl">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text"
                  placeholder="Tìm tên hồ sơ, số văn bản, doanh nghiệp..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>
              <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200">
                <button 
                  onClick={() => setViewMode('table')}
                  className={`p-2 rounded-xl transition-all ${viewMode === 'table' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  <Filter size={18} />
                </button>
                <button 
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  <LayoutDashboard size={18} />
                </button>
              </div>
              <select 
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
              >
                <option value="all">Tất cả loại hồ sơ</option>
                <option value="IRC">IRC</option>
                <option value="ERC">ERC</option>
                <option value="GPXD">GPXD</option>
                <option value="PCCC_NghiemThu">PCCC Nghiệm thu</option>
              </select>
            </div>
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold text-sm hover:bg-slate-50 transition-all shadow-sm">
                <Download size={18} />
                <span>Export</span>
              </button>
              <button 
                onClick={() => {
                  setIsUploadingNewVersion(false);
                  setSelectedRecord(null);
                  setShowUploadModal(true);
                }}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
              >
                <Upload size={18} />
                <span>Upload mới</span>
              </button>
            </div>
          </div>

          {/* Table / Grid View */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
            {searchQuery === 'biên bãn' && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-100 rounded-2xl flex items-center gap-3">
                <AlertCircle size={18} className="text-blue-600" />
                <p className="text-sm font-bold text-blue-700">
                  Có phải bạn muốn tìm: <span className="underline cursor-pointer" onClick={() => setSearchQuery('biên bản')}>Biên bản</span>
                </p>
              </div>
            )}

            {showProcessingWarning && (
              <div className="mb-4 p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-center gap-3">
                <Clock size={20} className="text-amber-600 animate-spin" />
                <p className="text-sm font-bold text-amber-700">
                  Một số tài liệu mới đang trong quá trình đọc nội dung, vui lòng thử lại sau vài phút.
                </p>
              </div>
            )}

            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {/* Folders in Grid */}
                {folders.filter(f => isRecycleBinView ? f.isDeleted : (f.parentId === selectedFolderId && !f.isDeleted)).map(folder => (
                  <div 
                    key={folder.id}
                    className={`group border rounded-3xl p-6 transition-all cursor-pointer relative ${isRecycleBinView ? 'bg-red-50/30 border-red-100 hover:bg-red-50 hover:shadow-red-600/5' : 'bg-slate-50 border-slate-200 hover:bg-white hover:shadow-xl hover:shadow-blue-600/5 hover:border-blue-200'}`}
                    onClick={() => !isRecycleBinView && setSelectedFolderId(folder.id)}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isRecycleBinView ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600 group-hover:bg-blue-600 group-hover:text-white'}`}>
                        <FolderIcon size={24} />
                      </div>
                      {isRecycleBinView ? (
                        <div className="flex items-center gap-1">
                          <button 
                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-xl transition-all"
                            onClick={(e) => { e.stopPropagation(); handleRestore(folder); }}
                            title="Khôi phục"
                          >
                            <History size={16} />
                          </button>
                          <button 
                            className="p-2 text-red-600 hover:bg-red-100 rounded-xl transition-all"
                            onClick={(e) => { e.stopPropagation(); handlePermanentDelete(folder); }}
                            title="Xóa vĩnh viễn"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ) : (
                        <button 
                          className="p-2 text-slate-400 hover:text-slate-600 opacity-0 group-hover:opacity-100 transition-all"
                          onClick={(e) => {
                            e.stopPropagation();
                            setContextMenu({ x: e.clientX, y: e.clientY, folder });
                          }}
                        >
                          <MoreVertical size={18} />
                        </button>
                      )}
                    </div>
                    <h4 className="text-sm font-black text-slate-900 mb-1 truncate">{folder.name}</h4>
                    {isRecycleBinView ? (
                      <div className="mt-2">
                        <p className="text-[9px] text-slate-500 font-bold truncate">Gốc: {folder.originalPath || '/'}</p>
                        <p className="text-[9px] text-red-500 font-bold mt-1">Xóa: {folder.deletedAt ? new Date(folder.deletedAt).toLocaleDateString() : '-'}</p>
                      </div>
                    ) : (
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                        {folder.childFolderIds.length} thư mục • {folder.fileIds.length} tệp tin
                      </p>
                    )}
                  </div>
                ))}

                {/* Files in Grid */}
                {filteredRecords.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map(record => (
                  <div 
                    key={record.id}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setContextMenu({ x: e.clientX, y: e.clientY, record });
                    }}
                    onDoubleClick={() => !isRecycleBinView && handlePreview(record)}
                    className={`group border rounded-3xl p-6 transition-all cursor-pointer relative ${isRecycleBinView ? 'bg-red-50/30 border-red-100 hover:bg-red-50' : 'bg-white border-slate-100 hover:shadow-xl hover:shadow-slate-200/50 hover:border-blue-200'}`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isRecycleBinView ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600'}`}>
                        <FileText size={24} />
                      </div>
                      {isRecycleBinView ? (
                        <div className="flex items-center gap-1">
                          <button 
                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-xl transition-all"
                            onClick={(e) => { e.stopPropagation(); handleRestore(record); }}
                            title="Khôi phục"
                          >
                            <History size={16} />
                          </button>
                          <button 
                            className="p-2 text-red-600 hover:bg-red-100 rounded-xl transition-all"
                            onClick={(e) => { e.stopPropagation(); handlePermanentDelete(record); }}
                            title="Xóa vĩnh viễn"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ) : (
                        <div className={`px-2 py-1 rounded-lg border text-[8px] font-black uppercase tracking-tighter ${getStatusStyles(record.status)}`}>
                          {record.status}
                        </div>
                      )}
                    </div>
                    <h4 className="text-sm font-black text-slate-900 mb-1 truncate">{record.recordName}</h4>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-black text-blue-600 tracking-tight">{record.recordCode}</span>
                      {!isRecycleBinView && <span className="text-[10px] text-slate-400 font-bold">{record.version}</span>}
                    </div>
                    
                    {!isRecycleBinView && (
                      <div className={cn(
                        "mb-4 px-3 py-2 rounded-xl border text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2",
                        record.ocrResult === 'Chờ xử lý' ? 'bg-blue-50 text-blue-600 border-blue-100' : 
                        record.ocrResult === 'Thành công' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                        record.ocrResult === 'Lỗi lập chỉ mục' ? 'bg-red-50 text-red-600 border-red-100' :
                        'bg-slate-50 text-slate-400 border-slate-100'
                      )}>
                        {record.ocrResult === 'Chờ xử lý' ? (
                          <>
                            <Loader2 size={12} className="animate-spin" />
                            Đang xử lý nội dung (OCR)...
                          </>
                        ) : record.ocrResult === 'Thành công' ? (
                          <>
                            <CheckCircle2 size={12} />
                            Sẵn sàng tìm kiếm
                          </>
                        ) : record.ocrResult === 'Lỗi lập chỉ mục' ? (
                          <>
                            <AlertCircle size={12} />
                            Lỗi lập chỉ mục
                          </>
                        ) : (
                          <>
                            <BrainCircuit size={12} />
                            {record.aiStatus || 'Chờ nạp AI'}
                          </>
                        )}
                      </div>
                    )}
                    
                    {isRecycleBinView ? (
                      <div className="mt-auto pt-4 border-t border-red-100">
                        <p className="text-[9px] text-slate-500 font-bold truncate">Gốc: {record.originalPath || '/'}</p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-[9px] text-red-500 font-bold">Xóa: {record.deletedAt ? new Date(record.deletedAt).toLocaleDateString() : '-'}</span>
                          <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[8px] font-black rounded uppercase tracking-tighter">
                            {record.retentionDays || 30} ngày
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-slate-100 text-[8px] font-black text-slate-500 rounded uppercase tracking-tighter">
                            {record.fileFormat}
                          </span>
                          <span className="text-[9px] text-slate-400 font-bold">{record.fileSize}</span>
                        </div>
                        <span className="text-[9px] text-slate-400 font-bold italic">{record.uploader}</span>
                      </div>
                    )}
                    
                    {!isRecycleBinView && (
                      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all">
                        <div className="relative group/filemenu">
                          <button className="p-2 bg-white border border-slate-200 rounded-xl shadow-sm text-slate-400 hover:text-blue-600">
                            <MoreHorizontal size={14} />
                          </button>
                          <div className="absolute top-full right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl py-2 w-48 z-10 hidden group-hover/filemenu:block">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setExtractingRecord(record);
                                setActiveTab('extraction');
                              }}
                              className="w-full text-left px-4 py-2 text-xs font-bold text-blue-600 hover:bg-blue-50 flex items-center gap-2"
                            >
                              <FileSearch size={14} /> Đối chiếu & Xác thực
                            </button>
                            <div className="h-px bg-slate-100 my-1" />
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedRecord(record);
                                setIsUploadingNewVersion(true);
                                setShowUploadModal(true);
                              }}
                              className="w-full text-left px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-2"
                            >
                              <Upload size={14} /> Tải phiên bản mới
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedRecord(record);
                                setShowVersionHistoryModal(true);
                              }}
                              className="w-full text-left px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-2"
                            >
                              <History size={14} /> Lịch sử phiên bản
                            </button>
                            <div className="h-px bg-slate-100 my-1" />
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleLockFile(record);
                              }}
                              className={`w-full text-left px-4 py-2 text-xs font-bold hover:bg-slate-50 flex items-center gap-2 ${record.isLocked ? 'text-amber-600' : 'text-slate-600'}`}
                            >
                              {record.isLocked ? <Unlock size={14} /> : <Lock size={14} />}
                              {record.isLocked ? 'Mở khóa tệp tin' : 'Khóa tệp tin'}
                            </button>
                            <div className="h-px bg-slate-100 my-1" />
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSoftDeleteRecord(record);
                              }}
                              className="w-full text-left px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2"
                            >
                              <Trash2 size={14} /> Xóa tệp tin
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50">
                    {isRecycleBinView ? (
                      <>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Loại</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tên</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Đường dẫn gốc</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày xóa</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Người xóa</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời gian còn lại</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thao tác</th>
                      </>
                    ) : (
                      <>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Định dạng</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tên tệp</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Dung lượng</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày tải lên</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Người tải lên</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Phiên bản</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">AI Knowledge</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thao tác</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {/* Folders in Table */}
                  {folders.filter(f => isRecycleBinView ? f.isDeleted : (f.parentId === selectedFolderId && !f.isDeleted)).map(folder => (
                    <tr key={folder.id} className="hover:bg-slate-50/50 transition-all group cursor-pointer" onClick={() => !isRecycleBinView && setSelectedFolderId(folder.id)}>
                      <td className="px-6 py-4 text-center">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto ${isRecycleBinView ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                          <FolderIcon size={20} />
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-black text-slate-900 tracking-tight">{folder.name}</p>
                          {!isRecycleBinView && <p className="text-[10px] text-slate-400 font-bold uppercase">{folder.childFolderIds.length} thư mục • {folder.fileIds.length} tệp tin</p>}
                        </div>
                      </td>
                      {isRecycleBinView ? (
                        <>
                          <td className="px-6 py-4"><span className="text-xs font-bold text-slate-400">{folder.originalPath || '/'}</span></td>
                          <td className="px-6 py-4"><span className="text-xs font-bold text-slate-400">{folder.deletedAt ? new Date(folder.deletedAt).toLocaleString() : '-'}</span></td>
                          <td className="px-6 py-4"><span className="text-xs font-bold text-slate-400">{folder.deletedBy || '-'}</span></td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-1 bg-amber-50 text-amber-600 text-[10px] font-black rounded-lg border border-amber-100">
                              {folder.retentionDays || 30} ngày
                            </span>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-6 py-4"><span className="text-xs font-bold text-slate-400">-</span></td>
                          <td className="px-6 py-4"><span className="text-xs font-bold text-slate-400">{folder.createdAt.split('T')[0]}</span></td>
                          <td className="px-6 py-4"><span className="text-xs font-bold text-slate-400">Hệ thống</span></td>
                          <td className="px-6 py-4"><span className="text-xs font-bold text-slate-400">-</span></td>
                          <td className="px-6 py-4"><span className="text-xs font-bold text-slate-400">-</span></td>
                        </>
                      )}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {isRecycleBinView ? (
                            <>
                              <button 
                                onClick={(e) => { e.stopPropagation(); handleRestore(folder); }}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                                title="Khôi phục"
                              >
                                <History size={16} />
                              </button>
                              <button 
                                onClick={(e) => { e.stopPropagation(); handlePermanentDelete(folder); }}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-all"
                                title="Xóa vĩnh viễn"
                              >
                                <Trash2 size={16} />
                              </button>
                            </>
                          ) : (
                            <button 
                              className="p-2 text-slate-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-all"
                              onClick={(e) => {
                                e.stopPropagation();
                                setContextMenu({ x: e.clientX, y: e.clientY, folder });
                              }}
                            >
                              <MoreHorizontal size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}

                  {/* Files in Table */}
                  {filteredRecords.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((record) => (
                    <tr 
                      key={record.id} 
                      onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setContextMenu({ x: e.clientX, y: e.clientY, record });
                      }}
                      onDoubleClick={() => !isRecycleBinView && handlePreview(record)}
                      className="hover:bg-slate-50/50 transition-all group cursor-pointer"
                    >
                      <td className="px-6 py-4 text-center">
                        {isRecycleBinView ? (
                          <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center text-red-600 mx-auto">
                            <FileText size={20} />
                          </div>
                        ) : (
                          <span className="px-2 py-1 bg-slate-100 text-[9px] font-black text-slate-500 rounded uppercase tracking-tighter">
                            {record.fileFormat}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {!isRecycleBinView && (
                            <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-white group-hover:shadow-sm transition-all">
                              <FileText size={20} />
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-black text-slate-900 tracking-tight">{record.recordName}</p>
                            <p className={`text-[10px] font-bold ${isRecycleBinView ? 'text-blue-600' : 'text-slate-400'}`}>{isRecycleBinView ? record.recordCode : record.fileName}</p>
                          </div>
                        </div>
                      </td>
                      {isRecycleBinView ? (
                        <>
                          <td className="px-6 py-4"><span className="text-xs font-bold text-slate-400">{record.originalPath || '/'}</span></td>
                          <td className="px-6 py-4"><span className="text-xs font-bold text-slate-400">{record.deletedAt ? new Date(record.deletedAt).toLocaleString() : '-'}</span></td>
                          <td className="px-6 py-4"><span className="text-xs font-bold text-slate-400">{record.deletedBy || '-'}</span></td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-1 bg-amber-50 text-amber-600 text-[10px] font-black rounded-lg border border-amber-100">
                              {record.retentionDays || 30} ngày
                            </span>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-6 py-4">
                            <span className="text-xs font-bold text-slate-600">{record.fileSize}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-xs font-bold text-slate-600">{record.createdAt.split('T')[0]}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-xs font-black text-slate-900">{record.uploader}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-black rounded-lg">
                              {record.version}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col gap-1">
                              <span className={`px-3 py-1 rounded-lg border text-[10px] font-black uppercase tracking-widest text-center ${getStatusStyles(record.status)}`}>
                                {record.status}
                              </span>
                              <div className={cn(
                                "px-3 py-1.5 rounded-lg border text-[10px] font-black uppercase tracking-widest text-center flex items-center justify-center gap-2",
                                record.ocrResult === 'Chờ xử lý' ? 'bg-blue-50 text-blue-600 border-blue-100' : 
                                record.ocrResult === 'Thành công' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                record.ocrResult === 'Lỗi lập chỉ mục' ? 'bg-red-50 text-red-600 border-red-100' :
                                'bg-slate-50 text-slate-400 border-slate-100'
                              )}>
                                {record.ocrResult === 'Chờ xử lý' ? (
                                  <Loader2 size={12} className="animate-spin" />
                                ) : record.ocrResult === 'Thành công' ? (
                                  <CheckCircle2 size={12} />
                                ) : (
                                  <AlertCircle size={12} />
                                )}
                                {record.ocrResult === 'Chờ xử lý' ? 'Đang xử lý (OCR)...' : 
                                 record.ocrResult === 'Thành công' ? 'Sẵn sàng tìm kiếm' : 
                                 record.ocrResult === 'Lỗi lập chỉ mục' ? 'Lỗi lập chỉ mục' : record.ocrResult}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className={cn(
                              "px-3 py-1.5 rounded-lg border text-[10px] font-black uppercase tracking-widest text-center flex items-center justify-center gap-2",
                              getAIStatusStyles(record.aiStatus)
                            )}>
                              {record.aiStatus === 'Đang xử lý' && <Loader2 size={12} className="animate-spin" />}
                              {record.aiStatus || 'Chờ nạp AI'}
                            </div>
                          </td>
                        </>
                      )}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                          {isRecycleBinView ? (
                            <>
                              <button 
                                title="Khôi phục"
                                onClick={(e) => { e.stopPropagation(); handleRestore(record); }}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                              >
                                <History size={16} />
                              </button>
                              <button 
                                title="Xóa vĩnh viễn"
                                onClick={(e) => { e.stopPropagation(); handlePermanentDelete(record); }}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                              >
                                <Trash2 size={16} />
                              </button>
                            </>
                          ) : (
                            <>
                              <button 
                                title="Đối chiếu & Xác thực"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setExtractingRecord(record);
                                  setActiveTab('extraction');
                                }}
                                className="p-2 text-blue-600 hover:bg-white hover:shadow-sm rounded-lg transition-all"
                              >
                                <FileSearch size={16} />
                              </button>
                              <button 
                                title="Nạp vào AI Knowledge"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleLoadToAI(record);
                                }}
                                disabled={record.aiStatus === 'Đang xử lý'}
                                className={cn(
                                  "p-2 rounded-lg transition-all",
                                  record.aiStatus === 'Đang xử lý' 
                                    ? "text-slate-300 cursor-not-allowed" 
                                    : "text-purple-600 hover:bg-white hover:shadow-sm"
                                )}
                              >
                                <BrainCircuit size={16} />
                              </button>
                              <button 
                                title="Xem chi tiết"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handlePreview(record);
                                }}
                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-white hover:shadow-sm rounded-lg transition-all"
                              >
                                <Eye size={16} />
                              </button>
                              <button 
                                title="Tải phiên bản mới"
                                onClick={() => {
                                  setSelectedRecord(record);
                                  setIsUploadingNewVersion(true);
                                  setShowUploadModal(true);
                                }}
                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-white hover:shadow-sm rounded-lg transition-all"
                              >
                                <Upload size={16} />
                              </button>
                              <button 
                                title="Lịch sử phiên bản"
                                onClick={() => {
                                  setSelectedRecord(record);
                                  setShowVersionHistoryModal(true);
                                }}
                                className="p-2 text-slate-400 hover:text-amber-600 hover:bg-white hover:shadow-sm rounded-lg transition-all"
                              >
                                <History size={16} />
                              </button>
                              <button 
                                title={record.isLocked ? "Mở khóa tệp tin" : "Khóa tệp tin"}
                                onClick={() => toggleLockFile(record)}
                                className={`p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all ${record.isLocked ? 'text-amber-600' : 'text-slate-400 hover:text-slate-600'}`}
                              >
                                {record.isLocked ? <Unlock size={16} /> : <Lock size={16} />}
                              </button>
                              <button 
                                title="Xóa"
                                onClick={(e) => { e.stopPropagation(); handleSoftDeleteRecord(record); }}
                                className="p-2 text-slate-400 hover:text-red-600 hover:bg-white hover:shadow-sm rounded-lg transition-all"
                              >
                                <Trash2 size={16} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination */}
          <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500">
              Hiển thị {Math.min(filteredRecords.length, (currentPage - 1) * itemsPerPage + 1)} - {Math.min(filteredRecords.length, currentPage * itemsPerPage)} trong tổng số {filteredRecords.length} hồ sơ
            </p>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-2 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
              >
                <ChevronLeft size={18} />
              </button>
              {[...Array(Math.ceil(filteredRecords.length / itemsPerPage))].map((_, i) => (
                <button 
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-10 h-10 rounded-xl text-xs font-black transition-all ${currentPage === i + 1 ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  {i + 1}
                </button>
              ))}
              <button 
                onClick={() => setCurrentPage(prev => Math.min(Math.ceil(filteredRecords.length / itemsPerPage), prev + 1))}
                disabled={currentPage === Math.ceil(filteredRecords.length / itemsPerPage)}
                className="p-2 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    )}
    </AnimatePresence>
  </div>
</div>
);
};
