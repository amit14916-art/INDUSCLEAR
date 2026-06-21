import React, { useState } from 'react';
import ConfigurationWizard from './components/ConfigurationWizard';
import ComplianceDashboard from './components/ComplianceDashboard';
import DocumentAssembler from './components/DocumentAssembler';
import AdvisoryScheduler from './components/AdvisoryScheduler';
import { getClearancesForConfig, SECTORS, getBlockCategory, getProjectScale } from './data/complianceData';
import * as Icons from 'lucide-react';

export default function App() {
  const [formData, setFormData] = useState({
    companyName: '',
    industrySector: '',
    proposedInvestment: '',
    landRequired: '',
    powerLoadKw: '',
    hasBoiler: 'no',
    workerCount: 20,
    hasETP: 'no',
    district: 'Raipur'
  });

  const [results, setResults] = useState(null);
  const [completedIds, setCompletedIds] = useState([]);

  // Chatbot State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updatedForm = { ...formData, [name]: value };
    setFormData(updatedForm);

    if (results) {
      evaluateRoadmap(updatedForm);
    }
  };

  const evaluateRoadmap = (currentForm = formData) => {
    const roadmaps = getClearancesForConfig(currentForm);
    setResults(roadmaps);
  };

  const handleEvaluateSubmit = (e) => {
    e.preventDefault();
    evaluateRoadmap();
    // Scroll smoothly to results card
    setTimeout(() => {
      document.getElementById('calculator-results')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const toggleComplete = (id) => {
    if (completedIds.includes(id)) {
      setCompletedIds(completedIds.filter((item) => item !== id));
    } else {
      setCompletedIds([...completedIds, id]);
    }
  };

  const handleScrollTo = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Export Liaison Dossier (CAF Draft) Generator
  const handleDownloadCAF = () => {
    const scale = getProjectScale(formData.proposedInvestment || 0);
    const block = getBlockCategory(formData.district || 'Raipur');
    const clearances = results ? [...results.preEstablishment, ...results.preOperations, ...results.postOperations] : [];
    const selectedSectorObj = SECTORS.find(s => s.id === formData.industrySector);

    const docText = `================================================================================
                                  INDUSCLEAR
                    INDUSTRIAL ADVISORY & LIAISON DOSSIER
================================================================================
Dossier ID: OCC-2026-${Math.floor(100000 + Math.random() * 900000)}
Export Date: ${new Date().toLocaleDateString('en-US')}
Platform Version: IndusClear Engine v2.0
Tagline: "Industrial Regulatory Planning, Simplified"
--------------------------------------------------------------------------------

1. PROJECT SCALE & CORPORATE IDENTITY
--------------------------------------------------------------------------------
* Company/Unit Name:    ${formData.companyName || 'Not Specified'}
* Target Location:      District ${formData.district}, Chhattisgarh, India
* Policy Block Tier:    Block ${block} (${block === 'A' ? 'Developed Zone' : block === 'B' ? 'Moderately Developed' : block === 'C' ? 'Backward Area' : 'Tribal/Most Backward'})

2. TECHNICAL PROJECT PROFILE
--------------------------------------------------------------------------------
* Core Sector:          ${selectedSectorObj ? selectedSectorObj.name : 'Not Mapped'}
* Scale Category:       ${scale}
* Capital Investment:   INR ${formData.proposedInvestment || '0.00'} Crores
* Land Requirement:     ${formData.landRequired || '0.00'} Acres
* Connected Power Load: ${formData.powerLoadKw || '0'} KW
* Steam Boiler Req:     ${formData.hasBoiler === 'yes' ? 'Yes' : 'No'}
* Wastewater Treatment: ${formData.hasETP === 'yes' ? 'Captive ETP/STP Planned' : 'None'}
* Proposed Workforce:   ${formData.workerCount || '0'} Employees (FTE)

3. REGULATORY TIMELINES & CLEARANCES CHECKLIST
--------------------------------------------------------------------------------
* Total Mapped Services: ${clearances.length} Licenses Required
  - Pre-Establishment Clearances: ${results?.preEstablishment?.length || 0}
  - Pre-Operational Clearances:   ${results?.preOperations?.length || 0}
  - Post-Operational Claims:      ${results?.postOperations?.length || 0}

4. MAPPED STATUTORY REQUIREMENT ROADMAP
--------------------------------------------------------------------------------
${clearances.map((c, idx) => `[${idx + 1}] REGULATORY BODY: ${c.dept}
    SERVICE MAPPED:  ${c.service}
    PHASE CATEGORY:  ${c.phase.toUpperCase()}
    COMPLIANCE TYPE: ${c.type}
    MANDATED SLA:    ${c.timeline}
    ESTIMATED FEE:   ${c.fee}
`).join('\n')}

5. INVESTMENT SUBSIDY & INCENTIVE OPTIMIZATION PROFILE
--------------------------------------------------------------------------------
Based on Chhattisgarh Industrial Policy 2024-30 guidelines, this configuration
is eligible for the following financial grants:
* Fixed Capital Investment (FCI) Subsidy: Eligible (Optimized for Block ${block})
* Electricity Duty Exemption: Waiver applicable for ${block === 'A' ? '5' : block === 'B' ? '7' : block === 'C' ? '9' : '10'} years
* State GST Net Reimbursement: Eligible (Interest & tax rebates calculated in matrix)
* Local Employment Subsidy (Rojgaar Anudan): Applicable (Subject to workforce logs)

--------------------------------------------------------------------------------
NOTICE: This advisory document is generated by the INDUSCLEAR platform
for liaison planning purposes. Submissions must be executed through the state's
official portal at https://oneclick.cgstate.gov.in.
================================================================================`;

    const blob = new Blob([docText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(formData.companyName || 'INDUSCLEAR').replace(/\s+/g, '_')}_Liaison_Dossier.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Chatbot Handler
  const handleSendMessage = (text) => {
    const newMsg = { sender: 'user', text };
    setChatMessages(prev => [...prev, newMsg]);
    setIsTyping(true);

    setTimeout(() => {
      let botResponseText = "";
      let botOptions = [];

      const query = text.toLowerCase();
      if (query.includes('block') || query.includes('tier') || query.includes('district')) {
        botResponseText = "Chhattisgarh districts are classified into 4 zones to calculate state industrial incentives:\n\n• **Block A (Developed)**: Raipur & Durg. Optimal logistics, best for IT, tech, and light services.\n• **Block B (Moderately Developed)**: Bilaspur, Korba, Raigarh, Janjgir-Champa.\n• **Block C (Backward)**: Rajnandgaon, Dhamtari, Mahasamund, Balod, etc.\n• **Block D (Most Backward/Tribal)**: Bastar, Dantewada, Sarguja, etc.\n\nSubsidies increase progressively from Block A to D (up to 60% FCI capital grant) to offset regional development hurdles.";
        botOptions = ["Liaison timelines for CTE/CTO?", "FCI subsidy eligibility?", "Consult an Advisory Partner"];
      } else if (query.includes('cte') || query.includes('cto') || query.includes('timeline') || query.includes('clearance')) {
        botResponseText = "Statutory clearances are bound by strict timeline limitations under the Right to Services (RTS) Act:\n\n• **Consent to Establish (CTE)**: Mandated **45 Days** timeline.\n• **Consent to Operate (CTO)**: Mandated **30 Days** timeline.\n\nAny delays trigger escalation matrix workflows in the system to ensure prompt approvals.";
        botOptions = ["What are the Policy Blocks (A, B, C, D)?", "FCI subsidy eligibility?", "Consult an Advisory Partner"];
      } else if (query.includes('subsidy') || query.includes('fci') || query.includes('incentive') || query.includes('claim')) {
        botResponseText = "Fixed Capital Investment (FCI) subsidies are claimed post-operations through a standard process:\n\n1. Secure your 'Commencement of Commercial Production' certificate.\n2. Submit CA-audited purchase bills of plant machinery and building assets.\n3. The District Industries Center (DIC) performs a physical audit within **90 Days** to disburse the capital grants.";
        botOptions = ["What is a Thrust Sector?", "What are the Policy Blocks (A, B, C, D)?", "Consult an Advisory Partner"];
      } else if (query.includes('thrust')) {
        botResponseText = "Thrust Sectors (Agro-processing, IT/Datacenters, Renewable Energy, Pharmaceuticals, Electric Vehicles) are high-priority domains. They receive accelerated 7-day utility approvals, 100% Electricity Duty exemptions, and higher SGST refunds (up to 150% of FCI over 12 years).";
        botOptions = ["What are the Policy Blocks (A, B, C, D)?", "Liaison timelines for CTE/CTO?", "Consult an Advisory Partner"];
      } else if (query.includes('human') || query.includes('contact') || query.includes('advisor') || query.includes('schedule') || query.includes('talk') || query.includes('partner') || query.includes('consult')) {
        botResponseText = "You can book a 1-on-1 virtual compliance review with our Senior Advisory Partners. Use the booking calendar at the bottom of the page to schedule your date and slot.";
        botOptions = ["What is a Thrust Sector?", "Liaison timelines for CTE/CTO?"];
      } else {
        botResponseText = "I've noted your query. To map out a custom clearances roadmap for your enterprise, use our interactive **Clearance Calculator** section or book an inline session with our senior regulatory partners.";
        botOptions = ["What are the Policy Blocks (A, B, C, D)?", "Liaison timelines for CTE/CTO?", "FCI subsidy eligibility?", "Consult an Advisory Partner"];
      }

      setIsTyping(false);
      setChatMessages(prev => [...prev, { sender: 'bot', text: botResponseText, options: botOptions }]);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#060814] text-slate-200 font-sans antialiased selection:bg-emerald-500 selection:text-slate-950 relative overflow-hidden">
      
      {/* Decorative Cyber Glows */}
      <div className="absolute top-10 left-10 w-[550px] h-[550px] bg-indigo-500/5 rounded-full blur-[140px] -z-10 animate-pulse duration-[7000ms] pointer-events-none"></div>
      <div className="absolute top-40 right-20 w-[550px] h-[550px] bg-emerald-500/5 rounded-full blur-[140px] -z-10 animate-pulse duration-[9000ms] pointer-events-none"></div>

      {/* Premium Glassmorphic Navbar */}
      <nav className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 px-6 py-4 shadow-xl">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Logo Branding */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => handleScrollTo('hero')}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-indigo-950/30">
              <Icons.MousePointerClick className="w-5 h-5 text-slate-950 stroke-[2.5]" />
            </div>
            <div>
              <span className="text-base font-black tracking-widest text-white block uppercase">
                INDUSCLEAR
              </span>
              <span className="text-[9px] block text-slate-500 tracking-widest uppercase font-bold mt-0.5">COMPLIANCE & ADVISORY</span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-wrap justify-center items-center gap-1.5 bg-[#0a0f1d] border border-slate-900 p-1 rounded-xl text-[10px] font-bold uppercase tracking-wider">
            <button onClick={() => handleScrollTo('hero')} className="px-3.5 py-1.5 text-slate-400 hover:text-slate-200 rounded-lg transition-colors cursor-pointer">
              Overview
            </button>
            <button onClick={() => handleScrollTo('calculator')} className="px-3.5 py-1.5 text-slate-400 hover:text-slate-200 rounded-lg transition-colors cursor-pointer">
              Calculator
            </button>
            <button onClick={() => handleScrollTo('subsidies')} className="px-3.5 py-1.5 text-slate-400 hover:text-slate-200 rounded-lg transition-colors cursor-pointer">
              Policy Matrix
            </button>
            <button onClick={() => handleScrollTo('documents')} className="px-3.5 py-1.5 text-slate-400 hover:text-slate-200 rounded-lg transition-colors cursor-pointer">
              Documents
            </button>
            <button onClick={() => handleScrollTo('about')} className="px-3.5 py-1.5 text-slate-400 hover:text-slate-200 rounded-lg transition-colors cursor-pointer">
              Liaison Nodes
            </button>
          </div>

          {/* Action Button */}
          <button 
            onClick={() => handleScrollTo('scheduler')}
            className="bg-slate-900 hover:bg-slate-850 text-slate-200 text-[10px] font-bold px-4 py-2.5 rounded-xl border border-slate-800 hover:border-slate-700 transition-all cursor-pointer flex items-center gap-2 uppercase tracking-wider"
          >
            <Icons.Calendar className="w-4 h-4 text-indigo-400" />
            Book Advisory
          </button>
        </div>
      </nav>

      {/* Modern System Log Updates Ticker */}
      <div className="bg-[#090b14] border-b border-slate-900 px-6 py-2.5 text-[10.5px] text-slate-400 font-medium font-mono">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          <span className="flex items-center gap-1 bg-indigo-955 text-indigo-400 border border-indigo-900/30 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider shrink-0 font-mono">
            SYSTEM LOG
          </span>
          <div className="animate-marquee whitespace-nowrap text-slate-400 tracking-wide flex gap-12">
            <span>• Compliance advisory engine v2.0 active. Incentives calculated based on CG Industrial Policy 2024-30 guidelines.</span>
            <span>• Mapped clearance timelines verified under Right to Services Act: CTE (45-day cap) / CTO (30-day cap).</span>
            <span>• Integrated real-time compliance database nodes sync for 12 state-level line departments.</span>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-6 py-12 space-y-24">
        
        {/* HERO SECTION */}
        <section id="hero" className="text-center lg:text-left space-y-6 pt-6">
          <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-400 bg-indigo-950/20 border border-indigo-900/30 px-3.5 py-1.5 rounded-full font-mono">
            🚀 Industrial Advisory & Compliance Platform
          </span>
          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-tight">
            Establish Compliant Operations <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent">
              In Central India. Without Friction.
            </span>
          </h1>
          <p className="text-slate-400 text-sm md:text-base leading-relaxed max-w-3xl">
            INDUSCLEAR de-risks your industrial expansion in Chhattisgarh. We provide automated statutory clearance mapping (CTE/CTO), spatial zoning assessments, and government subsidy calculations to ensure rapid setup and maximum financial returns.
          </p>
          <div className="pt-4 flex flex-wrap gap-4 justify-center lg:justify-start">
            <button
              onClick={() => handleScrollTo('calculator')}
              className="bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold px-6 py-3.5 rounded-xl shadow-lg hover:shadow-indigo-900/40 transition-all cursor-pointer flex items-center gap-2 uppercase tracking-wider"
            >
              <Icons.Activity className="w-4 h-4" /> Start Clearance Calculator
            </button>
            <button
              onClick={() => handleScrollTo('scheduler')}
              className="bg-slate-900 hover:bg-slate-800 text-slate-202 text-xs font-bold px-6 py-3.5 rounded-xl border border-slate-800 transition-all cursor-pointer flex items-center gap-2 uppercase tracking-wider"
            >
              <Icons.Calendar className="w-4 h-4 text-emerald-400" /> Book Consult Session
            </button>
          </div>

          {/* Quick Stats Highlights */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-12">
            {[
              { value: '136+ APIs', label: 'Regulatory Mappings', desc: 'Line department services mapped', color: 'text-indigo-400', border: 'border-indigo-950/40' },
              { value: '18.5 Days', label: 'Average Timeline', desc: 'CTE / CTO audit durations', color: 'text-emerald-400', border: 'border-emerald-950/40' },
              { value: '₹500 Cr+', label: 'Projects Evaluated', desc: 'Mega, large & SME portfolios', color: 'text-amber-400', border: 'border-amber-955/40' },
              { value: '100% SLA', label: 'Liaison Compliance', desc: 'Guaranteed clearance mapping accuracy', color: 'text-violet-400', border: 'border-violet-955/40' }
            ].map((stat, i) => (
              <div key={i} className={`bg-[#080f1d] border ${stat.border} rounded-2xl p-5 shadow-xl relative overflow-hidden group hover:border-slate-800 transition-colors`}>
                <div className="absolute right-0 top-0 w-16 h-16 bg-slate-850/20 rounded-full blur-xl group-hover:scale-150 transition-all"></div>
                <span className={`text-xl md:text-2xl font-black font-mono block ${stat.color}`}>{stat.value}</span>
                <span className="text-xs font-bold text-white block mt-2">{stat.label}</span>
                <span className="text-[10px] text-slate-500 block mt-1 font-normal leading-normal">{stat.desc}</span>
              </div>
            ))}
          </div>
        </section>

        {/* INTERACTIVE CLEARANCES CALCULATOR SECTION */}
        <section id="calculator" className="space-y-6 scroll-mt-20">
          <div className="border-b border-slate-900 pb-5">
            <h2 className="text-xl md:text-2xl font-extrabold text-white flex items-center gap-2">
              <span className="w-1.5 h-6 bg-indigo-500 rounded-full"></span>
              Interactive Clearances Calculator
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-3xl">
              Configure your proposed investment metrics and utilities load to instantly evaluate and checklist mandatory clearances (CTE/CTO), statutory files, and state optimization grants.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Form */}
            <div className="lg:col-span-4">
              <ConfigurationWizard 
                formData={formData} 
                onChange={handleChange} 
                onSubmit={handleEvaluateSubmit} 
              />
            </div>

            {/* Right Results Dashboard */}
            <div id="calculator-results" className="lg:col-span-8 space-y-8 scroll-mt-24">
              <ComplianceDashboard 
                formData={formData}
                results={results}
                completedIds={completedIds}
                toggleComplete={toggleComplete}
                onScheduleAdvisory={() => handleScrollTo('scheduler')}
                onDownloadCAF={handleDownloadCAF}
              />

              {results && (
                <DocumentAssembler formData={formData} results={results} />
              )}
            </div>
          </div>
        </section>

        {/* POLICY MATRIX SECTION */}
        <section id="subsidies" className="space-y-8 scroll-mt-20">
          <div className="border-b border-slate-900 pb-5">
            <h2 className="text-xl md:text-2xl font-extrabold text-white flex items-center gap-2">
              <span className="w-1.5 h-6 bg-indigo-500 rounded-full"></span>
              Chhattisgarh State Industrial Incentives Matrix
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-3xl">
              Incentives are optimized based on geographical blocks (A, B, C, D) and sector priorities. Look up percentages for FCI grants, SGST refunds, and electricity waivers.
            </p>
          </div>

          {/* District Classification Blocks */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-1.5 h-4 bg-amber-500 rounded-full"></span>
              District Classification Blocks
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              {[
                { block: 'A', name: 'Developed Zone', districts: 'Raipur, Durg', desc: 'Focus on advanced manufacturing and IT/Data services. Optimal logistics.' },
                { block: 'B', name: 'Moderately Developed', districts: 'Bilaspur, Korba, Raigarh, Janjgir-Champa', desc: 'High mineral density and steel/metallurgy industrial zones.' },
                { block: 'C', name: 'Backward Zone', districts: 'Rajnandgaon, Dhamtari, Mahasamund, Balod, Bemetara, etc.', desc: 'Enhanced capital grants and utility waivers.' },
                { block: 'D', name: 'Most Backward / Tribal', districts: 'Bastar, Dantewada, Kanker, Sarguja, Korea, Bijapur, etc.', desc: 'Maximum available subsidies and land lease rebates.' }
              ].map((b, idx) => (
                <div key={idx} className="bg-[#080f1d] border border-slate-900 rounded-2xl p-4.5 space-y-2 relative overflow-hidden group">
                  <div className="absolute right-0 top-0 w-12 h-12 bg-slate-800/10 rounded-full blur-lg group-hover:scale-150 transition-all pointer-events-none"></div>
                  <div className="flex justify-between items-center">
                    <span className="text-base font-black font-mono text-amber-400">Block {b.block}</span>
                    <span className="text-[9px] uppercase font-bold bg-amber-955/20 border border-amber-900/30 px-2 py-0.5 rounded text-amber-300">{b.name}</span>
                  </div>
                  <p className="text-white font-bold text-[11px]">Districts: <span className="text-slate-350 font-normal">{b.districts}</span></p>
                  <p className="text-[10px] text-slate-500 leading-relaxed mt-1 font-normal">{b.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Fixed Capital Investment (FCI) Subsidies Matrix */}
          <div className="bg-[#080f1d] border border-slate-900 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Icons.Table className="w-4 h-4 text-indigo-400" /> FCI Subsidy Percentage Grids
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs divide-y divide-slate-850">
                <thead>
                  <tr className="text-slate-450 uppercase font-bold text-[10px] tracking-wider">
                    <th className="py-3.5 px-4">Enterprise Scale</th>
                    <th className="py-3.5 px-4 text-amber-405">Block A</th>
                    <th className="py-3.5 px-4 text-amber-405">Block B</th>
                    <th className="py-3.5 px-4 text-amber-405">Block C</th>
                    <th className="py-3.5 px-4 text-amber-405">Block D</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900 font-medium text-slate-300">
                  <tr className="hover:bg-slate-900/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white">Micro Enterprise (&lt; ₹25 Lakhs FCI)</td>
                    <td className="py-3.5 px-4">30% of FCI</td>
                    <td className="py-3.5 px-4">40% of FCI</td>
                    <td className="py-3.5 px-4">50% of FCI</td>
                    <td className="py-3.5 px-4">60% of FCI</td>
                  </tr>
                  <tr className="hover:bg-slate-900/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white">Small Enterprise (₹25L - ₹5 Cr FCI)</td>
                    <td className="py-3.5 px-4">25% of FCI</td>
                    <td className="py-3.5 px-4">35% of FCI</td>
                    <td className="py-3.5 px-4">45% of FCI</td>
                    <td className="py-3.5 px-4">55% of FCI</td>
                  </tr>
                  <tr className="hover:bg-slate-900/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white">Medium Enterprise (₹5 Cr - ₹10 Cr FCI)</td>
                    <td className="py-3.5 px-4">20% of FCI</td>
                    <td className="py-3.5 px-4">30% of FCI</td>
                    <td className="py-3.5 px-4">40% of FCI</td>
                    <td className="py-3.5 px-4">50% of FCI</td>
                  </tr>
                  <tr className="hover:bg-slate-900/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white">Large & Mega Enterprise (&gt; ₹10 Cr FCI)</td>
                    <td className="py-3.5 px-4 text-slate-500 italic">Liaison Board Review</td>
                    <td className="py-3.5 px-4">20% of FCI</td>
                    <td className="py-3.5 px-4">30% of FCI</td>
                    <td className="py-3.5 px-4">40% of FCI</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Subsidies, Grants & Logistics parameters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Interest Grants',
                desc: 'Reimbursement of 50% to 75% on term loans from commercial banks for 5-7 years, capped at ₹10 Lakhs to ₹35 Lakhs annually based on Block classification.',
                icon: 'Coins',
                color: 'text-amber-400'
              },
              {
                title: 'Export Logistics Rebate',
                desc: 'Reimbursement of up to 50% on freight costs of moving finished goods from dry inland ports in Chhattisgarh to international sea docks. Capped at ₹10 Lakhs annually.',
                icon: 'Globe2',
                color: 'text-cyan-400'
              },
              {
                title: 'Rojgaar Anudan Scheme',
                desc: 'Direct state employment grant providing ₹5,000 (standard) or ₹10,000 (female/SC/ST) per local employee per month for 3 years, encouraging regional staff recruitment.',
                icon: 'Users2',
                color: 'text-emerald-400'
              }
            ].map((item, idx) => {
              const ItemIcon = Icons[item.icon];
              return (
                <div key={idx} className="bg-[#080f1d] border border-slate-900 rounded-2xl p-5 shadow-xl space-y-3.5 hover:border-slate-800 transition-colors">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center bg-slate-950 border border-slate-850 ${item.color}`}>
                    {ItemIcon && <ItemIcon className="w-4.5 h-4.5" />}
                  </div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">{item.title}</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed font-normal">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* GUIDELINES & MANUALS DOWNLOAD SECTION */}
        <section id="documents" className="space-y-8 scroll-mt-20">
          <div className="border-b border-slate-900 pb-5">
            <h2 className="text-xl md:text-2xl font-extrabold text-white flex items-center gap-2">
              <span className="w-1.5 h-6 bg-indigo-500 rounded-full"></span>
              Guidelines & Policy Downloads
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-3xl">
              Review official instruction booklets, compliance acts, and clearance manuals required to structure your legal submissions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                name: 'Chhattisgarh Industrial Development Policy 2024-30 Manual',
                desc: 'Official handbook defining developed/backward blocks classifications, thrust incentives, and capital FCI grants.',
                size: '2.4 MB',
                format: 'PDF Guide'
              },
              {
                name: 'Environmental Clearance (CECB CTE/CTO) Instructions',
                desc: 'Technical procedure outlines detailing buffer zoning spacing, wastewater treatment ETP capacity parameters, and chimney heights.',
                size: '1.8 MB',
                format: 'PDF Instruction'
              },
              {
                name: 'Single Window Clearance Regulatory Act, 2002',
                desc: 'Legislative rules outlining service delivery timelines, statutory penalty systems, and escalation rules for delays.',
                size: '950 KB',
                format: 'PDF Legislative'
              },
              {
                name: 'Common Application Form (CAF) Document Assembler Checklist',
                desc: 'Preparation instructions checklist mapping site blueprints, corporate proofs, and structural stability certificates.',
                size: '1.2 MB',
                format: 'DOC Guidelines'
              }
            ].map((doc, idx) => (
              <div key={idx} className="bg-[#080f1d] border border-slate-900 rounded-2xl p-5 shadow-xl flex items-center justify-between gap-4 hover:border-slate-800 transition-colors">
                <div className="space-y-2">
                  <span className="text-[8.5px] uppercase font-bold text-indigo-400 bg-indigo-950/20 border border-indigo-900/30 px-2 py-0.5 rounded font-mono">
                    {doc.format}
                  </span>
                  <h4 className="text-xs font-bold text-white leading-snug">{doc.name}</h4>
                  <p className="text-[10px] text-slate-500 leading-normal font-normal">{doc.desc}</p>
                </div>
                <button
                  onClick={() => alert(`Mock Download: ${doc.name}`)}
                  className="bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-white border border-slate-900 p-3 rounded-xl transition-all cursor-pointer shrink-0"
                >
                  <Icons.Download className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* LIAISON PROFILE SECTION */}
        <section id="about" className="space-y-8 scroll-mt-20">
          <div className="border-b border-slate-900 pb-5">
            <h2 className="text-xl md:text-2xl font-extrabold text-white flex items-center gap-2">
              <span className="w-1.5 h-6 bg-indigo-500 rounded-full"></span>
              Liaisoning & Compliance Services
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-3xl">
              INDUSCLEAR operates as a premier private regulatory-technology and liaisoning consulting firm. We specialize in mapping clearances and optimizing incentives for corporate expansions.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Core Capabilities */}
            <div className="lg:col-span-7 bg-[#080f1d] border border-slate-900 rounded-2xl p-6 shadow-xl space-y-6">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-slate-900">
                <Icons.Zap className="w-4.5 h-4.5 text-indigo-400" /> Liaison Deliverables
              </h3>
              
              <div className="space-y-4 text-xs font-normal">
                {[
                  { title: 'Statutory Filings Setup', desc: 'Secure project registration code, Udyam numbers, and In-Principle clearances within accelerated operational timelines.' },
                  { title: 'CECB Environmental Engineering', desc: 'Coordinate waste balance logs, boundary buffers mapping, and ETP design approvals to secure rapid CTE and CTO consents.' },
                  { title: 'Utilities Connectivity Feasibility', desc: 'Coordinate high-tension grid load evaluations via CSPDCL and raw surface water allotments via Water Resources Board.' },
                  { title: 'Incentives Valuation & Claims Audit', desc: 'Audit machinery purchase ledgers and structure valuations to optimize Fixed Capital Investment (FCI) and GST refunds.' }
                ].map((cap, idx) => (
                  <div key={idx} className="flex gap-4 p-3.5 rounded-xl bg-slate-950 border border-slate-900">
                    <Icons.CheckCircle2 className="w-4.5 h-4.5 text-indigo-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-white text-xs">{cap.title}</h4>
                      <p className="text-slate-400 text-[11px] mt-1 leading-normal font-normal">{cap.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* State Departments Liaison Grid */}
            <div className="lg:col-span-5 bg-[#080f1d] border border-slate-900 rounded-2xl p-6 shadow-xl space-y-5">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 font-mono">
                  <Icons.Cpu className="w-4.5 h-4.5 text-amber-500" /> API Liaison Nodes
                </h3>
                <p className="text-[10px] text-slate-500 mt-1">Our engine compiles requirements mapped to 12 state-level line departments:</p>
              </div>
              
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                {[
                  { code: 'CECB', name: 'Environment Board' },
                  { code: 'CSIDC', name: 'Industrial Dev.' },
                  { code: 'CSPDCL', name: 'Power Utility' },
                  { code: 'TCP', name: 'Town Planning' },
                  { code: 'WRD', name: 'Water Resources' },
                  { code: 'Excise', name: 'Chemical / Spirits' },
                  { code: 'Mining', name: 'Minerals & Mines' },
                  { code: 'CHiPS', name: 'IT Promotion' },
                  { code: 'Labor', name: 'Factories Reg.' },
                  { code: 'Revenue', name: 'Land Division' },
                  { code: 'Boiler', name: 'Steam Operations' },
                  { code: 'Fire', name: 'Safety Directorate' }
                ].map((dept, idx) => (
                  <div key={idx} className="p-2.5 bg-slate-950 border border-slate-900 rounded-xl flex items-center gap-2">
                    <span className="font-mono text-indigo-400 font-bold bg-indigo-950/20 px-1 rounded border border-indigo-900/30 text-[9px]">{dept.code}</span>
                    <span className="text-slate-350 font-medium truncate font-sans">{dept.name}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </section>

        {/* BOOK ADVISORY CONSULTATION SECTION */}
        <section id="scheduler" className="scroll-mt-20">
          <AdvisoryScheduler />
        </section>

      </div>

      {/* Global Page Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-12 text-center text-xs text-slate-500 shadow-inner mt-24">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p>© {new Date().getFullYear()} INDUSCLEAR. Private regulatory consulting and advisory services.</p>
          <div className="flex gap-6 text-[11px] font-bold">
            <a href="https://oneclick.cgstate.gov.in" target="_blank" rel="noreferrer" className="hover:text-white text-slate-500 transition-colors">Chhattisgarh Single Window</a>
            <a href="https://envis.nic.in" target="_blank" rel="noreferrer" className="hover:text-white text-slate-500 transition-colors">CECB Environment</a>
          </div>
        </div>
      </footer>

      {/* Floating Chat Assistant (Apex AI Pilot) */}
      <div className="fixed bottom-6 right-6 z-50">
        {!isChatOpen ? (
          <button
            onClick={() => {
              setIsChatOpen(true);
              if (chatMessages.length === 0) {
                setChatMessages([
                  {
                    sender: 'bot',
                    text: "Hello! I am the IndusClear AI Pilot. I can guide you through Chhattisgarh's industrial zoning rules, CTE/CTO liaisoning timelines, and subsidy calculations. How can I help you optimize your expansion today?",
                    options: [
                      "What are the Policy Blocks (A, B, C, D)?",
                      "Liaison timelines for CTE/CTO?",
                      "FCI subsidy eligibility?",
                      "What is a Thrust Sector?",
                      "Consult an Advisory Partner"
                    ]
                  }
                ]);
              }
            }}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold px-4.5 py-3.5 rounded-full shadow-2xl shadow-indigo-950/60 hover:shadow-indigo-900/80 transition-all transform hover:scale-105 active:scale-95 cursor-pointer text-xs uppercase tracking-wider font-mono border border-indigo-500/20"
          >
            <Icons.Cpu className="w-5 h-5 text-emerald-400" />
            <span>AI Assistant</span>
          </button>
        ) : (
          <div className="bg-slate-950 border border-slate-900 w-80 md:w-96 h-[480px] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-slideUp">
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 p-4 border-b border-slate-900 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-900/40 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <Icons.Bot className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="font-bold text-white text-xs block leading-tight">IndusClear AI Pilot</span>
                  <span className="text-[9px] text-emerald-400 font-semibold uppercase tracking-wider flex items-center gap-1 mt-0.5 font-mono">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span> Advisory Pilot
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsChatOpen(false)}
                className="text-slate-400 hover:text-white p-1 hover:bg-slate-900 rounded-lg cursor-pointer transition-colors border border-slate-900"
              >
                <Icons.Minimize2 className="w-4 h-4" />
              </button>
            </div>

            {/* Message Pane */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-[11px] scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} space-y-1.5`}>
                  <div className={`max-w-[85%] p-3 rounded-2xl leading-relaxed whitespace-pre-line ${
                    msg.sender === 'user'
                      ? 'bg-indigo-650 text-white rounded-tr-none font-medium shadow-md shadow-indigo-950/20'
                      : 'bg-slate-900 border border-slate-900 text-slate-350 rounded-tl-none'
                  }`}>
                    {msg.text}
                  </div>
                  
                  {msg.options && (
                    <div className="flex flex-wrap gap-1.5 pt-1.5 max-w-[95%]">
                      {msg.options.map((opt, oIdx) => (
                        <button
                          key={oIdx}
                          onClick={() => {
                            if (opt === "Consult an Advisory Partner") {
                              setIsChatOpen(false);
                              handleScrollTo('scheduler');
                            } else {
                              handleSendMessage(opt);
                            }
                          }}
                          className="bg-slate-900 border border-slate-900 hover:border-slate-800 hover:bg-slate-850 text-slate-400 hover:text-slate-200 px-2.5 py-1 rounded-lg transition-all text-[10px] text-left cursor-pointer"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              
              {isTyping && (
                <div className="flex items-center gap-1.5 text-slate-500 p-2.5 bg-slate-900 border border-slate-900 rounded-xl w-fit rounded-tl-none animate-pulse">
                  <Icons.Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                  <span className="font-mono text-[9.5px]">Synthesizing...</span>
                </div>
              )}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (chatInput.trim()) {
                  handleSendMessage(chatInput.trim());
                  setChatInput('');
                }
              }}
              className="p-3 bg-slate-955 border-t border-slate-900 flex gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask query (e.g., Block D, CTE)..."
                className="flex-1 bg-[#050915] border border-slate-900 focus:border-indigo-500 focus:outline-none px-3.5 py-2.5 rounded-xl text-slate-200 text-xs placeholder:text-slate-700 font-medium"
              />
              <button
                type="submit"
                className="bg-indigo-650 hover:bg-indigo-600 text-white p-2.5 rounded-xl transition-all cursor-pointer shadow-md active:scale-95"
              >
                <Icons.Send className="w-4 h-4 stroke-[2.5]" />
              </button>
            </form>
          </div>
        )}
      </div>

    </div>
  );
}
