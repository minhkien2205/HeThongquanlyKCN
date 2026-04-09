import React, { useState } from 'react';
import { 
  InvestmentProject, 
  ProjectStatus, 
  ProjectDisbursement, 
  ProjectLaborReport, 
  ProjectFieldPhoto,
  Enterprise,
  IndustrialZone
} from '../types';
import { 
  ArrowLeft, 
  Calendar, 
  FileText, 
  TrendingUp, 
  Users, 
  Camera, 
  ShieldCheck, 
  Download, 
  Edit3, 
  RefreshCw, 
  AlertTriangle,
  MapPin,
  Building2,
  DollarSign,
  CheckCircle2,
  Clock,
  Activity,
  ExternalLink,
  ChevronRight,
  Plus,
  History
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ProjectForm } from './ProjectForm';
import { DisbursementReportForm } from './DisbursementReportForm';
import { LaborReportForm } from './LaborReportForm';
import { toast } from 'sonner';
import { MOCK_PROJECTS, MOCK_ENTERPRISES, MOCK_ZONES } from '../data/mockData';
import { useAuth } from '../AuthContext';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie,
  Legend
} from 'recharts';

interface ProjectDashboardProps {
  project: InvestmentProject;
  onBack: () => void;
  initialFormMode?: 'license' | 'adjust';
  onViewEnterprise?: (enterprise: Enterprise) => void;
  onViewZone?: (zone: IndustrialZone) => void;
}

