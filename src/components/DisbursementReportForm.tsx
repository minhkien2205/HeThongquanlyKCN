import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, DollarSign, Calendar, FileText, Calculator, ShieldCheck, Download, CheckCircle2, AlertCircle } from 'lucide-react';
import { InvestmentProject, ProjectDisbursement } from '../types';
import { DigitalSignatureModal } from './DigitalSignatureModal';
import { toast } from 'sonner';

interface DisbursementReportFormProps {
  project: InvestmentProject;
  onSave: (report: ProjectDisbursement) => void;
  onCancel: () => void;
}

export const DisbursementReportForm: React.FC<DisbursementReportFormProps> = ({
  project,
  onSave,
  onCancel
}) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    period: 'Q1/2024',
    amountUSD: 0,
    amountVND: 0,
    note: ''
  });

  const [isSigned, setIsSigned] = useState(false);
  const [showSignModal, setShowSignModal] = useState(false);
  const [isExported, setIsExported] = useState(false);

  // Calculate cumulative capital
  const previousDisbursements = useMemo(() => {
    return project.disbursementHistory?.reduce((acc, curr) => ({
      usd: acc.usd + curr.amountUSD,
      vnd: acc.vnd + curr.amountVND
    }), { usd: 0, vnd: 0 }) || { usd: 0, vnd: 0 };
  }, [project]);

  const totalCumulativeUSD = previousDisbursements.usd + formData.amountUSD;
  const totalCumulativeVND = previousDisbursements.vnd + formData.amountVND;

  const isOverLimit = totalCumulativeUSD > project.totalInvestmentUSD;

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

    if (isOverLimit) {
      toast.error('Tổng giải ngân lũy kế không được vượt quá vốn đăng ký. Vui lòng làm thủ tục Điều chỉnh dự án (Tăng vốn) trước khi ghi nhận.');
      return;
    }

    const newReport: ProjectDisbursement = {
      id: `DISB-${Date.now()}`,
      date: formData.date,
      period: formData.period,
      amountUSD: formData.amountUSD,
      amountVND: formData.amountVND,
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
            <Calculator className="text-blue-600" size={20} />
            <h3 className="font-bold text-slate-900 uppercase tracking-tight text-sm">Nộp báo cáo giải ngân vốn</h3>
          </div>
          <button onClick={onCancel} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X size={18} className="text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-lg border border-blue-200 flex items-center justify-center text-blue-600 font-bold">
              IRC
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
                <option value="Q1/2024">Quý 1 / 2024</option>
                <option value="Q2/2024">Quý 2 / 2024</option>
                <option value="6 tháng đầu năm 2024">6 tháng đầu năm 2024</option>
                <option value="9 tháng đầu năm 2024">9 tháng đầu năm 2024</option>
                <option value="Cả năm 2024">Cả năm 2024</option>
              </select>
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest block">Số tiền giải ngân kỳ này</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600 font-bold text-sm">$</div>
                <input
                  type="number"
                  required
                  placeholder="Số tiền (USD)"
                  value={formData.amountUSD || ''}
                  onChange={(e) => setFormData({ ...formData, amountUSD: Number(e.target.value) })}
                  className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400 uppercase tracking-widest">USD</div>
              </div>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600 font-bold text-sm">₫</div>
                <input
                  type="number"
                  required
                  placeholder="Số tiền (VNĐ)"
                  value={formData.amountVND || ''}
                  onChange={(e) => setFormData({ ...formData, amountVND: Number(e.target.value) })}
                  className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tỷ VNĐ</div>
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-900 rounded-2xl text-white space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Vốn đăng ký (IRC)</span>
              <span className="font-black text-blue-400">{project.totalInvestmentUSD}M USD</span>
            </div>
            <div className="h-px bg-slate-800" />
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tổng vốn lũy kế (Sau nộp)</span>
              <div className="text-right">
                <p className={`text-lg font-black ${isOverLimit ? 'text-red-400' : 'text-emerald-400'}`}>
                  {totalCumulativeUSD.toLocaleString()}M USD
                </p>
                <p className="text-[10px] text-slate-400 font-medium">
                  Tương đương: {totalCumulativeVND.toLocaleString()} Tỷ VNĐ
                </p>
              </div>
            </div>
            {isOverLimit && (
              <div className="flex items-center gap-2 p-2 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-[10px] font-bold uppercase tracking-wider">
                <AlertCircle size={14} />
                Vượt vốn đăng ký! Vui lòng điều chỉnh dự án.
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Nội dung / Ghi chú giải ngân</label>
            <textarea
              rows={3}
              value={formData.note}
              onChange={(e) => setFormData({ ...formData, note: e.target.value })}
              placeholder="Mô tả giai đoạn giải ngân, mục đích sử dụng vốn..."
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
              disabled={!isSigned || isOverLimit}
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
          documentTitle={`Báo cáo Giải ngân vốn ${formData.period} - Dự án ${project.code}`}
        />
      </motion.div>
    </div>
  );
};
