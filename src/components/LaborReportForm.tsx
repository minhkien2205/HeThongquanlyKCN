import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Users, Calendar, FileText, Calculator, ShieldCheck, Download, CheckCircle2, AlertCircle, UserPlus, UserMinus } from 'lucide-react';
import { InvestmentProject, ProjectLaborReport } from '../types';
import { DigitalSignatureModal } from './DigitalSignatureModal';
import { toast } from 'sonner';

interface LaborReportFormProps {
  project: InvestmentProject;
  onSave: (report: ProjectLaborReport) => void;
  onCancel: () => void;
}

export const LaborReportForm: React.FC<LaborReportFormProps> = ({
  project,
  onSave,
  onCancel
}) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    period: '6 tháng đầu năm 2024',
    totalLabor: 0,
    laborVN: 0,
    laborForeign: 0,
    laborFemale: 0,
    note: ''
  });

  const [isSigned, setIsSigned] = useState(false);
  const [showSignModal, setShowSignModal] = useState(false);
  const [isExported, setIsExported] = useState(false);

  const isLaborMismatch = formData.laborVN + formData.laborForeign !== formData.totalLabor;

  const handleExport = () => {
    setIsExported(true);
    toast.success('Đã kết xuất bản thảo báo cáo PDF.');
  };

  const handleSignSuccess = () => {
    setIsSigned(true);
    toast.success('Ký số báo cáo thành công.');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSigned) {
      toast.error('Vui lòng ký số báo cáo trước khi nộp chính thức.');
      return;
    }

    if (isLaborMismatch) {
      toast.error(`Số liệu không khớp. Tổng số lao động (${formData.totalLabor}) phải bằng LĐ Việt Nam (${formData.laborVN}) cộng LĐ Nước ngoài (${formData.laborForeign}). Vui lòng kiểm tra lại.`);
      return;
    }

    const newReport: ProjectLaborReport = {
      id: `LABOR-${Date.now()}`,
      date: formData.date,
      period: formData.period,
      totalLabor: formData.totalLabor,
      laborVN: formData.laborVN,
      laborForeign: formData.laborForeign,
      laborFemale: formData.laborFemale,
      note: formData.note,
      status: 'submitted',
      isSigned: true,
      signedAt: new Date().toISOString(),
      signedBy: 'Nguyễn Văn A (Giám đốc)'
    };

    onSave(newReport);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <Users className="text-blue-600" size={20} />
            <h3 className="font-bold text-slate-900 uppercase tracking-tight text-sm">Nộp báo cáo sử dụng lao động</h3>
          </div>
          <button onClick={onCancel} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X size={18} className="text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-lg border border-blue-200 flex items-center justify-center text-blue-600 font-bold">
              LAB
            </div>
            <div>
              <p className="text-xs text-blue-700 font-medium">Dự án đang báo cáo:</p>
              <p className="text-sm font-bold text-blue-900">{project.name} ({project.code})</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Ngày báo cáo</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Kỳ báo cáo</label>
              <select
                required
                value={formData.period}
                onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="6 tháng đầu năm 2024">6 tháng đầu năm 2024</option>
                <option value="9 tháng đầu năm 2024">9 tháng đầu năm 2024</option>
                <option value="Cả năm 2024">Cả năm 2024</option>
                <option value="6 tháng đầu năm 2025">6 tháng đầu năm 2025</option>
              </select>
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest block">Chỉ tiêu lao động hiện tại</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Tổng số lao động</label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.totalLabor || ''}
                    onChange={(e) => setFormData({ ...formData, totalLabor: Number(e.target.value) })}
                    className={`w-full pl-10 pr-4 py-3 bg-slate-50 border rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none ${
                      isLaborMismatch ? 'border-red-500 ring-1 ring-red-500/20' : 'border-slate-200'
                    }`}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Lao động Nữ</label>
                <div className="relative">
                  <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 text-pink-400" size={16} />
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.laborFemale || ''}
                    onChange={(e) => setFormData({ ...formData, laborFemale: Number(e.target.value) })}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Lao động Việt Nam</label>
                <div className="relative">
                  <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500" size={16} />
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.laborVN || ''}
                    onChange={(e) => setFormData({ ...formData, laborVN: Number(e.target.value) })}
                    className={`w-full pl-10 pr-4 py-3 bg-slate-50 border rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none ${
                      isLaborMismatch ? 'border-red-500 ring-1 ring-red-500/20' : 'border-slate-200'
                    }`}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Lao động Nước ngoài</label>
                <div className="relative">
                  <UserMinus className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-500" size={16} />
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.laborForeign || ''}
                    onChange={(e) => setFormData({ ...formData, laborForeign: Number(e.target.value) })}
                    className={`w-full pl-10 pr-4 py-3 bg-slate-50 border rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none ${
                      isLaborMismatch ? 'border-red-500 ring-1 ring-red-500/20' : 'border-slate-200'
                    }`}
                  />
                </div>
              </div>
            </div>
            {isLaborMismatch && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-xs font-medium">
                <AlertCircle size={16} />
                Số liệu không khớp: Tổng số lao động ({formData.totalLabor}) phải bằng LĐ Việt Nam ({formData.laborVN}) + LĐ Nước ngoài ({formData.laborForeign}).
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Ghi chú / Thuyết minh</label>
            <textarea
              rows={3}
              value={formData.note}
              onChange={(e) => setFormData({ ...formData, note: e.target.value })}
              placeholder="Ghi chú về biến động lao động, nhu cầu tuyển dụng..."
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
            />
          </div>
        </form>

        <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {!isExported ? (
              <button
                type="button"
                onClick={handleExport}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm"
              >
                <FileText size={16} />
                Kết xuất báo cáo
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSignModal(true)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all shadow-sm ${
                    isSigned 
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {isSigned ? <CheckCircle2 size={16} /> : <ShieldCheck size={16} />}
                  {isSigned ? 'Đã ký số' : 'Ký số điện tử'}
                </button>
                {isSigned && (
                  <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors" title="Tải bản thảo đã ký">
                    <Download size={18} />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 text-sm font-bold text-slate-500 hover:text-slate-700 transition-colors"
            >
              Hủy bỏ
            </button>
            <button
              onClick={handleSubmit}
              disabled={!isSigned || isLaborMismatch}
              className="px-8 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-50 disabled:shadow-none transition-all"
            >
              Nộp báo cáo chính thức
            </button>
          </div>
        </div>

        <DigitalSignatureModal
          isOpen={showSignModal}
          onClose={() => setShowSignModal(false)}
          onSignSuccess={handleSignSuccess}
          documentTitle={`Báo cáo Lao động ${formData.period} - Dự án ${project.code}`}
        />
      </motion.div>
    </div>
  );
};
