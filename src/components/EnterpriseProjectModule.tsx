import React, { useState } from 'react';
import { EnterpriseList } from './EnterpriseList';
import { ProjectList } from './ProjectList';
import { ProjectDashboard } from './ProjectDashboard';
import { Enterprise, InvestmentProject, IndustrialZone } from '../types';
import { Briefcase, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface EnterpriseProjectModuleProps {
  onViewEnterpriseDetail: (enterprise: Enterprise) => void;
  onViewZoneDetail: (zone: IndustrialZone) => void;
}

export const EnterpriseProjectModule: React.FC<EnterpriseProjectModuleProps> = ({ 
  onViewEnterpriseDetail,
  onViewZoneDetail
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'enterprises' | 'projects'>('enterprises');
  const [selectedProject, setSelectedProject] = useState<InvestmentProject | null>(null);
  const [initialProjectMode, setInitialProjectMode] = useState<'license' | 'adjust' | undefined>(undefined);

  if (selectedProject) {
    return (
      <ProjectDashboard 
        project={selectedProject} 
        onBack={() => {
          setSelectedProject(null);
          setInitialProjectMode(undefined);
        }} 
        initialFormMode={initialProjectMode}
        onViewEnterprise={onViewEnterpriseDetail}
        onViewZone={onViewZoneDetail}
      />
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Sub-tabs */}
      <div className="px-8 pt-6 bg-white border-b border-slate-100 flex items-center gap-8">
        <button 
          onClick={() => setActiveSubTab('enterprises')}
          className={`pb-4 text-sm font-bold uppercase tracking-widest transition-all relative ${
            activeSubTab === 'enterprises' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <div className="flex items-center gap-2">
            <Briefcase size={18} />
            Danh sách Doanh nghiệp
          </div>
          {activeSubTab === 'enterprises' && (
            <motion.div 
              layoutId="subtab-underline"
              className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-t-full"
            />
          )}
        </button>
        <button 
          onClick={() => setActiveSubTab('projects')}
          className={`pb-4 text-sm font-bold uppercase tracking-widest transition-all relative ${
            activeSubTab === 'projects' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <div className="flex items-center gap-2">
            <TrendingUp size={18} />
            Danh sách Dự án đầu tư
          </div>
          {activeSubTab === 'projects' && (
            <motion.div 
              layoutId="subtab-underline"
              className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-t-full"
            />
          )}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-8">
        <AnimatePresence mode="wait">
          {activeSubTab === 'enterprises' ? (
            <motion.div
              key="enterprises"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <EnterpriseList onViewDetail={onViewEnterpriseDetail} />
            </motion.div>
          ) : (
            <motion.div
              key="projects"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <ProjectList 
                onViewDetail={setSelectedProject} 
                onEdit={(project) => {
                  setSelectedProject(project);
                  setInitialProjectMode('adjust');
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
