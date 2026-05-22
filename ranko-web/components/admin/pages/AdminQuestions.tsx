"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Plus, Upload, Search, Filter, ChevronDown, 
  MoreVertical, ChevronLeft, ChevronRight,
  HelpCircle, FileText, CheckCircle2, List,
  Star, Eye, Edit2, Copy, Trash2, ArrowRight,
  Info, CheckSquare, Layers, Globe, Calendar, X
} from 'lucide-react';

const initialQuestions = [
  { id: 1, text: '1. இந்தியாவின் தேசிய விலங்கு எது?\nWhat is the national animal of India?', type: 'MCQ (Single)', section: 'General Studies', marks: 1.5, difficulty: 'Easy', status: 'Active', options: ['யானை / Elephant', 'புலி / Tiger', 'சிங்கம் / Lion', 'காண்டாமிருகம் / Rhinoceros'], correct: 1 },
  { id: 2, text: '2. Which of the following is the largest planet in our Solar System?', type: 'MCQ (Single)', section: 'General Science', marks: 1.5, difficulty: 'Medium', status: 'Active', options: ['Mars', 'Jupiter', 'Saturn', 'Earth'], correct: 1 },
  { id: 3, text: '3. இந்திய அரசியலமைப்பின் கட்டுரைகள் எத்தனை?\nHow many articles are there in the Constitution of India?', type: 'MCQ (Single)', section: 'Polity', marks: 1.5, difficulty: 'Medium', status: 'Active', options: ['395', '448', '370', '420'], correct: 1 },
  { id: 4, text: '4. Match the following rivers with their respective states.', type: 'MCQ (Multiple)', section: 'Geography', marks: 2, difficulty: 'Hard', status: 'Active', options: ['Ganga - UP', 'Cauvery - TN', 'Godavari - MH', 'Krishna - KA'], correct: [0, 1, 2, 3] },
  { id: 5, text: '5. Explain the causes of the French Revolution.', type: 'Subjective', section: 'History', marks: 5, difficulty: 'Hard', status: 'Active' },
];

import { useAdminQuestions } from '@/features/admin/questions/useAdminQuestions';

