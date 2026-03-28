import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Move, 
  X 
} from 'lucide-react';
import { Folder } from '../types';
import { toast } from 'sonner';

interface MoveFolderModalProps {
  folder: Folder;
  onClose: () => void;
  folders: Folder[];
  setFolders: React.Dispatch<React.SetStateAction<Folder[]>>;
  logAudit: (action: string, details: string, folderId?: string) => void;
}

const MoveFolderModal: React.FC<MoveFolderModalProps> = ({ folder, onClose, folders, setFolders, logAudit }) => {
  const [targetId, setTargetId] = useState<string | null>(null);

  const isDescendant = (parent: string, child: string): boolean => {
    const f = folders.find(item => item.id === parent);
    if (!f) return false;
    if (f.childFolderIds.includes(child)) return true;
    return f.childFolderIds.some(id => isDescendant(id, child));
  };

  const handleMove = () => {
    if (!targetId) {
      toast.error('Vui lòng chọn thư mục đích');
      return;
    }
    if (targetId === folder.id) {
      toast.error('Không thể di chuyển thư mục vào chính nó');
      return;
    }
    if (isDescendant(folder.id, targetId)) {
      toast.error('Không thể di chuyển thư mục vào chính thư mục con của nó');
      return;
    }

    setFolders(prev => {
      const sourceFolder = prev.find(f => f.id === folder.id);
      const targetFolder = prev.find(f => f.id === targetId);
      if (!sourceFolder || !targetFolder) return prev;

      return prev.map(f => {
        if (f.id === sourceFolder.parentId) {
          return { ...f, childFolderIds: f.childFolderIds.filter(id => id !== folder.id) };
        }
        if (f.id === targetId) {
          return { ...f, childFolderIds: [...f.childFolderIds, folder.id] };
        }
        if (f.id === folder.id) {
          const newPath = `${targetFolder.path}/${sourceFolder.name}`;
          return { ...f, parentId: targetId, path: newPath };
        }
        return f;
      });
    });

    logAudit('MOVE_FOLDER', `Moved folder "${folder.name}" to folder ID ${targetId}`, folder.id);
    toast.success('Đã di chuyển thư mục');
    onClose();
  };

  const renderFolderOptions = (f: Folder, depth: number): React.ReactNode => {
    const children = folders.filter(item => f.childFolderIds.includes(item.id));
    const isDisabled = f.id === folder.id || isDescendant(folder.id, f.id);

    return (
      <React.Fragment key={f.id}>
        <option value={f.id} disabled={isDisabled}>
          {'\u00A0'.repeat(depth * 4)}{f.name} {isDisabled ? '(Không khả dụng)' : ''}
        </option>
        {children.map(child => renderFolderOptions(child, depth + 1))}
      </React.Fragment>
    );
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-[2.5rem] w-full max-w-md overflow-hidden shadow-2xl"
      >
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600">
              <Move size={24} />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">Di chuyển thư mục</h2>
              <p className="text-sm text-slate-500 font-bold">Chọn thư mục đích cho "{folder.name}"</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-xl transition-all">
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        <div className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Thư mục đích</label>
            <select 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20"
              value={targetId || ''}
              onChange={(e) => setTargetId(e.target.value)}
            >
              <option value="">-- Chọn thư mục --</option>
              {folders.filter(f => !f.parentId).map(root => renderFolderOptions(root, 0))}
            </select>
          </div>
        </div>

        <div className="p-8 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold text-sm hover:bg-slate-100 transition-all">Hủy</button>
          <button onClick={handleMove} className="px-8 py-3 bg-blue-600 text-white rounded-2xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20">Di chuyển ngay</button>
        </div>
      </motion.div>
    </div>
  );
};

export default MoveFolderModal;
