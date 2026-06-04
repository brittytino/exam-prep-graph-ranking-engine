"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  ChevronDown, X, Plus, Info, Layout, BarChart, 
  Table as TableIcon, Calendar, Globe, Lock, Users, 
  ArrowRight, FileText, PieChart, Save, Eye, PlayCircle
} from 'lucide-react';
import {
  ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const previewData = [
  { category: 'General Studies', tests: 48, attempts: 12542, score: 72.4, completion: 68.9, time: '1h 18m' },
  { category: 'Aptitude & Mental Ability', tests: 32, attempts: 8231, score: 71.2, completion: 65.3, time: '1h 21m' },
  { category: 'General Tamil', tests: 28, attempts: 6813, score: 69.4, completion: 64.7, time: '1h 15m' },
  { category: 'Current Affairs', tests: 24, attempts: 5342, score: 74.1, completion: 70.2, time: '1h 11m' },
  { category: 'General Science', tests: 20, attempts: 4125, score: 72.6, completion: 66.5, time: '1h 07m' },
];

export function AdminReportBuilder() {
  const [activeStep, setActiveStep] = useState(3);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Report Builder" breadcrumbs={['Dashboard', 'Analytics', 'Reports', 'Create Report']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Report Builder</h2>
            <p className="text-gray-500 font-medium">Create a custom report with the data and format you need.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Save className="w-4 h-4 text-gray-400" />
                Save as Template
             </button>
             <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-black uppercase tracking-widest text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                <Eye className="w-4 h-4 text-gray-400" />
                Preview Report
             </button>
             <button className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
                <PlayCircle className="w-4 h-4" />
                Generate Report
             </button>
          </div>
        </div>

        {/* Stepper */}
        <div className="flex items-center justify-between bg-white px-8 py-4 rounded-3xl border border-gray-100 shadow-sm mb-8">
           <Step number={1} label="Report Info" sub="Basic details" active={activeStep === 1} done={activeStep > 1} />
           <div className="flex-1 h-px bg-gray-50 mx-4" />
           <Step number={2} label="Data Source" sub="Select data" active={activeStep === 2} done={activeStep > 2} />
           <div className="flex-1 h-px bg-gray-50 mx-4" />
           <Step number={3} label="Customize" sub="Build your report" active={activeStep === 3} done={activeStep > 3} />
           <div className="flex-1 h-px bg-gray-50 mx-4" />
           <Step number={4} label="Filters" sub="Add conditions" active={activeStep === 4} done={activeStep > 4} />
           <div className="flex-1 h-px bg-gray-50 mx-4" />
           <Step number={5} label="Schedule" sub="Automate delivery" active={activeStep === 5} done={activeStep > 5} />
        </div>

        <div className="flex gap-8">
          <div className="flex-1 min-w-0 space-y-8">
             {/* Selection Area */}
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <div className="space-y-8">
                   <div>
                      <Label>Select Metrics <span className="text-gray-300 font-medium lowercase">(Drag & drop to reorder)</span></Label>
                      <div className="flex flex-wrap gap-3 mt-3">
                         <MetricChip label="Total Tests" color="blue" />
                         <MetricChip label="Total Attempts" color="orange" />
                         <MetricChip label="Average Score" color="green" />
                         <MetricChip label="Completion Rate" color="blue" />
                         <MetricChip label="Average Time" color="purple" />
                         <button className="flex items-center gap-2 px-4 py-2 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-400 hover:bg-gray-50 transition-all">
                            <Plus size={14} /> Add Metric
                         </button>
                      </div>
                   </div>

                   <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-3">
                         <Label>Group By</Label>
                         <div className="relative">
                            <select className="w-full pl-4 pr-10 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold appearance-none">
                               <option>Category</option>
                            </select>
                            <X className="absolute right-10 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 cursor-pointer" />
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                         </div>
                      </div>
                      <div className="space-y-3">
                         <Label>Breakdown By <span className="text-gray-300 font-medium lowercase">(Optional)</span></Label>
                         <div className="relative">
                            <select className="w-full pl-4 pr-10 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold appearance-none">
                               <option>Test</option>
                            </select>
                            <X className="absolute right-10 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 cursor-pointer" />
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                         </div>
                      </div>
                   </div>

                   <div>
                      <Label>Additional Options</Label>
                      <div className="grid grid-cols-4 gap-4 mt-3">
                         <OptionToggle label="Show Summary Row" sub="Display totals at the top" active />
                         <OptionToggle label="Show Percentage" sub="Show metrics as percentage" active />
                         <OptionToggle label="Include Graph" sub="Add chart visualization" active />
                         <OptionToggle label="Show Empty Rows" sub="Include rows with no data" />
                      </div>
                   </div>
                </div>
             </div>

             {/* Preview */}
             <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-8 py-6 border-b border-gray-50 bg-white">
                   <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Preview</h3>
                </div>
                <div className="p-8 space-y-8">
                   <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                         <thead className="text-[10px] text-gray-400 uppercase tracking-widest font-black bg-gray-50/30">
                            <tr>
                               <th className="px-6 py-4">Category</th>
                               <th className="px-6 py-4">Total Tests</th>
                               <th className="px-6 py-4">Total Attempts</th>
                               <th className="px-6 py-4 text-center">Average Score</th>
                               <th className="px-6 py-4 text-center">Completion Rate</th>
                               <th className="px-6 py-4 text-right">Average Time</th>
                            </tr>
                         </thead>
                         <tbody className="divide-y divide-gray-50">
                            {previewData.map((row, i) => (
                               <tr key={i} className="hover:bg-gray-50/50 transition-colors group">
                                  <td className="px-6 py-4 font-bold text-gray-700">{row.category}</td>
                                  <td className="px-6 py-4 font-black text-gray-900">{row.tests}</td>
                                  <td className="px-6 py-4 font-black text-gray-900">{row.attempts.toLocaleString()}</td>
                                  <td className="px-6 py-4 text-center">
                                     <span className="text-[11px] font-black text-green-600 bg-green-50 px-2 py-0.5 rounded-lg border border-green-100">{row.score}%</span>
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                     <span className="text-[11px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100">{row.completion}%</span>
                                  </td>
                                  <td className="px-6 py-4 text-right font-bold text-gray-500">{row.time}</td>
                               </tr>
                            ))}
                            <tr className="bg-blue-50/30">
                               <td className="px-6 py-4 font-black text-blue-600">Total / Average</td>
                               <td className="px-6 py-4 font-black text-blue-600">152</td>
                               <td className="px-6 py-4 font-black text-blue-600">37,053</td>
                               <td className="px-6 py-4 text-center font-black text-blue-600">72.0%</td>
                               <td className="px-6 py-4 text-center font-black text-blue-600">67.1%</td>
                               <td className="px-6 py-4 text-right font-black text-blue-600">1h 14m</td>
                            </tr>
                         </tbody>
                      </table>
                   </div>

                   <div className="h-80 w-full pt-8 border-t border-gray-50">
                      <ResponsiveContainer width="100%" height="100%">
                         <ComposedChart data={previewData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                            <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#94A3B8', fontWeight: 'bold' }} dy={10} />
                            <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#94A3B8', fontWeight: 'bold' }} />
                            <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#94A3B8', fontWeight: 'bold' }} tickFormatter={(val) => `${val}%`} />
                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px', fontWeight: 'bold' }} />
                            <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '9px', fontWeight: 'bold', textTransform: 'uppercase' }} />
                            <Bar yAxisId="left" name="Total Attempts" dataKey="attempts" fill="#6366F1" radius={[6, 6, 0, 0]} barSize={32} />
                            <Line yAxisId="right" type="monotone" name="Average Score" dataKey="score" stroke="#10B981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
                            <Line yAxisId="right" type="monotone" name="Completion Rate" dataKey="completion" stroke="#F59E0B" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
                         </ComposedChart>
                      </ResponsiveContainer>
                   </div>
                </div>
             </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-80 shrink-0 space-y-6">
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-8">Report Configuration</h3>
                
                <div className="space-y-6">
                   <div className="space-y-2">
                      <Label required>Report Name</Label>
                      <input type="text" defaultValue="Category Performance Overview" className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold" />
                   </div>

                   <div className="space-y-2">
                      <Label>Report Description</Label>
                      <textarea rows={3} defaultValue="Overview of test performance metrics grouped by category." className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold resize-none" />
                   </div>

                   <div className="space-y-2">
                      <Label>Report Type</Label>
                      <div className="flex bg-gray-50 p-1 rounded-xl">
                         {['Tabular', 'Chart', 'Summary'].map(type => (
                            <button key={type} className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${type === 'Tabular' ? 'bg-white text-blue-600 shadow-sm border border-blue-50' : 'text-gray-400 hover:text-gray-600'}`}>{type}</button>
                         ))}
                      </div>
                   </div>

                   <div className="space-y-2">
                      <Label required>Date Range</Label>
                      <div className="relative">
                         <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                         <select className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-xs font-bold appearance-none">
                            <option>May 12 - Jun 11, 2024 (Last 30 Days)</option>
                         </select>
                         <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      </div>
                   </div>

                   <div className="space-y-2">
                      <Label>Comparison <span className="font-medium lowercase text-gray-300">(Optional)</span></Label>
                      <div className="relative">
                         <select className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-xs font-bold appearance-none">
                            <option>Compare with previous 30 days</option>
                         </select>
                         <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      </div>
                   </div>

                   <div className="space-y-2">
                      <Label>Data Source</Label>
                      <div className="relative">
                         <select className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-xs font-bold appearance-none">
                            <option>Test Analytics</option>
                         </select>
                         <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      </div>
                   </div>

                   <div className="space-y-2">
                      <Label>Time Zone</Label>
                      <div className="relative">
                         <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                         <select className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-black appearance-none">
                            <option>(UTC +05:30) Chennai, Kolkata, Mumbai, New Delhi</option>
                         </select>
                         <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      </div>
                   </div>

                   <div className="space-y-4 pt-4 border-t border-gray-50">
                      <Label>Permissions</Label>
                      <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest leading-tight">Who can access this report?</p>
                      <div className="space-y-2">
                         <PermissionOption icon={<Lock size={12} />} label="Only Me" sub="Private report" />
                         <PermissionOption icon={<Users size={12} />} label="All Admins" sub="All administrators can view" active />
                         <PermissionOption icon={<Layout size={12} />} label="Custom Roles" sub="Select specific roles" />
                      </div>
                   </div>
                </div>
             </div>

             <div className="bg-blue-600 p-8 rounded-3xl shadow-xl shadow-blue-100 relative overflow-hidden group">
                <div className="relative z-10">
                   <p className="text-blue-100 text-[10px] font-black uppercase tracking-widest mb-1">Next Step</p>
                   <h4 className="text-white font-black text-lg uppercase tracking-tighter mb-6">Add filters to refine your data</h4>
                   <button className="w-full py-3 bg-white text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-50 transition-all flex items-center justify-center gap-2">
                      Continue to Filters <ArrowRight size={14} />
                   </button>
                </div>
                <BarChart className="absolute -bottom-4 -right-4 w-32 h-32 text-blue-500/20 group-hover:scale-110 transition-transform" />
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Step({ number, label, sub, active, done }: any) {
  return (
    <div className={`flex items-center gap-3 transition-all ${active || done ? 'opacity-100' : 'opacity-40'}`}>
       <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm transition-all shadow-sm ${done ? 'bg-green-50 text-green-600' : active ? 'bg-blue-600 text-white shadow-blue-200' : 'bg-gray-50 text-gray-400'}`}>
          {done ? <Check size={18} /> : number}
       </div>
       <div>
          <p className={`text-xs font-black uppercase tracking-tighter leading-none mb-1 ${active ? 'text-blue-600' : 'text-gray-900'}`}>{label}</p>
          <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest leading-none">{sub}</p>
       </div>
    </div>
  );
}

function Check({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
  );
}

function MetricChip({ label, color }: any) {
   const styles: any = {
      blue: 'bg-blue-50 text-blue-600 border-blue-100',
      orange: 'bg-orange-50 text-orange-600 border-orange-100',
      green: 'bg-green-50 text-green-600 border-green-100',
      purple: 'bg-purple-50 text-purple-600 border-purple-100',
   };
   return (
      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-widest shadow-sm ${styles[color]}`}>
         <BarChart size={12} />
         {label}
         <X size={12} className="ml-1 cursor-pointer hover:scale-125 transition-transform" />
      </div>
   );
}

function Label({ children, required }: any) {
  return (
    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">
      {children} {required && <span className="text-red-500">*</span>}
    </label>
  );
}

function OptionToggle({ label, sub, active }: any) {
   return (
      <div className={`p-4 rounded-2xl border transition-all cursor-pointer ${active ? 'bg-blue-50/50 border-blue-200' : 'bg-white border-gray-100 hover:border-gray-200'}`}>
         <div className="flex items-center justify-between mb-2">
            <div className={`w-4 h-4 rounded border transition-all ${active ? 'bg-blue-600 border-blue-600' : 'bg-gray-50 border-gray-200'}`}>
               {active && <Check size={10} className="text-white mx-auto mt-0.5" />}
            </div>
            <div className="text-blue-600"><Info size={12} /></div>
         </div>
         <p className={`text-[10px] font-black uppercase tracking-tighter ${active ? 'text-blue-900' : 'text-gray-900'}`}>{label}</p>
         <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mt-1 leading-tight">{sub}</p>
      </div>
   );
}

function PermissionOption({ icon, label, sub, active }: any) {
   return (
      <div className={`flex items-center gap-3 p-3 rounded-2xl border cursor-pointer transition-all ${active ? 'bg-blue-50/30 border-blue-200' : 'bg-white border-transparent hover:bg-gray-50'}`}>
         <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${active ? 'border-blue-600' : 'border-gray-200'}`}>
            {active && <div className="w-2.5 h-2.5 bg-blue-600 rounded-full shadow-sm" />}
         </div>
         <div className={`p-2 rounded-lg ${active ? 'bg-blue-100 text-blue-600' : 'bg-gray-50 text-gray-400'}`}>
            {icon}
         </div>
         <div>
            <p className={`text-[11px] font-black uppercase tracking-tighter ${active ? 'text-blue-900' : 'text-gray-900'}`}>{label}</p>
            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{sub}</p>
         </div>
      </div>
   );
}
