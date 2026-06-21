import React from 'react';
import * as Icons from 'lucide-react';
import { SECTORS, DISTRICTS, getBlockCategory, getProjectScale } from '../data/complianceData';

export default function ConfigurationWizard({ formData, onChange, onSubmit }) {
  const activeDistrict = formData.district || 'Raipur';
  const blockCategory = getBlockCategory(activeDistrict);
  const projectScale = getProjectScale(formData.proposedInvestment || 0);

  const selectedSectorObj = SECTORS.find(s => s.id === formData.industrySector);
  const isThrustSector = selectedSectorObj ? selectedSectorObj.isThrust : false;

  return (
    <div className="bg-slate-950/80 border border-slate-900 rounded-2xl p-6 shadow-2xl backdrop-blur-md">
      
      {/* Title Header */}
      <div className="flex items-center justify-between mb-6 pb-3.5 border-b border-slate-900">
        <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <span className="w-1.5 h-4 bg-gradient-to-b from-indigo-500 to-purple-500 rounded-full"></span>
          Parameters Panel
        </h2>
        <span className="flex items-center gap-1 text-[9px] text-indigo-400 bg-indigo-950/20 border border-indigo-900/30 px-2 py-0.5 rounded font-mono uppercase font-bold tracking-wider">
          <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping"></span> Live Calculations
        </span>
      </div>

      <form onSubmit={onSubmit} className="space-y-5 text-[11px] font-medium text-slate-350">
        
        {/* Company Identity */}
        <div>
          <label className="block font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1.5 font-mono text-[9px]">
            <Icons.Building2 className="w-3.5 h-3.5 text-indigo-400" /> Company / Unit Name
          </label>
          <input 
            type="text" 
            name="companyName" 
            value={formData.companyName} 
            onChange={onChange}
            className="w-full px-4 py-3 bg-[#050915] border border-slate-900 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-200 placeholder:text-slate-700 transition-colors" 
            placeholder="e.g., Matrix Steel & Alloys" 
            required 
          />
        </div>

        {/* Location Selection & Block Mapping */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1.5 font-mono text-[9px]">
              <Icons.MapPin className="w-3.5 h-3.5 text-indigo-400" /> Plant District
            </label>
            <div className="relative">
              <select 
                name="district" 
                value={formData.district} 
                onChange={onChange}
                className="w-full px-4 py-3 bg-[#050915] border border-slate-900 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-300 appearance-none cursor-pointer font-medium"
                required
              >
                <option value="">Select District</option>
                {DISTRICTS.map((d) => (
                  <option key={d.name} value={d.name}>{d.name}</option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-600">
                <Icons.ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-550 uppercase tracking-widest mb-2 font-mono text-[9px]">Policy Tier Block</label>
            <div className="px-4 py-2.5 bg-[#050915] border border-slate-900 rounded-xl flex items-center justify-between text-slate-200">
              <span className="font-black text-xs text-indigo-400 font-mono">Block {blockCategory}</span>
              <span className="text-[9px] text-slate-500 italic font-bold">
                {blockCategory === 'A' ? 'Developed' : blockCategory === 'B' ? 'Mod. Developed' : blockCategory === 'C' ? 'Backward' : 'Tribal/Backward'}
              </span>
            </div>
          </div>
        </div>

        {/* Manufacturing Sector */}
        <div>
          <label className="block font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1.5 font-mono text-[9px]">
            <Icons.Layers className="w-3.5 h-3.5 text-indigo-400" /> Core Sector
          </label>
          <div className="relative">
            <select 
              name="industrySector" 
              value={formData.industrySector} 
              onChange={onChange}
              className="w-full px-4 py-3 bg-[#050915] border border-slate-900 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-300 appearance-none cursor-pointer font-medium" 
              required
            >
              <option value="">Select Core Sector</option>
              {SECTORS.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.category} Category)</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
              <Icons.ChevronDown className="w-4 h-4" />
            </div>
          </div>

          {selectedSectorObj && (
            <div className="mt-3 p-3.5 bg-[#050915]/60 border border-slate-900 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-[9.5px] text-slate-500 font-bold font-mono">Zoning Profile:</span>
                  <span className={`text-[8.5px] font-bold font-mono px-2 py-0.2 rounded border ${
                    selectedSectorObj.category === 'Red' 
                      ? 'bg-red-950/20 border-red-900/30 text-red-400' 
                      : selectedSectorObj.category === 'Orange' 
                      ? 'bg-orange-955/20 border-orange-900/30 text-orange-400' 
                      : selectedSectorObj.category === 'Green'
                      ? 'bg-emerald-950/20 border-emerald-900/30 text-emerald-450'
                      : 'bg-slate-955 border-slate-900 text-slate-400'
                  }`}>
                    {selectedSectorObj.category} Category
                  </span>
                </div>
                {isThrustSector && (
                  <span className="text-[8.5px] font-bold text-amber-500 bg-amber-955/20 border border-amber-900/30 px-1.5 py-0.5 rounded font-mono flex items-center gap-1">
                    <Icons.Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" /> Thrust Sector
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-400 leading-normal font-normal">
                {selectedSectorObj.description}
              </p>
            </div>
          )}
        </div>

        {/* Investment Scale Indicator */}
        {formData.proposedInvestment && (
          <div className="bg-[#050915] p-3 border border-slate-900 rounded-xl flex items-center justify-between">
            <span className="text-slate-500 font-bold uppercase tracking-wider text-[9px] font-mono">Scale Category</span>
            <span className="font-bold text-[9.5px] text-indigo-400 uppercase font-mono bg-indigo-950/10 border border-indigo-900/20 px-2.5 py-0.5 rounded">
              {projectScale}
            </span>
          </div>
        )}

        {/* Investment and Land */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-500 uppercase tracking-widest mb-2 font-mono text-[9px] flex items-center gap-1">
              <Icons.Coins className="w-3.5 h-3.5 text-indigo-400" /> Capital Investment (Cr)
            </label>
            <input 
              type="number" 
              name="proposedInvestment" 
              value={formData.proposedInvestment} 
              onChange={onChange}
              min="0.1"
              max="500"
              step="0.1"
              className="w-full px-3 py-2.5 bg-[#050915] border border-slate-900 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-200 font-mono font-medium text-xs" 
              placeholder="e.g. 15.0"
              required 
            />
          </div>

          <div>
            <label className="block font-bold text-slate-500 uppercase tracking-widest mb-2 font-mono text-[9px] flex items-center gap-1">
              <Icons.Map className="w-3.5 h-3.5 text-indigo-400" /> Land Required (Acres)
            </label>
            <input 
              type="number" 
              name="landRequired" 
              value={formData.landRequired} 
              onChange={onChange}
              min="0.1"
              max="1000"
              step="0.1"
              className="w-full px-3 py-2.5 bg-[#050915] border border-slate-900 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-200 font-mono font-medium text-xs" 
              placeholder="e.g. 5.5"
              required 
            />
          </div>
        </div>

        {/* Power and Boiler */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-500 uppercase tracking-widest mb-2 font-mono text-[9px] flex items-center gap-1">
              <Icons.Zap className="w-3.5 h-3.5 text-indigo-400" /> Connected Power (KW)
            </label>
            <input 
              type="number" 
              name="powerLoadKw" 
              value={formData.powerLoadKw} 
              onChange={onChange}
              min="5"
              max="20000"
              className="w-full px-3 py-2.5 bg-[#050915] border border-slate-900 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-200 font-mono font-medium text-xs" 
              placeholder="e.g. 150"
              required 
            />
          </div>

          <div>
            <label className="block font-bold text-slate-500 uppercase tracking-widest font-mono mb-2 text-[9px] flex items-center gap-1">
              <Icons.Compass className="w-3.5 h-3.5 text-indigo-400" /> Steam Boiler?
            </label>
            <div className="relative">
              <select 
                name="hasBoiler" 
                value={formData.hasBoiler} 
                onChange={onChange}
                className="w-full px-4 py-3 bg-[#050915] border border-slate-900 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-300 appearance-none cursor-pointer font-medium text-xs"
              >
                <option value="no">No Boiler Required</option>
                <option value="yes">Requires Boiler</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                <Icons.ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>

        {/* Worker capacity & Waste treatment */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-500 uppercase tracking-widest font-mono text-[9px] mb-2 flex items-center gap-1">
              <Icons.Users className="w-3.5 h-3.5 text-indigo-400" /> Employees (FTE count)
            </label>
            <input 
              type="number" 
              name="workerCount" 
              value={formData.workerCount} 
              onChange={onChange}
              min="1"
              max="5000"
              className="w-full px-3 py-2.5 bg-[#050915] border border-slate-900 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-200 font-mono font-medium text-xs" 
              placeholder="e.g. 50"
              required 
            />
          </div>

          <div className="flex items-end pb-0.5">
            <label className="flex items-center gap-3 cursor-pointer select-none border border-slate-900 bg-[#050915] p-3 rounded-xl hover:border-slate-800 w-full transition-colors">
              <input 
                type="checkbox" 
                name="hasETP"
                checked={formData.hasETP === 'yes'}
                onChange={(e) => onChange({ target: { name: 'hasETP', value: e.target.checked ? 'yes' : 'no' } })}
                className="w-4 h-4 accent-indigo-500 rounded border-slate-900 bg-slate-950"
              />
              <span className="text-[10px] font-bold text-slate-400 leading-tight">
                Private ETP / Wastewater Treatment
              </span>
            </label>
          </div>
        </div>

        <button 
          type="submit" 
          className="w-full mt-4 bg-gradient-to-r from-indigo-600 via-indigo-550 to-indigo-500 hover:from-indigo-550 hover:to-indigo-450 text-white font-extrabold py-3.5 px-4 rounded-xl shadow-lg hover:shadow-indigo-900/30 transition-all transform active:scale-[0.98] flex items-center justify-center gap-2 group text-xs uppercase tracking-wider cursor-pointer"
        >
          <Icons.ShieldCheck className="w-4 h-4 text-white" />
          Map Clearance Roadmap
        </button>
      </form>
    </div>
  );
}
