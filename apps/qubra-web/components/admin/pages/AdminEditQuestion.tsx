"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  ChevronLeft, Save, Info, ChevronDown, 
  Trash2, Plus, Edit2, CheckCircle2, 
  Layers, Globe, Calendar, Type, Eye,
  HelpCircle, Settings, ArrowLeft,
  X, Check, PlusCircle, Monitor
} from 'lucide-react';

export function AdminEditQuestion() {
  const [questionType, setQuestionType] = useState('MCQ (Single)');
  const [options, setOptions] = useState([
    { id: 'A', text: 'Elephant / யானை', isCorrect: false },
    { id: 'B', text: 'Tiger / புலி', isCorrect: true },
    { id: 'C', text: 'Lion / சிங்கம்', isCorrect: false },
    { id: 'D', text: 'Rhinoceros / காண்டாமிருகம்', isCorrect: false },
  ]);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Edit Question" breadcrumbs={['Dashboard', 'Tests', 'TNPSC Group 4 Full Test 01', 'Questions', 'Edit Question']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Edit Question</h2>
            <p className="text-gray-500 font-medium">Update question details and configuration.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <ArrowLeft className="w-4 h-4 text-gray-400" />
                Back to Questions
             </button>
             <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Save className="w-4 h-4 text-gray-400" />
                Save as Draft
             </button>
             <button className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
                <Save className="w-4 h-4" />
                Save Changes
             </button>
          </div>
        </div>

        <div className="flex gap-8">
          <div className="flex-1 min-w-0 space-y-8">
             {/* 1. Question Details */}
             <section className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                   <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-black">1</div>
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Question Details</h3>
                </div>

                <div className="grid grid-cols-3 gap-6 mb-8">
                   <div className="col-span-1 space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Question Type <span className="text-rose-500">*</span></label>
                      <div className="flex gap-2 p-1 bg-gray-50 border border-gray-100 rounded-xl">
                         {['MCQ (Single)', 'MCQ (Multiple)', 'Subjective'].map(type => (
                            <button
                               key={type}
                               onClick={() => setQuestionType(type)}
                               className={`flex-1 py-2 px-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                                  questionType === type ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'
                               }`}
                            >
                               {type.split(' ')[0]}
                            </button>
                         ))}
                      </div>
                   </div>
                   <div className="col-span-1 space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Section <span className="text-rose-500">*</span></label>
                      <div className="relative">
                         <select className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900 focus:outline-none appearance-none">
                            <option>General Studies</option>
                         </select>
                         <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                      </div>
                   </div>
                   <div className="col-span-1 space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Difficulty <span className="text-rose-500">*</span></label>
                      <div className="relative">
                         <div className="absolute left-4 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-green-500" />
                         <select className="w-full pl-8 pr-10 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900 focus:outline-none appearance-none uppercase tracking-widest">
                            <option>Easy</option>
                         </select>
                         <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                      </div>
                   </div>
                </div>

                <div className="space-y-6">
                   <div className="space-y-2">
                      <div className="flex justify-between">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Question (English) <span className="text-rose-500">*</span></label>
                         <span className="text-[9px] text-gray-300 font-bold uppercase tracking-widest">38/500</span>
                      </div>
                      <RichTextEditor placeholder="What is the national animal of India?" />
                   </div>

                   <div className="space-y-2">
                      <div className="flex justify-between">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Question (Tamil)</label>
                         <span className="text-[9px] text-gray-300 font-bold uppercase tracking-widest">29/500</span>
                      </div>
                      <RichTextEditor placeholder="இந்தியாவின் தேசிய விலங்கு எது?" />
                   </div>

                   <div className="grid grid-cols-2 gap-8 pt-4">
                      <div className="space-y-2">
                         <div className="flex justify-between">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Explanation (Optional)</label>
                            <span className="text-[9px] text-gray-300 font-bold uppercase tracking-widest">55/500</span>
                         </div>
                         <RichTextEditor placeholder="The Royal Bengal Tiger is the national animal of India." height="h-32" />
                      </div>
                      <div className="space-y-6">
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Tags</label>
                            <div className="flex flex-wrap gap-2 p-3 bg-gray-50 border border-gray-100 rounded-xl min-h-[46px]">
                               <Tag label="Animal" />
                               <Tag label="India" />
                               <Tag label="General Knowledge" />
                               <ChevronDown size={14} className="text-gray-300 ml-auto" />
                            </div>
                         </div>
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Add New Tag</label>
                            <input 
                               type="text" 
                               placeholder="Enter tag and press Enter" 
                               className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold text-gray-900 focus:outline-none"
                            />
                         </div>
                      </div>
                   </div>
                </div>
             </section>

             {/* 2. Options */}
             <section className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                   <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-black">2</div>
                      <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Options <span className="text-rose-500">*</span></h3>
                   </div>
                   <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest italic">Mark the correct answer</span>
                </div>

                <div className="space-y-4">
                   {options.map((opt, i) => (
                      <div key={opt.id} className={`flex items-center gap-4 p-4 border rounded-2xl transition-all ${
                         opt.isCorrect ? 'bg-green-50/50 border-green-200' : 'bg-white border-gray-50'
                      }`}>
                         <span className="w-6 text-sm font-black text-gray-400 uppercase">{opt.id}</span>
                         <input 
                            type="text" 
                            defaultValue={opt.text}
                            className="flex-1 bg-transparent border-none text-sm font-bold text-gray-900 focus:ring-0 uppercase tracking-tighter"
                         />
                         <div className="flex items-center gap-4">
                            <button className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                               opt.isCorrect ? 'bg-green-600 border-green-600 shadow-sm shadow-green-100' : 'border-gray-200 bg-white'
                            }`}>
                               {opt.isCorrect && <Check size={12} className="text-white" />}
                            </button>
                            <div className="flex items-center gap-2 ml-4">
                               <button className="p-2 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"><Edit2 size={14} /></button>
                               <button className="p-2 text-gray-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"><Trash2 size={14} /></button>
                            </div>
                         </div>
                      </div>
                   ))}
                </div>

                <button className="w-full mt-6 py-4 border-2 border-dashed border-gray-100 rounded-2xl flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:bg-gray-50 hover:border-blue-200 hover:text-blue-600 transition-all">
                   <Plus size={16} /> Add Option
                </button>
             </section>

             {/* 3. Additional Settings */}
             <section className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                   <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-black">3</div>
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Additional Settings</h3>
                </div>

                <div className="grid grid-cols-4 gap-8">
                   <ConfigToggle title="Shuffle Options" sub="Options will be shuffled for each attempt" active />
                   <ConfigToggle title="Show Explanation" sub="Show explanation after answer" active />
                   <ConfigToggle title="Mark Review" sub="Allow user to mark for review" />
                   <div className="space-y-4">
                      <div className="flex items-center gap-3">
                         <div className="w-4 h-4 rounded bg-gray-200" />
                         <div>
                            <p className="text-[10px] font-black text-gray-900 uppercase tracking-widest leading-none mb-1">Negative Marking</p>
                            <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest">Deduct marks for wrong answer</p>
                         </div>
                      </div>
                      <div className="flex items-center gap-2 ml-7">
                         <input type="text" defaultValue="0.25" className="w-16 px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-lg text-xs font-black text-center" />
                         <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">marks</span>
                      </div>
                   </div>
                </div>
             </section>
          </div>

          {/* Right Sidebar */}
          <div className="w-96 shrink-0 space-y-6">
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden">
                <div className="flex justify-between items-center mb-8">
                   <div className="flex items-center gap-3">
                      <Eye size={18} className="text-blue-600" />
                      <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Preview</h3>
                   </div>
                   <select className="text-[10px] font-black uppercase tracking-widest text-gray-400 bg-gray-50 px-3 py-1.5 rounded-xl border-none focus:ring-0">
                      <option>English</option>
                   </select>
                </div>

                <div className="space-y-6">
                   <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                      <p className="text-[13px] font-black text-gray-900 leading-relaxed uppercase tracking-tighter mb-8">What is the national animal of India?</p>
                      <div className="space-y-3">
                         {['A. Elephant', 'B. Tiger', 'C. Lion', 'D. Rhinoceros'].map((opt, i) => (
                            <div key={i} className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all ${
                               i === 1 ? 'bg-green-50 border-green-200' : 'bg-white border-transparent shadow-sm'
                            }`}>
                               <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                  i === 1 ? 'border-green-600 bg-green-600' : 'border-gray-200 bg-white'
                               }`}>
                                  {i === 1 && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                               </div>
                               <span className={`text-[11px] font-black uppercase tracking-tight ${
                                  i === 1 ? 'text-green-700' : 'text-gray-500'
                               }`}>{opt}</span>
                            </div>
                         ))}
                      </div>
                   </div>

                   <div className="space-y-4 pt-4 border-t border-gray-50">
                      <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Test Information</h4>
                      <DetailRow label="Test Name" value="TNPSC Group 4 Full Test 01" />
                      <DetailRow label="Category" value="TNPSC Group 4" />
                      <DetailRow label="Total Questions" value="200" />
                      <DetailRow label="Total Marks" value="300" />
                      <DetailRow label="Duration" value="03:00:00" />
                      <DetailRow label="Negative Marking" value="0.25" />
                      <DetailRow label="Language" value="English, Tamil" />
                   </div>

                   <div className="pt-8 border-t border-gray-50">
                      <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6">Activity</h4>
                      <div className="space-y-8 relative ml-2">
                         <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-gray-100" />
                         <ActivityItem label="Created by" user="Admin" time="May 20, 2024 at 10:30 AM" />
                         <ActivityItem label="Last updated by" user="Admin" time="Jun 05, 2024 at 04:15 PM" />
                         <ActivityItem label="Status changed to" user="Draft" time="Jun 05, 2024 at 04:15 PM" isStatus />
                      </div>
                   </div>

                   <button className="w-full mt-8 py-3.5 bg-rose-50 text-rose-600 border border-rose-100 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-100 transition-all flex items-center justify-center gap-2">
                      <Trash2 size={16} /> Delete Question
                   </button>
                </div>
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function RichTextEditor({ placeholder, height = 'h-40' }: any) {
   return (
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-blue-500/10 transition-all">
         <div className="px-4 py-2 bg-gray-50/50 border-b border-gray-100 flex items-center gap-4 text-gray-400">
            <span className="text-[9px] font-black text-gray-600 flex items-center gap-1 cursor-pointer uppercase tracking-widest">Normal <ChevronDown size={10} /></span>
            <div className="h-3 w-px bg-gray-200 mx-1" />
            <button className="hover:text-gray-900 transition-colors font-serif font-black text-xs">B</button>
            <button className="hover:text-gray-900 transition-colors italic font-serif text-xs">I</button>
            <button className="hover:text-gray-900 transition-colors underline text-xs">U</button>
            <button className="hover:text-gray-900 transition-colors line-through text-xs">S</button>
         </div>
         <textarea 
            className={`w-full px-4 py-4 bg-transparent border-none text-[11px] font-black text-gray-900 focus:ring-0 resize-none uppercase tracking-tighter ${height}`}
            placeholder={placeholder}
         />
      </div>
   );
}

function ConfigToggle({ title, sub, active }: any) {
   return (
      <div className="space-y-4">
         <div className="flex items-center gap-3">
            <button className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
               active ? 'bg-blue-600 border-blue-600 shadow-sm shadow-blue-100' : 'border-gray-200 bg-white'
            }`}>
               {active && <Check size={12} className="text-white" />}
            </button>
            <div>
               <p className="text-[10px] font-black text-gray-900 uppercase tracking-widest leading-none mb-1">{title}</p>
               <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest">{sub}</p>
            </div>
         </div>
      </div>
   );
}

