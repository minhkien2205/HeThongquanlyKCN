import React, { useState, useMemo } from 'react';
import { 
  Briefcase, 
  FileText, 
  MapPin, 
  ExternalLink, 
  ChevronRight, 
  Plus, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  Maximize2,
  Calendar,
  Building2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Enterprise, InvestmentProject, LandPlot, ProjectStatus, IndustrialZone } from '../types';
import { MOCK_PROJECTS, MOCK_LAND_PLOTS } from '../data/mockData';
import { Link } from 'react-router-dom';

interface EnterpriseProjectsLandTabProps {
  enterprise: Enterprise;
  onViewOnMap?: (target: IndustrialZone | LandPlot) => void;
}

const statusConfig: Record<ProjectStatus, { label: string; color: string; bg: string }> = {
  'contact': { label: 'Tiếp cận', color: 'text-blue-600', bg: 'bg-blue-50' },
  'survey': { label: 'Khảo sát', color: 'text-indigo-600', bg: 'bg-indigo-50' },
  'proposal': { label: 'Đề xuất', color: 'text-purple-600', bg: 'bg-purple-50' },
  'irc_granted': { label: 'Đã cấp IRC', color: 'text-cyan-600', bg: 'bg-cyan-50' },
  'construction': { label: 'Đang xây dựng', color: 'text-orange-600', bg: 'bg-orange-50' },
  'operation': { label: 'Đang hoạt động', color: 'text-green-600', bg: 'bg-green-50' },
  'suspended': { label: 'Tạm ngưng', color: 'text-red-600', bg: 'bg-red-50' },
  'terminated': { label: 'Chấm dứt', color: 'text-gray-600', bg: 'bg-gray-50' },
};

