import React, { useState } from 'react';
import * as Icons from 'lucide-react';
import { calculateIncentives, getBlockCategory } from '../data/complianceData';

export default function ComplianceDashboard({ 
  formData, 
  results, 
  completedIds, 
  toggleComplete, 
  onScheduleAdvisory,
  onDownloadCAF
}) {
  const [activeTab, setActiveTab] = useState('pre-establishment');
  const [expandedId, setExpandedId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  if (!results) {
    return (
      <div className="h-full min-h-[380px] border border-dashed border-slate-900 rounded-2xl flex flex-col items-center justify-center p-8 text-center bg-slate-950/20 backdrop-blur-md">
        <div className="w-14 h-14 rounded-xl bg-slate-950 border border-slate-900 flex items-center justify-center mb-5 text-indigo-500 shadow-lg shadow-indigo-950/10">
          <Icons.Radio className="w-6 h-6 text-indigo-500 animate-pulse" />
        </div>
        <h3 className="text-xs font-bold text-slate-350 uppercase tracking-widest font-mono">Advisory Engine Pending</h3>
        <p className="text-[11px] text-slate-500 max-w-sm mt-2 leading-relaxed font-normal">
          Provide your enterprise setup configuration parameters on the left to map the mandatory industrial clearances checklist.
        </p>
      </div>
    );
  }

  // Aggregate Metrics
  const { preEstablishment, preOperations, postOperations } = results;
  const allClearances = [...preEstablishment, ...preOperations, ...postOperations];
  const totalClearancesCount = allClearances.length;
  const completedCount = allClearances.filter(item => completedIds.includes(item.id)).length;
  const progressPercent = totalClearancesCount > 0 ? Math.round((completedCount / totalClearancesCount) * 100) : 0;

  // Max Timeline
  const getDays = (tStr) => parseInt(tStr) || 1;
  const maxTimelineDays = Math.max(...allClearances.map(c => getDays(c.timeline)));

  // Calculate Subsidies
  const subsidies = calculateIncentives(formData);

  const currentList = activeTab === 'pre-establishment' 
    ? preEstablishment 
    : activeTab === 'pre-operations' 
    ? preOperations 
    : activeTab === 'post-operations'
    ? postOperations
    : [];

  // Filter list
  const filteredList = currentList.filter(item => 
    item.service.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.dept.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Metrics Scorecard Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Progress Tracker */}
        <div className="bg-slate-950 border border-slate-900 rounded-2xl p-5 shadow-xl flex flex-col justify-between hover:border-slate-800 transition-colors relative overflow-hidden group">
          <div className="flex justify-between items-center">
            <span className="text-[9px] text-slate-500 uppercase tracking-widest font-mono font-bold">Clearances Checklist</span>
            <span className="text-xs font-extrabold text-indigo-400 font-mono">{progressPercent}%</span>
          </div>
          <div className="mt-3">
            <span className="text-slate-200 text-xs font-bold block">{completedCount} of {totalClearancesCount} Done</span>
            <div className="w-full bg-slate-900 rounded-full h-1.5 mt-2 overflow-hidden border border-slate-950">
              <div className="bg-gradient-to-r from-indigo-500 to-emerald-500 h-1.5 rounded-full transition-all duration-350" style={{ width: `${progressPercent}%` }}></div>
            </div>
          </div>
        </div>

        {/* Est. Duration */}
        <div className="bg-slate-950 border border-slate-900 rounded-2xl p-5 shadow-xl flex items-center gap-4 hover:border-slate-800 transition-colors relative overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-indigo-950/40 border border-indigo-900/30 flex items-center justify-center text-indigo-400 shrink-0">
            <Icons.Hourglass className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[9px] block text-slate-500 uppercase tracking-widest font-mono font-bold">Timeline Cap</span>
            <span className="text-slate-200 text-xs font-bold font-mono block mt-0.5">~{maxTimelineDays} Days Max</span>
          </div>
        </div>

        {/* Est. Cost */}
        <div className="bg-slate-955 border border-slate-900 rounded-2xl p-5 shadow-xl flex items-center gap-4 hover:border-slate-800 transition-colors relative overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-indigo-950/40 border border-indigo-900/30 flex items-center justify-center text-indigo-405 shrink-0">
            <Icons.CreditCard className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[9px] block text-slate-500 uppercase tracking-widest font-mono font-bold">Liaison Fee Est</span>
            <span className="text-slate-200 text-xs font-bold font-mono block mt-0.5">
              ₹{(parseFloat(formData.proposedInvestment || 0) * 0.04 + 0.1).toFixed(2)} Lakhs
            </span>
          </div>
        </div>

        {/* Max Incentives Eligible */}
        <div className="bg-slate-955 border border-slate-900 rounded-2xl p-5 shadow-xl flex items-center gap-4 hover:border-slate-800 transition-colors relative overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-indigo-955/40 border border-indigo-900/30 flex items-center justify-center text-indigo-400 shrink-0">
            <Icons.TrendingUp className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[9px] block text-slate-500 uppercase tracking-widest font-mono font-bold">Subsidies Mapped</span>
            <span className="text-slate-205 text-xs font-bold font-mono block mt-0.5">
              {subsidies.length} Claims
            </span>
          </div>
        </div>

      </div>

      {/* Main Action Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-[#0a0f1d] to-slate-950 border border-slate-900 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="space-y-1 text-center md:text-left">
          <h4 className="text-xs font-extrabold text-white flex items-center gap-1.5 justify-center md:justify-start">
            <Icons.FileText className="w-4 h-4 text-indigo-400" />
            Liaison Dossier Draft (CAF) Ready
          </h4>
          <p className="text-[10px] text-slate-450 leading-normal max-w-xl font-normal">
            Export a compiled advisory profile containing your project configurations, checklist requirements, and policy calculations.
          </p>
        </div>
        <button
          onClick={onDownloadCAF}
          className="bg-indigo-650 hover:bg-indigo-600 text-white text-[10.5px] font-extrabold px-4.5 py-2.5 rounded-xl shadow-lg hover:shadow-indigo-900/20 flex items-center gap-1.5 transition-all transform active:scale-95 cursor-pointer uppercase tracking-wider font-mono shrink-0"
        >
          <Icons.Download className="w-3.5 h-3.5 text-white stroke-[2.5]" /> Export Dossier (.txt)
        </button>
      </div>

      {/* Checklist Navigation Tabs */}
      <div className="flex flex-wrap border-b border-slate-900 text-xs md:text-sm font-medium">
        <button 
          onClick={() => { setActiveTab('pre-establishment'); setSearchQuery(''); }}
          className={`pb-3 px-4 transition-all relative flex items-center gap-2 cursor-pointer font-bold ${
            activeTab === 'pre-establishment' 
              ? 'text-indigo-405 border-b-2 border-indigo-500' 
              : 'text-slate-450 hover:text-slate-200'
          }`}
        >
          <Icons.FolderPlus className="w-4 h-4" />
          Pre-Establishment
          <span className="bg-slate-900 text-slate-450 border border-slate-850 text-[9.5px] px-2 py-0.2 rounded-full font-mono font-bold">
            {preEstablishment.length}
          </span>
        </button>
        <button 
          onClick={() => { setActiveTab('pre-operations'); setSearchQuery(''); }}
          className={`pb-3 px-4 transition-all relative flex items-center gap-2 cursor-pointer font-bold ${
            activeTab === 'pre-operations' 
              ? 'text-indigo-405 border-b-2 border-indigo-500' 
              : 'text-slate-450 hover:text-slate-200'
          }`}
        >
          <Icons.Cpu className="w-4 h-4" />
          Pre-Operations
          <span className="bg-slate-900 text-slate-455 border border-slate-850 text-[9.5px] px-2 py-0.2 rounded-full font-mono font-bold">
            {preOperations.length}
          </span>
        </button>
        <button 
          onClick={() => { setActiveTab('post-operations'); setSearchQuery(''); }}
          className={`pb-3 px-4 transition-all relative flex items-center gap-2 cursor-pointer font-bold ${
            activeTab === 'post-operations' 
              ? 'text-indigo-405 border-b-2 border-indigo-500' 
              : 'text-slate-455 hover:text-slate-200'
          }`}
        >
          <Icons.CheckSquare className="w-4 h-4" />
          Post-Operations
          <span className="bg-slate-900 text-slate-455 border border-slate-850 text-[9.5px] px-2 py-0.2 rounded-full font-mono font-bold">
            {postOperations.length}
          </span>
        </button>
        <button 
          onClick={() => { setActiveTab('incentives'); setSearchQuery(''); }}
          className={`pb-3 px-4 transition-all relative flex items-center gap-2 cursor-pointer font-bold ${
            activeTab === 'incentives' 
              ? 'text-indigo-405 border-b-2 border-indigo-500' 
              : 'text-slate-455 hover:text-slate-200'
          }`}
        >
          <Icons.Gift className="w-4 h-4" />
          Subsidy Grants
          <span className="bg-slate-900 text-slate-400 border border-slate-850 text-[9.5px] px-2 py-0.2 rounded-full font-mono font-bold">
            {subsidies.length}
          </span>
        </button>
      </div>

      {/* Dynamic Content Panels */}
      <div className="space-y-4 text-[11px] font-normal">
        {activeTab !== 'incentives' ? (
          <div className="bg-slate-950/80 border border-slate-900 rounded-2xl p-6 shadow-xl space-y-4">
            
            {/* Search Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-2.5">
              <h3 className="text-xs font-bold text-slate-200">
                {activeTab === 'pre-establishment' 
                  ? 'Required Pre-Establishment Clearances & Layout Consents' 
                  : activeTab === 'pre-operations' 
                  ? 'Required Pre-Operational Inspections & Connections'
                  : 'Required Production Commencement Certificates & Claims'}
              </h3>
              
              <div className="relative w-full md:w-64">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search clearances..."
                  className="w-full pl-8 pr-4 py-2 bg-[#050915] border border-slate-900 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-200 text-xs transition-colors placeholder:text-slate-700 font-medium"
                />
                <Icons.Search className="w-3.5 h-3.5 text-slate-600 absolute left-2.5 top-2.5" />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-2 text-slate-500 hover:text-slate-350 text-xs font-mono"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            {/* List */}
            <div className="divide-y divide-slate-900 text-xs">
              {filteredList.length > 0 ? (
                filteredList.map((item) => {
                  const isCompleted = completedIds.includes(item.id);
                  const isExpanded = expandedId === item.id;
                  return (
                    <div key={item.id} className="py-4 first:pt-0 last:pb-0 transition-colors">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleComplete(item.id);
                            }}
                            className={`mt-0.5 rounded-md p-0.5 border cursor-pointer transition-all ${
                              isCompleted 
                                ? 'bg-indigo-500 border-indigo-500 text-white' 
                                : 'border-slate-800 bg-slate-900 hover:border-slate-700 text-transparent'
                            }`}
                          >
                            <Icons.Check className="w-3 h-3 stroke-[3.5]" />
                          </button>
                          
                          <div className="cursor-pointer select-none" onClick={() => setExpandedId(isExpanded ? null : item.id)}>
                            <p className={`font-bold text-xs md:text-sm transition-colors ${isCompleted ? 'text-slate-550 line-through' : 'text-slate-200 hover:text-indigo-400'}`}>
                              {item.service}
                            </p>
                            <p className="text-slate-500 mt-1 flex items-center gap-1.5 font-medium">
                              <Icons.Building className="w-3.5 h-3.5 text-slate-700 shrink-0" /> {item.dept}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`font-bold px-2 py-0.5 rounded text-[8.5px] uppercase tracking-wider font-mono border ${
                            item.type === 'Mandatory' 
                              ? 'bg-red-950/20 border-red-900/30 text-red-400' 
                              : item.type === 'High Priority' 
                              ? 'bg-orange-955/20 border-orange-900/30 text-orange-400' 
                              : 'bg-slate-900 border-slate-850 text-slate-450'
                          }`}>
                            {item.type}
                          </span>
                          <button 
                            onClick={() => setExpandedId(isExpanded ? null : item.id)}
                            className="text-slate-550 hover:text-slate-205 p-1 rounded hover:bg-slate-900/40 cursor-pointer"
                          >
                            <Icons.ChevronDown className={`w-4 h-4 transform transition-transform duration-200 ${isExpanded ? 'rotate-180 text-indigo-405' : ''}`} />
                          </button>
                        </div>
                      </div>

                      {/* Detail view */}
                      {isExpanded && (
                        <div className="mt-4 ml-8 p-4 bg-[#050915] border border-slate-900 rounded-xl space-y-3.5 animate-fadeIn">
                          <p className="text-slate-400 leading-relaxed text-xs font-normal">{item.description}</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px] pt-1">
                            <div className="space-y-1 bg-slate-950 p-2.5 rounded-lg border border-slate-900">
                              <span className="text-slate-550 font-bold block uppercase tracking-wider text-[8.5px] font-mono">SLA Timeline</span>
                              <span className="text-slate-350 font-semibold flex items-center gap-1.5">
                                <Icons.Clock className="w-3.5 h-3.5 text-indigo-400" /> {item.timeline}
                              </span>
                            </div>
                            <div className="space-y-1 bg-slate-950 p-2.5 rounded-lg border border-slate-900">
                              <span className="text-slate-550 font-bold block uppercase tracking-wider text-[8.5px] font-mono">Government Fee Scheme</span>
                              <span className="text-slate-350 font-semibold flex items-center gap-1.5">
                                <Icons.CreditCard className="w-3.5 h-3.5 text-indigo-400" /> {item.fee}
                              </span>
                            </div>
                          </div>

                          <div>
                            <span className="text-slate-500 font-bold block uppercase tracking-wider text-[9px] mb-2 font-mono">Required Submissions</span>
                            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {item.documents.map((doc, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-slate-350 bg-slate-950 p-2 rounded-lg border border-slate-900 text-[10.5px]">
                                  <Icons.FileCode className="w-3.5 h-3.5 mt-0.5 text-indigo-500/80 shrink-0" />
                                  <span>{doc}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="flex gap-3 pt-2">
                            <a 
                              href="https://oneclick.cgstate.gov.in" 
                              target="_blank" 
                              rel="noreferrer"
                              className="bg-slate-955 border border-slate-900 hover:border-slate-800 text-slate-350 hover:text-white px-3.5 py-2 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer text-[10.5px] font-bold uppercase tracking-wider font-mono"
                            >
                              <Icons.ExternalLink className="w-3.5 h-3.5 text-indigo-400" /> State Gateway
                            </a>
                            <button 
                              onClick={onScheduleAdvisory}
                              className="bg-indigo-950/20 border border-indigo-900/30 text-indigo-400 hover:bg-indigo-900/30 px-3.5 py-2 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer text-[10.5px] font-bold uppercase tracking-wider font-mono"
                            >
                              <Icons.HelpCircle className="w-3.5 h-3.5 text-indigo-400" /> Advisor Session
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-slate-500 font-mono text-xs">
                  No clearances match your search parameters.
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Incentives Panel */
          <div className="bg-slate-950/80 border border-slate-900 rounded-2xl p-6 shadow-xl space-y-5">
            <div>
              <h3 className="text-xs font-bold text-slate-205"> Chhattisgarh State Subsidy Calibration</h3>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                Estimated state investment incentives calculated for <span className="text-slate-300 font-bold">{formData.district || 'Raipur'}</span> (Block: <span className="text-indigo-455 font-bold font-mono">Block {getBlockCategory(formData.district || 'Raipur')}</span>).
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {subsidies.map((sub, idx) => (
                <div key={idx} className="p-4 bg-[#050915] border border-slate-900 rounded-xl relative overflow-hidden group hover:border-slate-850 transition-colors">
                  <div className="absolute right-0 top-0 w-24 h-24 bg-gradient-to-bl from-indigo-500/5 to-purple-500/5 rounded-full blur-xl pointer-events-none"></div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-[8.5px] uppercase font-bold text-indigo-400 bg-indigo-950/20 border border-indigo-900/30 px-2 py-0.5 rounded font-mono">
                      {sub.class}
                    </span>
                    <Icons.CheckCircle className="w-4 h-4 text-indigo-500/20" />
                  </div>
                  
                  <h4 className="text-xs font-bold text-slate-200 mt-2 leading-snug">{sub.scheme}</h4>
                  <p className="text-slate-400 mt-1 leading-relaxed text-[10.5px] font-normal">{sub.benefit}</p>
                  
                  <div className="mt-3.5 pt-3 border-t border-slate-900 flex justify-between items-center text-[10.5px]">
                    <span className="text-slate-550 font-semibold font-mono text-[9px] uppercase font-bold">Estimated Benefit Value</span>
                    <span className="text-indigo-400 font-bold font-mono bg-indigo-950/20 border border-indigo-900/30 px-2 py-0.5 rounded text-[10px]">
                      {sub.value}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
