"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Save, Rocket, Image as ImageIcon, Upload, 
  Plus, Trash2, Edit2, Info, ChevronDown,
  Clock, Target, CheckCircle2, XCircle,
  Eye, FileText, Globe, Zap, HelpCircle,
  ExternalLink, Paperclip, X
} from 'lucide-react';

export function AdminCreateTest() {
  const [sections, setSections] = useState([
    { name: 'General Studies', questions: 75, marks: 112.5, duration: '01:07:30' },
    { name: 'Aptitude & Mental Ability', questions: 50, marks: 75, duration: '00:45:00' },
    { name: 'General Tamil', questions: 40, marks: 60, duration: '00:36:00' },
    { name: 'Current Affairs', questions: 35, marks: 52.5, duration: '00:31:30' },
  ]);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Create New Test" breadcrumbs={['Dashboard', 'Tests', 'Create Test']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Create New Test</h2>
            <p className="text-gray-500 font-medium">Create a new test with questions and configure settings.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Save className="w-4 h-4 text-gray-400" />
                Save as Draft
             </button>
             <button className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
                <Rocket className="w-4 h-4" />
                Publish Test
             </button>
          </div>
        </div>

        <div className="flex gap-8">
          <div className="flex-1 min-w-0 space-y-8">
             {/* Step 1: Test Information */}
             <section className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                   <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-black">1</div>
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Test Information</h3>
                </div>

                <div className="grid grid-cols-2 gap-6 mb-6">
                   <div className="space-y-2">
                      <div className="flex justify-between">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Test Title <span className="text-rose-500">*</span></label>
                         <span className="text-[9px] text-gray-300 font-bold">26/100</span>
                      </div>
                      <input 
                         type="text" 
                         defaultValue="TNPSC Group 4 Full Test 02"
                         className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Category <span className="text-rose-500">*</span></label>
                      <div className="relative">
                         <select className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none">
                            <option>TNPSC Group 4</option>
                         </select>
                         <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                      </div>
                   </div>
                </div>

                <div className="grid grid-cols-3 gap-8">
                   <div className="col-span-2 space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Description</label>
                      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-blue-500/10 focus-within:border-blue-500 transition-all">
                         <div className="px-4 py-2 bg-gray-50/50 border-b border-gray-100 flex items-center gap-4 text-gray-400">
                            <span className="text-xs font-bold text-gray-600 flex items-center gap-1 cursor-pointer">Normal <ChevronDown size={12} /></span>
                            <div className="h-4 w-px bg-gray-200 mx-2" />
                            <button className="hover:text-gray-900 transition-colors font-serif font-bold">B</button>
                            <button className="hover:text-gray-900 transition-colors italic">I</button>
                            <button className="hover:text-gray-900 transition-colors underline">U</button>
                            <button className="hover:text-gray-900 transition-colors line-through">S</button>
                         </div>
                         <textarea 
                            rows={6}
                            placeholder="Full length test covering all sections as per the latest pattern."
                            className="w-full px-4 py-4 bg-transparent border-none text-sm font-bold text-gray-900 focus:ring-0 resize-none"
                         />
                         <div className="px-4 py-2 flex justify-end">
                            <span className="text-[9px] text-gray-300 font-bold">63/500</span>
                         </div>
                      </div>
                   </div>
                   <div className="col-span-1 space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-center block">Test Thumbnail</label>
                      <div className="border-2 border-dashed border-gray-100 rounded-3xl p-8 flex flex-col items-center justify-center gap-4 bg-gray-50/30 hover:bg-gray-50 hover:border-blue-200 transition-all cursor-pointer group h-[220px]">
                         <div className="p-4 bg-white rounded-2xl shadow-sm text-gray-400 group-hover:scale-110 group-hover:text-blue-500 transition-all">
                            <ImageIcon size={32} strokeWidth={1.5} />
                         </div>
                         <div className="text-center">
                            <p className="text-[10px] font-black text-gray-900 uppercase tracking-widest mb-1">Upload Image</p>
                            <p className="text-[8px] text-gray-400 font-bold uppercase tracking-tighter leading-relaxed">or drag and drop</p>
                         </div>
                         <p className="text-[8px] text-gray-300 font-bold text-center uppercase tracking-tighter leading-relaxed px-4">Recommended size: 1200x800px (16:9) JPG, PNG up to 2MB</p>
                      </div>
                   </div>
                </div>
             </section>

             {/* Step 2: Test Configuration */}
             <section className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                   <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-black">2</div>
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Test Configuration</h3>
                </div>

                <div className="grid grid-cols-4 gap-6 mb-8">
                   <ConfigInput label="Total Questions" value="200" required />
                   <ConfigInput label="Total Marks" value="300" required />
                   <ConfigInput label="Duration" value="03 : 00 : 00" required icon={<Clock size={16} />} />
                   <ConfigInput label="Negative Marking" value="0.25" />
                   <ConfigInput label="Passing Marks (%)" value="40" />
                   <ConfigSelect label="Attempts Allowed" options={['1', '2', '3', 'Unlimited']} />
                   <ConfigSelect label="Difficulty Level" options={['Moderate', 'Easy', 'Hard']} dotColor="bg-purple-500" />
                   <ConfigSelect label="Language" options={['English', 'Tamil', 'Hindi']} />
                </div>

                <div className="grid grid-cols-2 gap-8 pt-8 border-t border-gray-50">
                   <ToggleOption title="Show Results Immediately" desc="Users can view results after submission" active />
                   <ToggleOption title="Shuffle Questions" desc="Questions will be shuffled for each attempt" active />
                   <ToggleOption title="Shuffle Options" desc="Options will be shuffled for each question" active />
                   <ToggleOption title="Show Solutions" desc="Show explanations for answers" active />
                </div>
             </section>

             {/* Step 3: Section & Syllabus */}
             <section className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                   <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-black">3</div>
                      <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Section & Syllabus</h3>
                   </div>
                   <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-700 hover:bg-gray-100 transition-all">
                      <Plus className="w-4 h-4" />
                      Add Section
                   </button>
                </div>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-6">Add sections to organize questions in the test.</p>

                <div className="overflow-hidden rounded-2xl border border-gray-50">
                   <table className="w-full text-sm text-left">
                      <thead className="text-[9px] text-gray-400 uppercase tracking-widest font-black bg-gray-50/50 border-b border-gray-50">
                         <tr>
                            <th className="px-6 py-4">Section Name</th>
                            <th className="px-6 py-4 text-center">Questions</th>
                            <th className="px-6 py-4 text-center">Marks</th>
                            <th className="px-6 py-4 text-center">Duration</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                         {sections.map((section, idx) => (
                            <tr key={idx} className="hover:bg-gray-50/30 transition-colors">
                               <td className="px-6 py-4 font-black text-gray-900 uppercase tracking-tighter">{section.name}</td>
                               <td className="px-6 py-4 text-center font-bold text-gray-600">{section.questions}</td>
                               <td className="px-6 py-4 text-center font-bold text-gray-600">{section.marks}</td>
                               <td className="px-6 py-4 text-center font-bold text-gray-600">{section.duration}</td>
                               <td className="px-6 py-4 text-right">
                                  <div className="flex items-center justify-end gap-2">
                                     <button className="p-2 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Edit2 size={14} /></button>
                                     <button className="p-2 text-gray-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"><Trash2 size={14} /></button>
                                  </div>
                               </td>
                            </tr>
                         ))}
                         <tr className="bg-gray-50/20 font-black">
                            <td className="px-6 py-4 text-gray-900 uppercase tracking-tighter">Total</td>
                            <td className="px-6 py-4 text-center">200</td>
                            <td className="px-6 py-4 text-center">300</td>
                            <td className="px-6 py-4 text-center uppercase tracking-tighter">03:00:00</td>
                            <td className="px-6 py-4"></td>
                         </tr>
                      </tbody>
                   </table>
                </div>
             </section>
          </div>

          {/* Right Sidebar */}
          <div className="w-80 shrink-0 space-y-6">
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Test Status</h3>
                <div className="space-y-6">
                   <StatusOption title="Draft" sub="Test is in draft mode" active icon={<div className="w-2.5 h-2.5 rounded-full bg-blue-600 shadow-[0_0_0_4px_rgba(37,99,235,0.1)]" />} />
                   <StatusOption title="Published" sub="Test is live and visible to users" icon={<div className="w-2.5 h-2.5 rounded-full border border-gray-200" />} />
                   <StatusOption title="Scheduled" sub="Schedule test for future publishing" icon={<div className="w-2.5 h-2.5 rounded-full border border-gray-200" />} />
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Test Visibility</h3>
                <div className="space-y-6">
                   <StatusOption title="Public" sub="Visible to all eligible users" active icon={<div className="w-2.5 h-2.5 rounded-full bg-blue-600 shadow-[0_0_0_4px_rgba(37,99,235,0.1)]" />} />
                   <StatusOption title="Restricted" sub="Only specific users can access" icon={<div className="w-2.5 h-2.5 rounded-full border border-gray-200" />} />
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Tags</h3>
                <div className="space-y-4">
                   <div className="relative">
                      <input 
                         type="text" 
                         placeholder="Add tags..." 
                         className="w-full pl-4 pr-10 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 transition-all"
                      />
                      <Plus className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                   </div>
                   <div className="flex flex-wrap gap-2">
                      <Tag label="TNPSC" />
                      <Tag label="Group 4" />
                      <Tag label="Full Test" />
                   </div>
                </div>
             </div>

             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Attachments (Optional)</h3>
                <div className="border-2 border-dashed border-gray-100 rounded-2xl p-6 flex flex-col items-center justify-center gap-3 bg-gray-50/30 hover:bg-gray-50 hover:border-blue-200 transition-all cursor-pointer group">
                   <div className="p-3 bg-white rounded-xl shadow-sm text-gray-400 group-hover:scale-110 group-hover:text-blue-500 transition-all">
                      <Paperclip size={20} />
                   </div>
                   <div className="text-center">
                      <p className="text-[10px] font-black text-gray-900 uppercase tracking-widest mb-1">Upload Files</p>
                      <p className="text-[8px] text-gray-400 font-bold uppercase tracking-tighter">PDF, DOC, DOCX up to 10MB</p>
                   </div>
                </div>
             </div>

             <div className="bg-blue-600 p-8 rounded-3xl shadow-xl shadow-blue-100 relative overflow-hidden group">
                <div className="relative z-10">
                   <div className="p-3 bg-white/10 rounded-2xl w-fit mb-6">
                      <HelpCircle size={20} className="text-white" />
                   </div>
                   <h4 className="text-white font-black text-lg uppercase tracking-tighter mb-2">Need Help?</h4>
                   <p className="text-blue-100 text-[10px] font-medium leading-relaxed mb-8 uppercase tracking-widest">Learn how to create effective tests and configure advanced settings.</p>
                   <button className="w-full py-3 bg-white text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-50 transition-all flex items-center justify-center gap-2 shadow-lg shadow-black/10">
                      View Documentation <ExternalLink size={14} />
                   </button>
                </div>
                <Zap className="absolute -bottom-6 -right-6 w-32 h-32 text-white/5 group-hover:scale-110 transition-transform" />
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function ConfigInput({ label, value, required, icon }: any) {
   return (
      <div className="space-y-2">
         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{label} {required && <span className="text-rose-500">*</span>}</label>
         <div className="relative">
            <input 
               type="text" 
               defaultValue={value}
               className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
            />
            {icon && <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">{icon}</div>}
         </div>
      </div>
   );
}

function ConfigSelect({ label, options, dotColor }: any) {
   return (
      <div className="space-y-2">
         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{label}</label>
         <div className="relative">
            {dotColor && <div className={`absolute left-4 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full ${dotColor}`} />}
            <select className={`w-full ${dotColor ? 'pl-8' : 'pl-4'} pr-10 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none uppercase tracking-tighter`}>
               {options.map((opt: string) => <option key={opt}>{opt}</option>)}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
         </div>
      </div>
   );
}

function ToggleOption({ title, desc, active }: any) {
   return (
      <div className="flex items-center justify-between group">
         <div className="flex-1">
            <p className="text-[11px] font-black text-gray-900 uppercase tracking-widest mb-0.5">{title}</p>
            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest leading-none">{desc}</p>
         </div>
         <button className={`w-10 h-5 rounded-full relative transition-all ${active ? 'bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.3)]' : 'bg-gray-200'}`}>
            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${active ? 'left-6' : 'left-1'}`} />
         </button>
      </div>
   );
}

function StatusOption({ title, sub, active, icon }: any) {
   return (
      <div className={`flex items-start gap-4 p-4 rounded-2xl border transition-all cursor-pointer group ${
         active ? 'bg-blue-50/50 border-blue-100 shadow-sm' : 'bg-white border-transparent hover:bg-gray-50'
      }`}>
         <div className="mt-1 transition-transform group-hover:scale-110">
            {icon}
         </div>
         <div className="flex-1">
            <p className={`text-[11px] font-black uppercase tracking-widest leading-none mb-1 ${active ? 'text-blue-600' : 'text-gray-900'}`}>{title}</p>
            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest leading-none">{sub}</p>
         </div>
      </div>
   );
}

function Tag({ label }: { label: string }) {
   return (
      <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded-xl border border-blue-100 group">
         {label}
         <X size={12} className="text-blue-300 hover:text-blue-600 cursor-pointer" />
      </span>
   );
}