function DetailRow({ label, value }: any) {
   return (
      <div className="flex justify-between items-start py-1">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest shrink-0">{label}</span>
         <span className="text-[11px] font-black text-gray-900 uppercase tracking-tighter text-right leading-tight max-w-[180px]">{value}</span>
      </div>
   );
}

function Tag({ label }: { label: string }) {
   return (
      <span className="flex items-center gap-1 px-2 py-1 bg-white border border-gray-100 rounded-lg text-[9px] font-black text-gray-600 uppercase tracking-widest shadow-sm">
         {label} <X size={10} className="text-gray-300 hover:text-rose-500 cursor-pointer" />
      </span>
   );
}

function ActivityItem({ label, user, time, isStatus }: any) {
   return (
      <div className="flex items-start gap-4 group relative">
         <div className="w-4 h-4 rounded-full bg-white border-2 border-gray-100 z-10 group-hover:border-blue-500 transition-colors shrink-0" />
         <div className="flex-1">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-none mb-1">
               {label} <span className={`font-black uppercase tracking-tighter ${isStatus ? 'text-blue-600 px-1.5 py-0.5 bg-blue-50 rounded' : 'text-gray-900'}`}>{user}</span>
            </p>
            <p className="text-[9px] text-gray-300 font-bold uppercase tracking-tighter">{time}</p>
         </div>
      </div>
   );
}