export const ProjectDashboard: React.FC<ProjectDashboardProps> = ({ 
  project, 
  onBack, 
  initialFormMode,
  onViewEnterprise,
  onViewZone
}) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'disbursement' | 'field' | 'legal'>('overview');
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showForm, setShowForm] = useState<{ mode: 'license' | 'adjust' } | null>(
    initialFormMode ? { mode: initialFormMode } : null
  );
  const [showDisbursementForm, setShowDisbursementForm] = useState(false);
  const [showLaborForm, setShowLaborForm] = useState(false);
  const [currentProject, setCurrentProject] = useState(project);

  const pipelineSteps: { status: ProjectStatus; label: string }[] = [
    { status: 'contact', label: 'Tiếp xúc' },
    { status: 'survey', label: 'Khảo sát' },
    { status: 'proposal', label: 'Đề xuất' },
    { status: 'irc_granted', label: 'Cấp IRC' },
    { status: 'construction', label: 'Cấp phép XD' },
    { status: 'operation', label: 'Hoạt động' },
  ];

  const currentStepIndex = pipelineSteps.findIndex(s => s.status === currentProject.status);

  const getStatusColor = (status: ProjectStatus) => {
    switch (status) {
      case 'contact': return 'bg-slate-400';
      case 'survey': return 'bg-sky-400';
      case 'proposal': return 'bg-amber-400';
      case 'irc_granted': return 'bg-blue-600';
      case 'construction': return 'bg-orange-500';
      case 'operation': return 'bg-emerald-500';
      default: return 'bg-slate-400';
    }
  };

  const disbursementData = [
    {
      name: 'Vốn đầu tư',
      disbursed: currentProject.implementedCapitalUSD || 0,
      remaining: Math.max(0, (currentProject.totalInvestmentUSD || 0) - (currentProject.implementedCapitalUSD || 0)),
    }
  ];

  const laborData = [
    { name: 'Lao động VN', value: currentProject.laborVN_Actual || 0, color: '#3b82f6' },
    { name: 'Lao động Nước ngoài', value: currentProject.laborForeign_Actual || 0, color: '#f59e0b' },
  ];

  const disbursementPercentage = currentProject.totalInvestmentUSD > 0 
    ? ((currentProject.implementedCapitalUSD || 0) / currentProject.totalInvestmentUSD) * 100 
    : 0;

  return (
    <div className="h-full flex flex-col bg-slate-50">
      {/* Header Section */}
      <div className="bg-white border-b border-slate-200 px-8 py-6 sticky top-0 z-10">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <button 
              onClick={onBack}
              className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500"
            >
              <ArrowLeft size={24} />
            </button>
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h1 className="text-[28px] font-black text-slate-900 tracking-tight font-verdana not-italic">
                  {currentProject.name}
                </h1>
                <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full border border-blue-100">
                  {currentProject.code}
                </span>
              </div>
              <div className="flex items-center gap-4 text-sm text-slate-500 font-medium">
                <button 
                  onClick={() => {
                    const ent = MOCK_ENTERPRISES.find(e => e.id === currentProject.enterpriseId);
                    if (ent) onViewEnterprise?.(ent);
                  }}
                  className="flex items-center gap-1.5 hover:text-blue-600 transition-colors"
                >
                  <Building2 size={16} />
                  {currentProject.enterpriseName}
                </button>
                <button 
                  onClick={() => {
                    const zone = MOCK_ZONES.find(z => z.id === currentProject.industrialZoneId);
                    if (zone) onViewZone?.(zone);
                  }}
                  className="flex items-center gap-1.5 hover:text-blue-600 transition-colors"
                >
                  <MapPin size={16} />
                  {currentProject.industrialZoneName} • {currentProject.landPlotCode}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user?.role === 'admin' && (
              <button 
                onClick={() => {
                  toast.info('Đang chuyển đến tab Bảo mật & Audit...');
                }}
                className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-600 rounded-lg font-bold text-sm hover:bg-slate-50 transition-all"
              >
                <History size={18} />
                Lịch sử Audit
              </button>
            )}
            <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-600 rounded-lg font-bold text-sm hover:bg-slate-50 transition-all">
              <Download size={18} />
              Xuất PDF
            </button>
            <button 
              onClick={() => setShowStatusModal(true)}
              className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-600 rounded-lg font-bold text-sm hover:bg-slate-50 transition-all"
            >
              <RefreshCw size={18} />
              Cập nhật tiến độ
            </button>
            <button 
              onClick={() => setShowForm({ mode: 'adjust' })}
              className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-600 rounded-lg font-bold text-sm hover:bg-slate-50 transition-all"
            >
              <Edit3 size={18} />
              Điều chỉnh dự án
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-lg font-bold text-sm hover:bg-red-100 transition-all">
              <AlertTriangle size={18} />
              Thu hồi IRC
            </button>
          </div>
        </div>

        {showStatusModal && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white p-8 rounded-3xl shadow-2xl max-w-md w-full space-y-6"
            >
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Cập nhật tiến độ Dự án</h3>
              <div className="space-y-3">
                {pipelineSteps.map((step) => (
                  <button
                    key={step.status}
                    onClick={() => {
                      const targetIndex = pipelineSteps.findIndex(s => s.status === step.status);
                      const currentIndex = pipelineSteps.findIndex(s => s.status === currentProject.status);

                      // US 06.06: Prevent regression from advanced stages
                      if ((currentProject.status === 'construction' || currentProject.status === 'operation') && targetIndex < currentIndex) {
                        toast.error("Thao tác không hợp lệ!");
                        return;
                      }

                      if (step.status === 'irc_granted' && currentProject.status !== 'irc_granted') {
                        setShowStatusModal(false);
                        setShowForm({ mode: 'license' });
                      } else {
                        // Update status directly
                        const updated = { ...currentProject, status: step.status };
                        setCurrentProject(updated);
                        // Update in mock data
                        const idx = MOCK_PROJECTS.findIndex(p => p.id === currentProject.id);
                        if (idx !== -1) MOCK_PROJECTS[idx] = updated;
                        setShowStatusModal(false);
                        toast.success(`Đã cập nhật trạng thái sang: ${step.label}`);
                      }
                    }}
                    className={`w-full p-4 rounded-2xl border-2 transition-all flex items-center justify-between group ${
                      currentProject.status === step.status 
                        ? 'border-blue-600 bg-blue-50' 
                        : 'border-slate-100 hover:border-blue-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`font-bold ${currentProject.status === step.status ? 'text-blue-700' : 'text-slate-600'}`}>
                      {step.label}
                    </span>
                    <ChevronRight size={18} className={currentProject.status === step.status ? 'text-blue-600' : 'text-slate-300 group-hover:text-blue-400'} />
                  </button>
                ))}
              </div>
              <button 
                onClick={() => setShowStatusModal(false)}
                className="w-full py-3 text-slate-400 font-bold hover:text-slate-600 transition-all"
              >
                Đóng
              </button>
            </motion.div>
          </div>
        )}

        {showForm && (
          <ProjectForm 
            project={currentProject}
            mode={showForm.mode}
            onSave={(updatedProject) => {
              if (showForm.mode === 'adjust') {
                // Archive old version
                const oldIdx = MOCK_PROJECTS.findIndex(p => p.id === currentProject.id);
                if (oldIdx !== -1) {
                  MOCK_PROJECTS[oldIdx] = { ...currentProject, isArchived: true, status: 'operation' }; // Simplified archive
                }
                // Add new version
                MOCK_PROJECTS.unshift(updatedProject);
                setCurrentProject(updatedProject);
              } else {
                // Regular update
                const idx = MOCK_PROJECTS.findIndex(p => p.id === currentProject.id);
                if (idx !== -1) MOCK_PROJECTS[idx] = updatedProject;
                setCurrentProject(updatedProject);
              }
              setShowForm(null);
              toast.success(showForm.mode === 'adjust' ? 'Đã lưu phiên bản điều chỉnh dự án mới.' : 'Đã cập nhật thông tin cấp phép IRC.');
            }}
            onCancel={() => setShowForm(null)}
          />
        )}

        {showDisbursementForm && (
          <DisbursementReportForm
            project={currentProject}
            onSave={(newReport) => {
              const updated = {
                ...currentProject,
                implementedCapitalUSD: (currentProject.implementedCapitalUSD || 0) + newReport.amountUSD,
                implementedCapitalVND: (currentProject.implementedCapitalVND || 0) + newReport.amountVND,
                disbursementHistory: [newReport, ...(currentProject.disbursementHistory || [])]
              };
              setCurrentProject(updated);
              const idx = MOCK_PROJECTS.findIndex(p => p.id === currentProject.id);
              if (idx !== -1) MOCK_PROJECTS[idx] = updated;
              setShowDisbursementForm(false);
              toast.success('Đã nộp báo cáo giải ngân và đồng bộ Dashboard.');
            }}
            onCancel={() => setShowDisbursementForm(false)}
          />
        )}

        {showLaborForm && (
          <LaborReportForm
            project={currentProject}
            onSave={(newReport) => {
              const updated = {
                ...currentProject,
                laborVN_Actual: newReport.laborVN,
                laborForeign_Actual: newReport.laborForeign,
                laborReports: [newReport, ...(currentProject.laborReports || [])]
              };
              setCurrentProject(updated);
              const idx = MOCK_PROJECTS.findIndex(p => p.id === currentProject.id);
              if (idx !== -1) MOCK_PROJECTS[idx] = updated;
              setShowLaborForm(false);
              toast.success('Đã nộp báo cáo lao động và đồng bộ Dashboard.');
            }}
            onCancel={() => setShowLaborForm(false)}
          />
        )}

        {/* Pipeline Tracker */}
        <div className="relative pt-4 pb-2">
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-100 -translate-y-1/2 rounded-full" />
          <div className="flex justify-between relative z-10">
            {pipelineSteps.map((step, idx) => {
              const isCompleted = idx < currentStepIndex;
              const isCurrent = idx === currentStepIndex;
              
              return (
                <div key={step.status} className="flex flex-col items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-4 transition-all duration-500 ${
                    isCompleted ? 'bg-blue-600 border-white shadow-lg shadow-blue-200' : 
                    isCurrent ? `${getStatusColor(step.status)} border-white shadow-lg` : 
                    'bg-white border-slate-100 text-slate-300'
                  }`}>
                    {isCompleted ? (
                      <CheckCircle2 size={20} className="text-white" />
                    ) : (
                      <span className={`text-xs font-bold ${isCurrent ? 'text-white' : 'text-slate-400'}`}>
                        {idx + 1}
                      </span>
                    )}
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${
                    isCurrent ? 'text-slate-900' : 'text-slate-400'
                  }`}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
          {/* Progress Line Overlay */}
          <div 
            className="absolute top-1/2 left-0 h-1 bg-blue-600 -translate-y-1/2 rounded-full transition-all duration-700"
            style={{ width: `${(currentStepIndex / (pipelineSteps.length - 1)) * 100}%` }}
          />
        </div>
      </div>

      {/* Tabs Section */}
      <div className="px-8 bg-white border-b border-slate-200 flex items-center gap-8">
        {[
          { id: 'overview', label: 'Tổng quan Dự án', icon: FileText },
          { id: 'disbursement', label: 'Tiến độ Giải ngân & Hoạt động', icon: TrendingUp },
          { id: 'field', label: 'Tiến độ Thực địa', icon: Camera },
          { id: 'legal', label: 'Hồ sơ Pháp lý & Tuân thủ', icon: ShieldCheck },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`pb-4 pt-6 text-sm font-bold uppercase tracking-widest transition-all relative flex items-center gap-2 ${
              activeTab === tab.id ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <tab.icon size={18} />
            {tab.label}
            {activeTab === tab.id && (
              <motion.div 
                layoutId="active-tab-underline"
                className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-t-full"
              />
            )}
          </button>
        ))}
      </div>

      {/* Content Section */}
      <div className="flex-1 overflow-y-auto p-8">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-12 gap-8"
            >
              {/* Legal Info Widget */}
              <div className="col-span-12 lg:col-span-4 space-y-8">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <ShieldCheck size={18} className="text-blue-600" />
                      Thông tin Pháp lý (IRC)
                    </h3>
                    <button className="text-blue-600 hover:text-blue-700 text-xs font-bold flex items-center gap-1">
                      <RefreshCw size={14} />
                      Scan OCR
                    </button>
                  </div>
                  <div className="p-6 space-y-4">
                    {[
                      { label: 'Số IRC', value: currentProject.ircNumber || 'Chưa cập nhật' },
                      { label: 'Ngày cấp phép', value: currentProject.ircIssueDate || 'Chưa cập nhật' },
                      { label: 'Lần điều chỉnh', value: currentProject.ircRevision ? `Lần ${currentProject.ircRevision}` : 'Chưa điều chỉnh' },
                      { label: 'Cơ quan cấp', value: currentProject.issuingAuthority || 'Chưa cập nhật' },
                      { label: 'Doanh nghiệp', value: currentProject.enterpriseName || 'Chưa cập nhật' },
                      { label: 'Mục tiêu', value: currentProject.objective || 'Chưa cập nhật' },
                      { label: 'Công suất', value: currentProject.capacity || 'Chưa cập nhật' },
                      { label: 'Diện tích đất', value: `${currentProject.landAreaHa} ha` },
                    ].map((item, idx) => (
                      <div key={idx} className="flex flex-col gap-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.label}</span>
                        <span className="text-sm font-bold text-slate-700">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Compliance Status */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <AlertTriangle size={18} className="text-amber-500" />
                    Cảnh báo & Tuân thủ
                  </h3>
                  <div className="space-y-3">
                    <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white">
                        <CheckCircle2 size={16} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-emerald-800">Báo cáo Môi trường</p>
                        <p className="text-[10px] text-emerald-600">Đã nộp đúng hạn (15/01/2026)</p>
                      </div>
                    </div>
                    <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-white">
                        <Clock size={16} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-amber-800">Báo cáo Lao động</p>
                        <p className="text-[10px] text-amber-600">Sắp đến hạn (Còn 5 ngày)</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Financial & Labor Widgets */}
              <div className="col-span-12 lg:col-span-8 space-y-8">
                {/* Capital & Disbursement Widget */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
                  <div className="flex items-center justify-between mb-8">
                    <div className="space-y-1">
                      <h3 className="font-bold text-slate-800 flex items-center gap-2">
                        <DollarSign size={18} className="text-emerald-600" />
                        Động cơ Vốn & Giải ngân
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">Theo dõi tỷ lệ thực hiện vốn đầu tư đăng ký</p>
                    </div>
                    <button 
                      onClick={() => setActiveTab('disbursement')}
                      className="text-blue-600 hover:text-blue-700 text-xs font-bold flex items-center gap-1"
                    >
                      Chi tiết lịch sử
                      <ChevronRight size={14} />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-8 mb-8">
                    <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Tổng vốn đăng ký</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-black text-slate-900">${(currentProject.totalInvestmentUSD || 0).toLocaleString()}M</span>
                        <span className="text-xs font-bold text-slate-400">({(currentProject.totalInvestmentVND || 0).toLocaleString()} Tỷ VNĐ)</span>
                      </div>
                    </div>
                    <div className="p-6 bg-blue-50 rounded-2xl border border-blue-100">
                      <p className="text-[10px] font-bold text-blue-400 uppercase tracking-wider mb-1">Vốn đã thực hiện</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-black text-blue-700">${(currentProject.implementedCapitalUSD || 0).toLocaleString()}M</span>
                        <span className="text-xs font-bold text-blue-400">({(currentProject.implementedCapitalVND || 0).toLocaleString()} Tỷ VNĐ)</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm font-bold">
                      <span className="text-slate-600">Tỷ lệ giải ngân</span>
                      <span className="text-blue-600">{(disbursementPercentage || 0).toFixed(1)}%</span>
                    </div>
                    <div className="h-12 w-full bg-slate-100 rounded-xl overflow-hidden flex cursor-pointer group" onClick={() => setActiveTab('disbursement')}>
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${disbursementPercentage}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-full bg-blue-600 flex items-center justify-center text-[10px] font-black text-white uppercase tracking-tighter group-hover:bg-blue-700 transition-colors"
                      >
                        Đã giải ngân
                      </motion.div>
                      <div className="h-full flex-1 flex items-center justify-center text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                        Chưa thực hiện
                      </div>
                    </div>
                  </div>
                </div>

                {/* Labor Metrics Widget */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
                  <div className="flex items-center justify-between mb-8">
                    <div className="space-y-1">
                      <h3 className="font-bold text-slate-800 flex items-center gap-2">
                        <Users size={18} className="text-blue-600" />
                        Chỉ tiêu Lao động
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">So sánh thực tế sử dụng với cam kết IRC</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="h-[200px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={laborData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {laborData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend verticalAlign="bottom" height={36}/>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="flex flex-col justify-center space-y-6">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-500 font-medium">Tổng lao động thực tế</span>
                          <span className="font-black text-slate-900">{(currentProject.laborVN_Actual || 0) + (currentProject.laborForeign_Actual || 0)}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-500 font-medium">Tổng nhu cầu đăng ký</span>
                          <span className="font-black text-slate-400">{(currentProject.laborVN_Registered || 0) + (currentProject.laborForeign_Registered || 0)}</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-blue-600 rounded-full" 
                            style={{ width: `${(((currentProject.laborVN_Actual || 0) + (currentProject.laborForeign_Actual || 0)) / ((currentProject.laborVN_Registered || 0) + (currentProject.laborForeign_Registered || 0) || 1)) * 100}%` }}
                          />
                        </div>
                        <p className="text-[10px] font-bold text-blue-600 text-right">
                          Đạt {((((currentProject.laborVN_Actual || 0) + (currentProject.laborForeign_Actual || 0)) / ((currentProject.laborVN_Registered || 0) + (currentProject.laborForeign_Registered || 0) || 1)) * 100 || 0).toFixed(1)}% so với cam kết
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                          <p className="text-[10px] font-bold text-blue-400 uppercase mb-1">Lao động VN</p>
                          <p className="text-xl font-black text-blue-700">{currentProject.laborVN_Actual || 0}</p>
                        </div>
                        <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
                          <p className="text-[10px] font-bold text-amber-400 uppercase mb-1">Nước ngoài</p>
                          <p className="text-xl font-black text-amber-700">{currentProject.laborForeign_Actual || 0}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'disbursement' && (
            <motion.div
              key="disbursement"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-12"
            >
              {/* Disbursement History */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-8 py-6 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="font-bold text-slate-800">Lịch sử nộp báo cáo giải ngân vốn</h3>
                  <button 
                    onClick={() => setShowDisbursementForm(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-bold text-sm hover:bg-blue-700 transition-all"
                  >
                    <Plus size={18} />
                    + Nộp báo cáo mới
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-8 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ngày báo cáo</th>
                        <th className="px-8 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kỳ báo cáo</th>
                        <th className="px-8 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Số tiền (USD)</th>
                        <th className="px-8 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Số tiền (VND)</th>
                        <th className="px-8 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nội dung / Ghi chú</th>
                        <th className="px-8 py-4 text-right text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tài liệu đính kèm</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(!currentProject.disbursementHistory || currentProject.disbursementHistory.length === 0) ? (
                        <tr>
                          <td colSpan={6} className="px-8 py-12 text-center text-slate-400 italic text-sm">
                            Chưa có dữ liệu giải ngân nào được ghi nhận
                          </td>
                        </tr>
                      ) : (
                        currentProject.disbursementHistory.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-8 py-4 text-sm font-bold text-slate-700">{item.date}</td>
                            <td className="px-8 py-4 text-sm font-medium text-slate-500">{item.period}</td>
                            <td className="px-8 py-4 text-sm font-black text-blue-600">${(item.amountUSD || 0).toLocaleString()}M</td>
                            <td className="px-8 py-4 text-sm font-bold text-slate-600">{(item.amountVND || 0).toLocaleString()} Tỷ</td>
                            <td className="px-8 py-4 text-sm text-slate-500">{item.note}</td>
                            <td className="px-8 py-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                {item.isSigned && (
                                  <span title="Đã ký số">
                                    <ShieldCheck size={16} className="text-emerald-500" />
                                  </span>
                                )}
                                <button 
                                  onClick={() => {
                                    toast.error("Không thể tải tệp tin lúc này. Vui lòng thử lại sau hoặc báo cáo quản trị viên.");
                                  }}
                                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                >
                                  <Download size={18} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Labor History */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-8 py-6 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="font-bold text-slate-800">Lịch sử báo cáo sử dụng lao động</h3>
                  <button 
                    onClick={() => setShowLaborForm(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-bold text-sm hover:bg-blue-700 transition-all"
                  >
                    <Plus size={18} />
                    + Nộp báo cáo lao động
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-8 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kỳ báo cáo</th>
                        <th className="px-8 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tổng lao động</th>
                        <th className="px-8 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">LĐ Việt Nam</th>
                        <th className="px-8 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">LĐ Nước ngoài</th>
                        <th className="px-8 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ghi chú</th>
                        <th className="px-8 py-4 text-right text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tài liệu đính kèm</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(!currentProject.laborReports || currentProject.laborReports.length === 0) ? (
                        <tr>
                          <td colSpan={6} className="px-8 py-12 text-center text-slate-400 italic text-sm">
                            Chưa có dữ liệu báo cáo lao động nào được ghi nhận
                          </td>
                        </tr>
                      ) : (
                        currentProject.laborReports.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-8 py-4 text-sm font-bold text-slate-700">{item.period}</td>
                            <td className="px-8 py-4 text-sm font-black text-blue-600">{item.totalLabor}</td>
                            <td className="px-8 py-4 text-sm font-bold text-slate-600">{item.laborVN}</td>
                            <td className="px-8 py-4 text-sm font-bold text-slate-600">{item.laborForeign}</td>
                            <td className="px-8 py-4 text-sm text-slate-500">{item.note}</td>
                            <td className="px-8 py-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                {item.isSigned && (
                                  <span title="Đã ký số">
                                    <ShieldCheck size={16} className="text-emerald-500" />
                                  </span>
                                )}
                                <button 
                                  onClick={() => {
                                    toast.error("Không thể tải tệp tin lúc này. Vui lòng thử lại sau hoặc báo cáo quản trị viên.");
                                  }}
                                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                >
                                  <Download size={18} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'field' && (
            <motion.div
              key="field"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(currentProject.fieldPhotos || []).map((photo) => (
                  <div key={photo.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden group">
                    <div className="relative aspect-video overflow-hidden">
                      <img 
                        src={photo.url} 
                        alt={photo.caption} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-4 left-4">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-widest ${
                          photo.source === 'uav' ? 'bg-purple-600 text-white' : 'bg-blue-600 text-white'
                        }`}>
                          {photo.source === 'uav' ? 'Flycam / UAV' : 'Mobile App'}
                        </span>
                      </div>
                    </div>
                    <div className="p-4 space-y-2">
                      <p className="text-sm font-bold text-slate-800">{photo.caption}</p>
                      <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
                        <div className="flex items-center gap-1">
                          <Calendar size={12} />
                          {photo.date}
                        </div>
                        {photo.coordinates && (
                          <div className="flex items-center gap-1">
                            <MapPin size={12} />
                            {photo.coordinates.lat}, {photo.coordinates.lng}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                <button className="aspect-video rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-3 text-slate-400 hover:border-blue-400 hover:text-blue-400 transition-all bg-white">
                  <Plus size={32} />
                  <span className="text-sm font-bold">Thêm hình ảnh thực địa</span>
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'legal' && (
            <motion.div
              key="legal"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {(currentProject.legalDocuments || []).map((doc) => (
                  <div key={doc.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between group hover:border-blue-200 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                        <FileText size={24} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">{doc.title}</h4>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{doc.type}</span>
                          <span className="text-[10px] text-slate-300">•</span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ngày cấp: {doc.issueDate}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                        doc.status === 'valid' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                      }`}>
                        {doc.status === 'valid' ? 'Còn hiệu lực' : 'Hết hiệu lực'}
                      </span>
                      <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                        <ExternalLink size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