export function AdminQuestions({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const { questions, isLoading, error } = useAdminQuestions();
  const [selectedQ, setSelectedQ] = useState<any>(null);

  // If initial questions are loaded, pick the first
  React.useEffect(() => {
    if (questions && questions.length > 0 && !selectedQ) {
      setSelectedQ(questions[0]);
    }
  }, [questions, selectedQ]);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Questions" breadcrumbs={['Dashboard', 'Tests', 'TNPSC Group 4 Full Test 01', 'Questions']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Questions</h2>
            <p className="text-gray-500 font-medium">Manage all questions in this test.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Upload className="w-4 h-4 text-gray-400" />
                Import Questions
             </button>
             <button 
                onClick={() => setActiveTab('edit-question')}
                className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
             >
                <Plus className="w-4 h-4" />
                Add New Question
             </button>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-5 gap-6 mb-8">
          <StatCard title="Total Questions" value="200" sub="100% of test" icon={<HelpCircle className="text-blue-600" />} color="bg-blue-50" />
          <StatCard title="MCQ (Single Correct)" value="150" sub="75% of test" icon={<CheckCircle2 className="text-green-600" />} color="bg-green-50" />
          <StatCard title="MCQ (Multiple Correct)" value="30" sub="15% of test" icon={<CheckSquare className="text-orange-600" />} color="bg-orange-50" />
          <StatCard title="Subjective" value="20" sub="10% of test" icon={<List className="text-purple-600" />} color="bg-purple-50" />
          <StatCard title="Total Marks" value="300" sub="100% of test" icon={<Star className="text-rose-600" />} color="bg-rose-50" />
        </div>

        {/* Toolbar */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <FilterDropdown label="All Sections" />
            <FilterDropdown label="All Question Types" />
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search questions..." 
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
             <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all">
                <Filter className="w-4 h-4 text-gray-400" />
                Filters
             </button>
             <div className="flex items-center gap-2 text-sm font-bold text-gray-400 uppercase tracking-widest">
                Sort by: <span className="text-gray-900 cursor-pointer flex items-center gap-1">Order <ChevronDown size={14} /></span>
             </div>
          </div>
        </div>

        <div className="flex gap-8">
          <div className="flex-1 min-w-0 space-y-8">
             {/* Table */}
             <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                   <table className="w-full text-sm text-left">
                      <thead className="text-[10px] text-gray-400 uppercase tracking-widest font-black bg-gray-50/30 border-b border-gray-50">
                        <tr>
                           <th className="px-8 py-5 w-10">
                              <div className="w-4 h-4 rounded border border-gray-300" />
                           </th>
                           <th className="px-4 py-5 min-w-[300px]">Question</th>
                           <th className="px-8 py-5">Type</th>
                           <th className="px-8 py-5">Section</th>
                           <th className="px-8 py-5 text-center">Marks</th>
                           <th className="px-8 py-5 text-center">Difficulty</th>
                           <th className="px-8 py-5 text-center">Status</th>
                           <th className="px-8 py-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {isLoading ? (
                          <tr><td colSpan={8} className="text-center py-8">Loading questions...</td></tr>
                        ) : questions.length === 0 ? (
                          <tr><td colSpan={8} className="text-center py-8">No questions available.</td></tr>
                        ) : (
                          questions.map((q) => (
                            <tr 
                              key={q.id} 
                              onClick={() => setSelectedQ(q)}
                              className={`hover:bg-gray-50/50 transition-colors group cursor-pointer ${selectedQ?.id === q.id ? 'bg-blue-50/30' : ''}`}
                            >
                              <td className="px-8 py-5">
                                  <div className={`w-4 h-4 rounded border border-gray-300 transition-colors ${selectedQ?.id === q.id ? 'bg-blue-600 border-blue-600' : ''}`} />
                              </td>
                              <td className="px-4 py-5">
                                  <p className="text-[11px] font-black text-gray-900 uppercase tracking-tighter line-clamp-2 leading-relaxed">
                                    {q.questionTextEn || q.text}
                                  </p>
                              </td>
                              <td className="px-8 py-5">
                                  <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest whitespace-nowrap">{q.type}</span>
                              </td>
                              <td className="px-8 py-5 font-bold text-gray-500 uppercase tracking-tighter text-[11px] whitespace-nowrap">{q.topic?.nameEn || 'N/A'}</td>
                              <td className="px-8 py-5 text-center font-black text-gray-900">{q.marks}</td>
                              <td className="px-8 py-5 text-center">
                                  <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                                    q.difficulty === 'EASY' ? 'bg-green-50 text-green-600' :
                                    q.difficulty === 'MEDIUM' ? 'bg-orange-50 text-orange-600' :
                                    'bg-rose-50 text-rose-600'
                                  }`}>{q.difficulty}</span>
                              </td>
                              <td className="px-8 py-5 text-center">
                                  <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[9px] font-black uppercase tracking-widest rounded-lg">{q.status || 'Active'}</span>
                              </td>
                              <td className="px-8 py-5 text-right whitespace-nowrap">
                                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button className="p-2 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Edit2 size={14} /></button>
                                    <button className="p-2 text-gray-300 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all"><Copy size={14} /></button>
                                    <button className="p-2 text-gray-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"><Trash2 size={14} /></button>
                                  </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                   </table>
                </div>
                <div className="px-8 py-4 border-t border-gray-50 flex items-center justify-between bg-white">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Showing 1 to 10 of 200 questions</p>
                  <div className="flex items-center gap-2">
                    <button className="w-8 h-8 flex items-center justify-center border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-400 transition-all"><ChevronLeft size={16} /></button>
                    {[1, 2, 3, '...', 20].map((p, i) => (
                      <button key={i} className={`w-8 h-8 flex items-center justify-center rounded-lg font-bold text-xs ${p === 1 ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>{p}</button>
                    ))}
                    <button className="w-8 h-8 flex items-center justify-center border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-400 transition-all"><ChevronRight size={16} /></button>
                    <div className="ml-4 flex items-center gap-2 border border-gray-100 rounded-xl px-3 py-1.5 cursor-pointer hover:bg-gray-50">
                      <span className="text-xs text-gray-700 font-black uppercase tracking-widest">10 / page</span>
                      <ChevronDown size={14} className="text-gray-400" />
                    </div>
                  </div>
                </div>
             </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-96 shrink-0 space-y-6">
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Question Details</h3>
                   <button className="p-1.5 text-gray-300 hover:text-gray-900 transition-colors"><X size={18} /></button>
                </div>

                {selectedQ && (
                <div className="space-y-6">
                   <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Question Preview</p>
                      <p className="text-[13px] font-black text-gray-900 leading-relaxed uppercase tracking-tighter mb-6">{selectedQ.questionTextEn || selectedQ.text}</p>
                      
                      {selectedQ.options && (
                         <div className="space-y-3">
                            {selectedQ.options.map((opt: any, i: number) => {
                               const isCorrect = Array.isArray(selectedQ.correct) ? selectedQ.correct.includes(i) : selectedQ.correct === i;
                               return (
                               <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                                  isCorrect ? 'bg-green-50 border-green-200 shadow-sm' : 'bg-white border-transparent'
                               }`}>
                                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                     isCorrect ? 'border-green-500 bg-green-500' : 'border-gray-200'
                                  }`}>
                                     {isCorrect && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                                  </div>
                                  <span className={`text-[11px] font-bold uppercase tracking-tight ${
                                     isCorrect ? 'text-green-700' : 'text-gray-600'
                                  }`}>{String.fromCharCode(65 + i)}. {opt.textEn || opt}</span>
                               </div>
                            )})}
                         </div>
                      )}
                   </div>

                   <div className="space-y-4">
                      <DetailRow label="Type" value={selectedQ.type} />
                      <DetailRow label="Section" value={selectedQ.topic?.nameEn || selectedQ.section || 'N/A'} />
                      <DetailRow label="Marks" value={selectedQ.marks} />
                      <DetailRow label="Difficulty" value={selectedQ.difficulty} color={selectedQ.difficulty === 'EASY' ? 'text-green-600' : 'text-orange-600'} />
                      <DetailRow label="Status" value={selectedQ.status || 'Active'} color="text-blue-600" />
                   </div>

                   <div className="pt-6 border-t border-gray-50">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Explanation (Optional)</p>
                      <p className="text-[10px] text-gray-500 font-bold leading-relaxed uppercase tracking-widest">The Royal Bengal Tiger is the national animal of India.</p>
                   </div>

                   <div className="pt-6 border-t border-gray-50">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Tags</p>
                      <div className="flex flex-wrap gap-2">
                         <Tag label="Animal" />
                         <Tag label="India" />
                         <Tag label="General Knowledge" />
                      </div>
                   </div>

                   <div className="pt-6 border-t border-gray-50 space-y-3">
                      <DetailRow label="Created By" value="Admin" avatar="Admin" />
                      <DetailRow label="Created On" value="May 20, 2024 at 10:30 AM" />
                      <DetailRow label="Last Updated" value="Jun 05, 2024 at 04:15 PM" />
                   </div>

                   <button 
                      onClick={() => setActiveTab('edit-question')}
                      className="w-full mt-4 py-3 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
                   >
                      Edit Question
                   </button>
                </div>
                )}
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, sub, icon, color }: any) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 group hover:shadow-md transition-all">
      <div className={`p-4 rounded-xl ${color} transition-transform group-hover:scale-110`}>
        {icon}
      </div>
      <div>
        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{title}</h4>
        <div className="flex items-end gap-1.5">
          <span className="text-xl font-black text-gray-900 leading-none">{value}</span>
        </div>
        <p className="text-[9px] text-gray-300 font-bold uppercase tracking-widest mt-1 leading-none">{sub}</p>
      </div>
    </div>
  );
}

function FilterDropdown({ label }: { label: string }) {
  return (
    <button className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-100 transition-all">
      {label}
      <ChevronDown className="w-4 h-4 text-gray-400" />
    </button>
  );
}

function DetailRow({ label, value, color = 'text-gray-900', avatar }: any) {
   return (
      <div className="flex justify-between items-center py-1">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest shrink-0">{label}</span>
         <div className="flex items-center gap-2 justify-end">
            {avatar && <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${avatar}`} className="w-5 h-5 rounded-full bg-gray-100" alt="" />}
            <span className={`text-[11px] font-black uppercase tracking-tighter ${color} text-right leading-tight`}>{value}</span>
         </div>
      </div>
   );
}

function Tag({ label }: { label: string }) {
   return (
      <span className="px-2 py-1 bg-blue-50 text-blue-600 text-[9px] font-black uppercase tracking-widest rounded-lg border border-blue-100">
         {label}
      </span>
   );
}
