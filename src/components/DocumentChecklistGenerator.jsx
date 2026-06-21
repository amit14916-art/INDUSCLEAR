import React, { useState } from 'react';
import * as Icons from 'lucide-react';

export default function DocumentChecklistGenerator({ results }) {
  const [checkedDocs, setCheckedDocs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  if (!results) return null;

  const { preEstablishment, preOperations } = results;
  const allClearances = [...preEstablishment, ...preOperations];

  // Aggregate all unique documents and link them to their respective department/clearance
  const documentsMap = {};
  allClearances.forEach((c) => {
    c.documents.forEach((doc) => {
      if (!documentsMap[doc]) {
        documentsMap[doc] = {
          name: doc,
          clearances: []
        };
      }
      documentsMap[doc].clearances.push(c.service);
    });
  });

  const uniqueDocs = Object.values(documentsMap);
  const totalDocsCount = uniqueDocs.length;

  const filteredDocs = uniqueDocs.filter((doc) => 
    doc.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleDocChecked = (docName) => {
    if (checkedDocs.includes(docName)) {
      setCheckedDocs(checkedDocs.filter(d => d !== docName));
    } else {
      setCheckedDocs([...checkedDocs, docName]);
    }
  };

  const completedDocsCount = uniqueDocs.filter(d => checkedDocs.includes(d.name)).length;
  const docsPercent = totalDocsCount > 0 ? Math.round((completedDocsCount / totalDocsCount) * 100) : 0;

  const handleCopyChecklist = () => {
    const text = uniqueDocs.map((d) => 
      `[${checkedDocs.includes(d.name) ? 'X' : ' '}] ${d.name}\n   (Required for: ${d.clearances.join(', ')})`
    ).join('\n\n');

    navigator.clipboard.writeText(text);
    alert('Compliance document checklist copied to clipboard!');
  };

  return (
    <div className="bg-[#0f1626]/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800/60">
        <div>
          <h3 className="text-sm font-bold text-slate-205 flex items-center gap-2">
            <Icons.FolderOpen className="w-4.5 h-4.5 text-blue-400" />
            Statutory Document Assembler
          </h3>
          <p className="text-[11px] text-slate-455 mt-1 leading-normal">
            Aggregated checklist of every official certificate, map, and clearance deed required for your configuration.
          </p>
        </div>

        {totalDocsCount > 0 && (
          <button
            onClick={handleCopyChecklist}
            className="self-start md:self-auto bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Icons.Copy className="w-3.5 h-3.5" />
            Copy Clipboard List
          </button>
        )}
      </div>

      {totalDocsCount > 0 ? (
        <>
          {/* Progress Tracker */}
          <div className="space-y-2 bg-[#070a13] p-4 rounded-xl border border-slate-850">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-400">File Assembly Status</span>
              <span className="font-mono font-bold text-indigo-400">{completedDocsCount} / {totalDocsCount} Dossiers Collected ({docsPercent}%)</span>
            </div>
            <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-blue-500 to-indigo-500 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${docsPercent}%` }}
              ></div>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search required documents..."
              className="w-full pl-9 pr-4 py-2.5 bg-[#070a13] border border-slate-800 rounded-xl focus:outline-none focus:border-blue-500 text-slate-200 text-xs transition-colors placeholder:text-slate-600"
            />
            <Icons.Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-3 text-slate-500 hover:text-slate-300"
              >
                <Icons.X className="w-4 h-4" />
              </button>
            )}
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
                    className={`p-3 rounded-xl border cursor-pointer select-none transition-all flex items-start gap-3 ${
                      isChecked 
                        ? 'bg-slate-950/40 border-slate-800 opacity-60' 
                        : 'bg-[#070a13] border-slate-850 hover:border-slate-750'
                    }`}
                  >
                    <div className={`mt-0.5 rounded p-0.5 border shrink-0 ${
                      isChecked 
                        ? 'bg-emerald-500 border-emerald-500 text-slate-950' 
                        : 'border-slate-750 bg-slate-900 text-transparent'
                    }`}>
                      <Icons.Check className="w-3 h-3 stroke-[3]" />
                    </div>

                    <div className="space-y-1">
                      <span className={`font-semibold block leading-tight ${isChecked ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                        {doc.name}
                      </span>
                      <span className="text-[10px] text-slate-500 block leading-normal">
                        Required for: {doc.clearances.join(', ')}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-2 text-center py-6 text-slate-500">
                No matching documents found.
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="text-center py-6 text-slate-500 text-xs">
          Please configure and submit evaluation parameters first.
        </div>
      )}
    </div>
  );
}
