import React, { useState } from 'react';
import * as Icons from 'lucide-react';

const DOCUMENT_CATEGORIES = {
  corporate: {
    name: 'Corporate Proofs',
    icon: 'Building',
    color: 'text-indigo-400 text-[10px] bg-indigo-950/20 border border-indigo-900/30',
    docs: [
      { name: "Aadhaar Card of Promoters", detail: "Identification records of all directors/partners" },
      { name: "PAN Card of Business entity", detail: "Income tax registration permanent number of the firm" },
      { name: "GSTIN Registration Certification", detail: "State tax registration portal certification" },
      { name: "Partnership Deed/MOA", detail: "Memorandum & Articles of Association or registered Partnership deed" }
    ]
  },
  land: {
    name: 'Land Dossiers',
    icon: 'Map',
    color: 'text-amber-500 text-[10px] bg-amber-955/20 border border-amber-900/30',
    docs: [
      { name: "Title deeds / Sale deeds", detail: "Registered deed verifying ownership of the private site" },
      { name: "Khasra Map (B1/P2 records)", detail: "Revenue mapping records from the regional Tehsildar" },
      { name: "CSIDC Allotment Letter", detail: "Written allotment consent if situated inside state industrial parks" },
      { name: "Non-encumbrance certificate", detail: "Document verifying land holdings are free of legal debts or mortgages" },
      { name: "Land Possession certificate / CSIDC Consent", detail: "Signed lease deeds or possession certificates" }
    ]
  },
  technical: {
    name: 'Technical Papers',
    icon: 'FileSpreadsheet',
    color: 'text-emerald-450 text-[10px] bg-emerald-950/20 border border-emerald-900/30',
    docs: [
      { name: "Detailed Project Report (DPR)", detail: "Comprehensive report outlining machinery flow and production volumes" },
      { name: "Process Flow Chart", detail: "Industrial process step diagram mapping inputs to yields" },
      { name: "Structural blueprint signed by chartered architect", detail: "Architectural floor maps, fire exits, and structural designs" },
      { name: "Plant & Machinery Valuation Certificates", detail: "Pro-forma bills and engineering validation of capital cost", conditional: (data) => parseFloat(data.proposedInvestment) >= 1 },
      { name: "Effluent Treatment Plant (ETP) design blueprint", detail: "Plumbing maps and capacity specs for wastewater filtration", conditional: (data) => data.hasETP === 'yes' || data.industrySector !== 'it_datacenter' },
      { name: "Soil test stability report", detail: "Civil engineering stability certificate validating site soil load limits" }
    ]
  }
};

