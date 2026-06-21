import React, { useState } from 'react';
import * as Icons from 'lucide-react';

const ADVISORS = [
  { id: 1, name: 'S. K. Mishra', role: 'Senior Environmental Partner', dept: 'Ex-CECB Advisor & Member Secretary', availability: 'Mon, Wed, Fri' },
  { id: 2, name: 'Anita Verma', role: 'Industrial Subsidies Partner', dept: 'Ex-CSIDC General Manager', availability: 'Tue, Thu' },
  { id: 3, name: 'R. Sen', role: 'Structural Zoning Partner', dept: 'Ex-Fire Safety Directorate Inspector', availability: 'Mon, Tue, Thu' }
];

const SLOTS = [
  '10:00 AM - 10:45 AM',
  '11:30 AM - 12:15 PM',
  '02:00 PM - 02:45 PM',
  '03:30 PM - 04:15 PM'
];

export default function AdvisoryScheduler() {
  const [selectedAdvisor, setSelectedAdvisor] = useState(1);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [contact, setContact] = useState({ name: '', email: '', phone: '' });

  const handleInputChange = (e) => {
    setContact({ ...contact, [e.target.name]: e.target.value });
  };

  const handleBook = (e) => {
    e.preventDefault();
    if (!date || !selectedSlot) {
      alert('Please select both a date and an available slot.');
      return;
    }
    setSubmitted(true);
  };

  const advisorDetails = ADVISORS.find(a => a.id === selectedAdvisor);

  return (
    <div id="scheduler" className="bg-[#080f1d] border border-slate-900 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden text-xs text-slate-200">
      {/* Glow effect */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none"></div>

      <div className="border-b border-slate-900 pb-5 mb-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Icons.CalendarRange className="w-5 h-5 text-indigo-400" />
          Schedule Advisory Consultation
        </h3>
        <p className="text-[11px] text-slate-500 mt-1 font-medium font-mono uppercase tracking-wider">
          Book a 1-on-1 virtual compliance review with our senior liaison partners.
        </p>
      </div>

      {submitted ? (
        <div className="py-8 text-center space-y-5 max-w-lg mx-auto">
          <div className="w-16 h-16 bg-emerald-950/20 border border-emerald-900/30 rounded-full flex items-center justify-center mx-auto text-emerald-400 shadow-lg">
            <Icons.CheckCircle className="w-8 h-8" />
          </div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Consultation Booked Successfully!</h4>
          <p className="text-slate-400 leading-relaxed text-xs">
            Your appointment with Partner <span className="text-indigo-400 font-bold">{advisorDetails?.name}</span> has been confirmed for <span className="text-white font-bold font-mono bg-slate-950 border border-slate-900 px-2 py-0.5 rounded">{date}</span> at <span className="text-white font-bold font-mono bg-slate-950 border border-slate-900 px-2 py-0.5 rounded">{selectedSlot}</span>.
          </p>
          <p className="text-[10.5px] text-slate-500 font-mono">
            A secure meeting link has been sent to {contact.email}.
          </p>
          <div className="pt-4">
            <button 
              onClick={() => {
                setSubmitted(false);
                setDate('');
                setSelectedSlot('');
                setNotes('');
                setContact({ name: '', email: '', phone: '' });
              }}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-6 py-2.5 rounded-xl cursor-pointer transition-all shadow-lg hover:shadow-indigo-900/20 uppercase tracking-wider font-mono"
            >
              Book Another Session
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleBook} className="space-y-6 text-[11px]">
          
          {/* Step 1: Expert Partner Selection */}
          <div>
            <label className="block font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-1.5 font-mono text-[9px]">
              <Icons.UserCheck className="w-4 h-4 text-indigo-400" /> Select Partner Advisor
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {ADVISORS.map((advisor) => (
                <div 
                  key={advisor.id}
                  onClick={() => setSelectedAdvisor(advisor.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all space-y-1 text-left ${
                    selectedAdvisor === advisor.id 
                      ? 'border-indigo-500 bg-indigo-950/20 shadow-lg shadow-indigo-950/10' 
                      : 'border-slate-900 bg-slate-950 hover:border-slate-800'
                  }`}
                >
                  <span className="font-bold text-slate-105 block text-xs">{advisor.name}</span>
                  <span className="text-[9.5px] text-slate-450 block leading-tight font-medium mt-0.5">{advisor.role}</span>
                  <span className="text-[9px] text-slate-550 block italic font-semibold">{advisor.dept}</span>
                  <span className="text-[8.5px] font-bold text-indigo-400 bg-indigo-950/20 border border-indigo-900/30 px-1.5 py-0.5 rounded block w-fit mt-2.5 font-mono uppercase">
                    {advisor.availability}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Step 2: Date & Slot Pickers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1.5 font-mono text-[9px]">
                <Icons.Calendar className="w-3.5 h-3.5 text-indigo-400" /> Select Target Date
              </label>
              <input 
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-3 bg-slate-950 border border-slate-900 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-200 font-mono cursor-pointer font-medium"
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>

            <div>
              <label className="block font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1.5 font-mono text-[9px]">
                <Icons.Clock className="w-3.5 h-3.5 text-indigo-400" /> Select Time Slot
              </label>
              <div className="relative">
                <select 
                  value={selectedSlot}
                  onChange={(e) => setSelectedSlot(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-900 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-200 appearance-none cursor-pointer font-medium font-mono text-[10.5px]"
                  required
                >
                  <option value="">Select Time Slot</option>
                  {SLOTS.map((s, idx) => (
                    <option key={idx} value={s}>{s}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-550">
                  <Icons.ChevronDown className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>

          {/* Step 3: Contact & Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block font-bold text-slate-505 uppercase tracking-widest mb-2 font-mono text-[9.5px]">Your Name</label>
              <input 
                type="text" 
                name="name" 
                value={contact.name} 
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-slate-950 border border-slate-900 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-200 font-medium" 
                placeholder="e.g., Vikram Singh" 
                required 
              />
            </div>
            <div>
              <label className="block font-bold text-slate-505 uppercase tracking-widest mb-2 font-mono text-[9.5px]">Corporate Email</label>
              <input 
                type="email" 
                name="email" 
                value={contact.email} 
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-slate-950 border border-slate-900 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-200 font-mono font-medium" 
                placeholder="vsingh@steelcorp.co.in" 
                required 
              />
            </div>
            <div>
              <label className="block font-bold text-slate-505 uppercase tracking-widest mb-2 font-mono text-[9.5px]">Mobile Number</label>
              <input 
                type="tel" 
                name="phone" 
                value={contact.phone} 
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-slate-950 border border-slate-900 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-200 font-mono font-medium" 
                placeholder="+91 98765 43210" 
                required 
              />
            </div>
          </div>

          {/* Step 4: Notes */}
          <div>
            <label className="block font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1.5 font-mono text-[9px]">
              <Icons.FileText className="w-3.5 h-3.5 text-indigo-400" /> Special Instructions / Bottlenecks
            </label>
            <textarea 
              rows="3"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-4 py-3 bg-slate-950 border border-slate-900 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-200 placeholder:text-slate-800 font-normal leading-relaxed text-xs" 
              placeholder="e.g. Utility connection delays, CECB air scrubber feasibility, special incentives query."
            ></textarea>
          </div>

          {/* Submit */}
          <div className="flex justify-end pt-3">
            <button 
              type="submit" 
              className="w-full md:w-auto bg-gradient-to-r from-indigo-600 to-indigo-550 hover:from-indigo-550 hover:to-indigo-500 text-white font-extrabold px-8 py-3 rounded-xl shadow-lg hover:shadow-indigo-900/30 transition-all transform active:scale-95 cursor-pointer uppercase tracking-wider font-mono text-[10px]"
            >
              Confirm Appointment Slot
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