const EnterpriseProjectsLandTab: React.FC<EnterpriseProjectsLandTabProps> = ({ enterprise, onViewOnMap }) => {
  const [filter, setFilter] = useState<'all' | 'projects' | 'land'>('all');
  const [projectStatusFilter, setProjectStatusFilter] = useState<ProjectStatus | 'all'>('all');

  // Filter projects for this enterprise
  const projects = useMemo(() => {
    let filtered = MOCK_PROJECTS.filter(p => p.enterpriseId === enterprise.id || p.investorId === enterprise.id);
    if (projectStatusFilter !== 'all') {
      filtered = filtered.filter(p => p.status === projectStatusFilter);
    }
    return filtered;
  }, [enterprise.id, projectStatusFilter]);

  // Filter land plots for this enterprise
  const landPlots = useMemo(() => {
    return MOCK_LAND_PLOTS.filter(lp => 
      lp.owner === enterprise.name || 
      lp.leaseHistory?.some(c => c.enterpriseId === enterprise.id)
    );
  }, [enterprise.id, enterprise.name]);

  // Calculate summary metrics (always based on all projects/plots)
  const allEnterpriseProjects = useMemo(() => {
    return MOCK_PROJECTS.filter(p => p.enterpriseId === enterprise.id || p.investorId === enterprise.id);
  }, [enterprise.id]);

  const totalInvestment = allEnterpriseProjects.reduce((sum, p) => sum + p.totalInvestmentVND, 0);
  const totalArea = landPlots.reduce((sum, lp) => sum + lp.area_ha, 0);
  const activeProjectsCount = allEnterpriseProjects.filter(p => p.status === 'operation').length;
  const totalContracts = landPlots.reduce((sum, lp) => sum + (lp.leaseHistory?.length || 0), 0);

  const summaryCards = [
    { 
      id: 'investment',
      label: 'TỔNG VỐN ĐẦU TƯ', 
      value: `${totalInvestment.toLocaleString()} Tỷ VNĐ`, 
      icon: TrendingUp, 
      color: 'text-emerald-600', 
      bg: 'bg-emerald-50',
      drillDown: 'projects',
      status: 'all'
    },
    { 
      id: 'area',
      label: 'DIỆN TÍCH THUÊ', 
      value: `${totalArea.toLocaleString()} Ha`, 
      icon: Maximize2, 
      color: 'text-blue-600', 
      bg: 'bg-blue-50',
      drillDown: 'land',
      status: 'all'
    },
    { 
      id: 'active',
      label: 'DỰ ÁN ĐANG CHẠY', 
      value: activeProjectsCount.toString(), 
      icon: Briefcase, 
      color: 'text-orange-600', 
      bg: 'bg-orange-50',
      drillDown: 'projects',
      status: 'operation'
    },
    { 
      id: 'contracts',
      label: 'HỢP ĐỒNG THUÊ', 
      value: totalContracts.toString(), 
      icon: FileText, 
      color: 'text-purple-600', 
      bg: 'bg-purple-50',
      drillDown: 'land',
      status: 'all'
    },
  ];

  const handleDrillDown = (type: string, status: string) => {
    if (type === 'projects') {
      setFilter('projects');
      setProjectStatusFilter(status as ProjectStatus | 'all');
    }
    if (type === 'land') {
      setFilter('land');
    }
    
    // Scroll to section
    const element = document.getElementById(type === 'projects' ? 'project-list' : 'land-list');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card) => (
          <motion.button
            key={card.id}
            whileHover={{ y: -4 }}
            onClick={() => handleDrillDown(card.drillDown, card.status)}
            className="flex flex-col p-5 bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all text-left group"
          >
            <div className={`w-10 h-10 rounded-lg ${card.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
              <card.icon className={`w-5 h-5 ${card.color}`} />
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{card.label}</span>
            <div className="flex items-end justify-between">
              <span className="text-2xl font-black text-slate-900 tracking-tight">{card.value}</span>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors" />
            </div>
          </motion.button>
        ))}
      </div>

      {/* Projects Section */}
      {(filter === 'all' || filter === 'projects') && (
        <section id="project-list" className="space-y-4 scroll-mt-24">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-200">
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Danh sách Dự án đầu tư</h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-wider">
                    Tổng số: {allEnterpriseProjects.length}
                  </span>
                  {projectStatusFilter !== 'all' && (
                    <button 
                      onClick={() => setProjectStatusFilter('all')}
                      className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 text-[10px] font-bold uppercase tracking-wider hover:bg-blue-100 transition-colors"
                    >
                      Lọc: {statusConfig[projectStatusFilter as ProjectStatus].label}
                      <Plus className="w-3 h-3 rotate-45" />
                    </button>
                  )}
                </div>
              </div>
            </div>
            <button className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 active:scale-95">
              <Plus className="w-4 h-4" />
              THÊM DỰ ÁN MỚI
            </button>
          </div>

          {projects.length > 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-bottom border-slate-200">
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Tên dự án</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Mã số dự án</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Vốn đầu tư & Diện tích</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Tiến độ</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Trạng thái</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {projects.map((project) => (
                    <tr key={project.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <span className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{project.name}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs text-slate-500 font-mono">{project.code}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-slate-900">{project.totalInvestmentVND.toLocaleString()} Tỷ VNĐ</span>
                          <span className="text-[11px] text-slate-500">{project.landAreaHa} Ha</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="w-32">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-bold text-slate-500">TIẾN ĐỘ</span>
                            <span className="text-[10px] font-bold text-blue-600">
                              {project.status === 'operation' ? '100%' : project.status === 'construction' ? '65%' : '15%'}
                            </span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: project.status === 'operation' ? '100%' : project.status === 'construction' ? '65%' : '15%' }}
                              className={`h-full rounded-full ${project.status === 'operation' ? 'bg-green-500' : 'bg-blue-500'}`}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig[project.status].bg} ${statusConfig[project.status].color}`}>
                          {statusConfig[project.status].label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end items-center gap-3">
                          <button 
                            onClick={() => onViewOnMap?.(MOCK_LAND_PLOTS.find(lp => lp.code === project.landPlotCode) || null)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
                            title="Xem vị trí dự án trên bản đồ GIS"
                          >
                            <MapPin className="w-3 h-3" />
                            Bản đồ
                          </button>
                          <Link 
                            to={`/projects/${project.id}`}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
                          >
                            Dashboard
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mb-4">
                <Briefcase className="w-8 h-8 text-slate-300" />
              </div>
              <h4 className="text-base font-bold text-slate-900 mb-1">Chưa có dự án đầu tư</h4>
              <p className="text-sm text-slate-500 max-w-xs">Doanh nghiệp này hiện chưa đăng ký dự án đầu tư nào trong hệ thống.</p>
            </div>
          )}
        </section>
      )}

      {/* Land & Contracts Section */}
      {(filter === 'all' || filter === 'land') && (
        <section id="land-list" className="space-y-4 scroll-mt-24">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                <MapPin className="w-4 h-4 text-emerald-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Quỹ đất & Hợp đồng thuê</h3>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                {landPlots.length}
              </span>
            </div>
          </div>

          {landPlots.length > 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Mã Lô đất</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Tên KCN</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Diện tích (ha)</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Số Hợp đồng</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Thời hạn thuê</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Trạng thái hợp đồng</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {landPlots.map((plot) => {
                    const contract = plot.leaseHistory?.find(c => c.enterpriseId === enterprise.id);
                    return (
                      <tr key={plot.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-6 py-4">
                          <span className="text-sm font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">{plot.code}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-[11px] text-slate-500 font-medium">{plot.industrialZoneName || 'KCN DEEP C Quảng Ninh'}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-slate-900">{plot.area_ha}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm font-mono font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                            {contract?.contractNumber || 'N/A'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-1 text-[11px] text-slate-500">
                              <span className="w-8 font-bold text-slate-400">TỪ:</span>
                              <span className="font-medium">{contract?.startDate || 'N/A'}</span>
                            </div>
                            <div className="flex items-center gap-1 text-[11px] text-slate-500">
                              <span className="w-8 font-bold text-slate-400">ĐẾN:</span>
                              <span className="font-medium">{contract?.endDate || 'N/A'}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${contract?.status === 'active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-slate-50 text-slate-600 border border-slate-100'}`}>
                            {contract?.status === 'active' ? (
                              <>
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Đang hiệu lực
                              </>
                            ) : 'N/A'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button 
                            onClick={() => onViewOnMap?.(plot)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors p-2 hover:bg-emerald-50 rounded-lg"
                          >
                            Xem trên Bản đồ
                            <MapPin className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mb-4">
                <MapPin className="w-8 h-8 text-slate-300" />
              </div>
              <h4 className="text-base font-bold text-slate-900 mb-1">Chưa có dữ liệu quỹ đất</h4>
              <p className="text-sm text-slate-500 max-w-xs">Doanh nghiệp này hiện chưa có thông tin về quỹ đất hoặc hợp đồng thuê trong hệ thống.</p>
            </div>
          )}
        </section>
      )}

      {/* Project Timeline Section */}
      {projects.length > 0 && projects[0].milestones && (
        <section className="space-y-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
              <Clock className="w-4 h-4 text-orange-600" />
            </div>
            <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">LỘ TRÌNH & CỘT MỐC DỰ ÁN</h3>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-10">
            <div className="relative">
              {/* Vertical Line */}
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-100" />

              <div className="space-y-10 relative">
                {projects[0].milestones.map((milestone, index) => (
                  <motion.div 
                    key={milestone.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex gap-10 group"
                  >
                    <div className="relative z-10">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center border-4 border-white shadow-md ${milestone.status === 'completed' ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                        {milestone.status === 'completed' ? (
                          <CheckCircle2 className="w-4 h-4 text-white" />
                        ) : (
                          <div className="w-2 h-2 rounded-full bg-slate-400" />
                        )}
                      </div>
                    </div>
                    <div className="flex-1 pt-1">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className={`text-base font-black tracking-tight ${milestone.status === 'completed' ? 'text-slate-900' : 'text-slate-500'}`}>
                          {milestone.title}
                        </h4>
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-widest">
                          <Calendar className="w-3 h-3" />
                          {milestone.date}
                        </div>
                      </div>
                      <p className="text-sm font-medium text-slate-500 leading-relaxed max-w-2xl">
                        {milestone.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default EnterpriseProjectsLandTab;