export default function DocumentAssembler({ formData, results }) {
  const [checkedDocs, setCheckedDocs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  if (!results) return null;

  // Flatten and evaluate active docs
  let docsList = [];
  Object.entries(DOCUMENT_CATEGORIES).forEach(([category, catData]) => {
    catData.docs.forEach(doc => {
      if (!doc.conditional || doc.conditional(formData)) {
        docsList.push({
          ...doc,
          category,
          categoryName: catData.name,
          color: catData.color,
          icon: catData.icon
        });
      }
    });
  });

  const totalDocsCount = docsList.length;

  // Apply filters
  const filteredDocs = docsList.filter((doc) => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          doc.detail.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === 'all' || doc.category === activeFilter;
    return matchesSearch && matchesFilter;
  });

  const toggleDocChecked = (docName) => {
    if (checkedDocs.includes(docName)) {
      setCheckedDocs(checkedDocs.filter(d => d !== docName));
    } else {
      setCheckedDocs([...checkedDocs, docName]);
    }
  };

  const completedDocsCount = docsList.filter(d => checkedDocs.includes(d.name)).length;
  const docsPercent = totalDocsCount > 0 ? Math.round((completedDocsCount / totalDocsCount) * 100) : 0;

  const handleCopyChecklist = () => {
    const text = docsList.map((d) => 
      `[${checkedDocs.includes(d.name) ? 'X' : ' '}] ${d.name} (${d.categoryName})\n   Detail: ${d.detail}`
    ).join('\n\n');

    navigator.clipboard.writeText(text);
    alert('Statutory document checklist copied to clipboard!');
  };

  const getIcon = (iconName) => {
    const IconComponent = Icons[iconName] || Icons.FileText;
    return <IconComponent className="w-3.5 h-3.5 shrink-0" />;
  };

  return (
    <div className="bg-slate-955/80 border border-slate-900 rounded-2xl p-6 shadow-xl space-y-5">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-900">
        <div>
          <h3 className="text-xs font-bold text-slate-200 flex items-center gap-2">
            <Icons.FolderOpen className="w-4.5 h-4.5 text-indigo-400" />
            Statutory Document Assembler
          </h3>
          <p className="text-[10px] text-slate-500 mt-1 leading-normal font-normal">
            Unified document index mapping land deeds, corporate logs, and architectural maps needed for clearances.
          </p>
        </div>

        {totalDocsCount > 0 && (
          <button
            onClick={handleCopyChecklist}
            className="self-start md:self-auto bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 hover:text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer font-mono uppercase tracking-wider text-[10px]"
          >
            <Icons.Copy className="w-3.5 h-3.5" />
            Copy Checklist
          </button>
        )}
      </div>

      {totalDocsCount > 0 ? (
        <>
          {/* Progress Tracker */}
          <div className="space-y-2 bg-[#050915] p-4 rounded-xl border border-slate-900">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-500 font-mono text-[9px] uppercase">Dossier Collection Status</span>
              <span className="font-mono font-bold text-indigo-400 text-[10px]">{completedDocsCount} / {totalDocsCount} Dossiers Collected ({docsPercent}%)</span>
            </div>
            <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-indigo-500 to-purple-500 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${docsPercent}%` }}
              ></div>
            </div>
          </div>

          {/* Search bar & Filter Pills */}
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="relative flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dossiers..."
                className="w-full pl-9 pr-4 py-2.5 bg-[#050915] border border-slate-900 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-200 text-xs transition-colors placeholder:text-slate-700 font-medium"
              />
              <Icons.Search className="w-4 h-4 text-slate-600 absolute left-3 top-3.5" />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-3 text-slate-500 hover:text-slate-350"
                >
                  <Icons.X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5 text-[10px] font-mono font-bold uppercase">
              <button 
                onClick={() => setActiveFilter('all')}
                className={`px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                  activeFilter === 'all' 
                    ? 'bg-indigo-500 border-indigo-500 text-white shadow-md' 
                    : 'bg-[#050915] border-slate-900 text-slate-500 hover:text-slate-300'
                }`}
              >
                All Documents
              </button>
              <button 
                onClick={() => setActiveFilter('corporate')}
                className={`px-3 py-1.5 rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeFilter === 'corporate' 
                    ? 'bg-indigo-500 border-indigo-500 text-white shadow-md' 
                    : 'bg-[#050915] border-slate-900 text-slate-500 hover:text-slate-300'
                }`}
              >
                <Icons.Building className="w-3.5 h-3.5" /> Corporate
              </button>
              <button 
                onClick={() => setActiveFilter('land')}
                className={`px-3 py-1.5 rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeFilter === 'land' 
                    ? 'bg-indigo-500 border-indigo-500 text-white shadow-md' 
                    : 'bg-[#050915] border-slate-900 text-slate-500 hover:text-slate-300'
                }`}
              >
                <Icons.Map className="w-3.5 h-3.5" /> Land
              </button>
              <button 
                onClick={() => setActiveFilter('technical')}
                className={`px-3 py-1.5 rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeFilter === 'technical' 
                    ? 'bg-indigo-500 border-indigo-500 text-white shadow-md' 
                    : 'bg-[#050915] border-slate-900 text-slate-500 hover:text-slate-300'
                }`}
              >
                <Icons.FileSpreadsheet className="w-3.5 h-3.5" /> Technical
              </button>
            </div>
          </div>

          {/* Document list */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs max-h-[350px] overflow-y-auto pr-1">
            {filteredDocs.length > 0 ? (
              filteredDocs.map((doc, idx) => {
                const isChecked = checkedDocs.includes(doc.name);
                return (
                  <div 
                    key={idx} 
                    onClick={() => toggleDocChecked(doc.name)}
                    className={`p-3.5 rounded-xl border cursor-pointer select-none transition-all flex items-start gap-3.5 ${
                      isChecked 
                        ? 'bg-[#0a0f1d] border-slate-800 opacity-60' 
                        : 'bg-[#050915] border-slate-900 hover:border-slate-800'
                    }`}
                  >
                    <div className={`mt-0.5 rounded p-0.5 border shrink-0 ${
                      isChecked 
                        ? 'bg-indigo-500 border-indigo-500 text-white' 
                        : 'border-slate-850 bg-slate-950 text-transparent'
                    }`}>
                      <Icons.Check className="w-3 h-3 stroke-[3.5]" />
                    </div>

                    <div className="space-y-1">
                      <span className={`font-semibold block leading-tight text-xs ${isChecked ? 'line-through text-slate-550' : 'text-slate-205'}`}>
                        {doc.name}
                      </span>
                      <span className="text-[10px] text-slate-500 block leading-normal font-normal">
                        {doc.detail}
                      </span>
                      <span className={`px-2 py-0.5 rounded font-mono font-extrabold flex items-center gap-1 mt-2.5 w-fit uppercase tracking-wider text-[8.5px] ${doc.color}`}>
                        {getIcon(doc.icon)} {doc.categoryName}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-2 text-center py-8 text-slate-550 font-mono text-xs">
                No matching documents found.
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="text-center py-6 text-slate-550 font-mono text-xs">
          Please configure and submit evaluation parameters first.
        </div>
      )}
    </div>
  );
}
