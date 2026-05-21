'use client';

import React, { useState } from 'react';
import { 
  HelpCircle, MessageCircle, Mail, Phone, 
  MessageSquare, ChevronRight, ArrowRight,
  FileText, Clock, ShieldCheck, Download,
  ExternalLink, Search, PlusCircle, Headphones,
  Award, CreditCard, BookOpen
} from 'lucide-react';

const categories = [
  { name: 'Getting Started', sub: 'Learn the basics and get started with Ranko', icon: <Award size={24} />, color: 'text-purple-600', bg: 'bg-purple-50' },
  { name: 'Account & Profile', sub: 'Manage your account and profile settings', icon: <FileText size={24} />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { name: 'Payments & Plans', sub: 'Help with subscriptions, payments and refunds', icon: <CreditCard size={24} />, color: 'text-orange-600', bg: 'bg-orange-50' },
  { name: 'Tests & Results', sub: 'Learn about tests, results and analytics', icon: <FileText size={24} />, color: 'text-blue-600', bg: 'bg-blue-50' },
  { name: 'Downloads & Access', sub: 'Access study materials, notes and downloads', icon: <Download size={24} />, color: 'text-indigo-600', bg: 'bg-indigo-50' },
];

const articles = [
  { title: 'How to Enroll in a Test Series?', cat: 'Tests & Results', time: '2 min read' },
  { title: 'How to Download Study Materials?', cat: 'Downloads & Access', time: '2 min read' },
  { title: 'How Refunds and Cancellations Work?', cat: 'Payments & Plans', time: '3 min read' },
  { title: 'How to Reset Your Password?', cat: 'Account & Profile', time: '2 min read' },
  { title: 'How Ranko Analytics Helps You Improve?', cat: 'Analytics', time: '3 min read' },
];

export function HelpSupportScreen() {
  const [activeCategory, setActiveCategory] = useState<number | null>(null);

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      
      {/* Main Content */}
      <div className="flex-1 space-y-6">
        
        {/* Help Categories Grid */}
        <div className="space-y-4">
           <h2 className="text-lg font-bold text-[#0F172A] mb-4">How can we help you?</h2>
           <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
             {categories.map((cat, i) => (
               <div 
                 key={i} 
                 onClick={() => setActiveCategory(i)}
                 className={`bg-white rounded-2xl p-6 border shadow-sm flex flex-col items-center text-center group hover:border-blue-200 transition-all cursor-pointer ${activeCategory === i ? 'border-blue-600 ring-1 ring-blue-600' : 'border-gray-100'}`}
               >
                  <div className={`w-12 h-12 rounded-xl ${cat.bg} ${cat.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                     {cat.icon}
                  </div>
                  <h4 className="text-xs font-bold text-[#0F172A] mb-2">{cat.name}</h4>
                  <p className="text-[10px] text-gray-400 font-medium leading-relaxed mb-6">{cat.sub}</p>
                  <ArrowRight size={16} className={`text-blue-600 transition-all mt-auto ${activeCategory === i ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`} />
               </div>
             ))}
           </div>
        </div>

        {/* Popular Articles */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
           <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-[#0F172A] text-[17px]">Popular Articles</h3>
              <button className="text-blue-600 text-xs font-bold flex items-center gap-2 hover:underline">
                 View All Articles <ChevronRight size={14} />
              </button>
           </div>
           
           <div className="divide-y divide-gray-50">
              {articles.map((art, i) => (
                 <button key={i} className="w-full p-5 flex items-center justify-between group hover:bg-gray-50/50 transition-all">
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                          <FileText size={18} />
                       </div>
                       <div className="text-left">
                          <h4 className="text-sm font-bold text-[#0F172A] group-hover:text-blue-600 transition-colors">{art.title}</h4>
                          <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                             <span>{art.cat}</span>
                             <div className="w-1 h-1 rounded-full bg-gray-200"></div>
                             <span>{art.time}</span>
                          </div>
                       </div>
                    </div>
                    <ChevronRight size={18} className="text-gray-300 group-hover:text-blue-600 transition-all" />
                 </button>
              ))}
           </div>
        </div>

        {/* Your Support Tickets */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
           <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-[#0F172A] text-[17px]">Your Support Tickets</h3>
              <button className="text-blue-600 text-xs font-bold flex items-center gap-2 hover:underline">
                 View All Tickets <ChevronRight size={14} />
              </button>
           </div>
           
           <div className="p-4">
              <div className="bg-gray-50/50 rounded-2xl p-5 flex items-center justify-between border border-gray-100 hover:border-blue-100 transition-all cursor-pointer group">
                 <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                       <HelpCircle size={20} />
                    </div>
                    <div>
                       <h4 className="text-sm font-bold text-[#0F172A]">Refund not received for Order #RKO12345</h4>
                       <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                          <span>Ticket ID: #SR-34872</span>
                          <div className="w-1 h-1 rounded-full bg-gray-200"></div>
                          <span>Created on 18 May 2024</span>
                       </div>
                    </div>
                 </div>
                 <div className="flex flex-col items-end gap-3">
                    <span className="px-3 py-1 rounded-lg bg-orange-50 text-orange-600 text-[10px] font-bold uppercase tracking-wider">In Progress</span>
                    <span className="text-[10px] font-bold text-gray-300 uppercase">Last updated: 19 May 2024</span>
                 </div>
                 <ChevronRight size={18} className="text-gray-300 group-hover:text-blue-600 transition-all ml-4" />
              </div>
           </div>
        </div>
      </div>

      {/* Sidebar Content */}
      <div className="w-full lg:w-[320px] space-y-6">
        
        {/* Need more help? */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
           <h3 className="font-bold text-[#0F172A] text-[17px] mb-2">Need more help?</h3>
           <p className="text-gray-400 text-xs font-medium mb-8">Our support team is ready to assist you</p>
           
           <div className="space-y-6 mb-8">
              <button className="w-full flex items-center justify-between group">
                 <div className="flex items-center gap-4 text-left">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-all">
                       <MessageCircle size={18} />
                    </div>
                    <div>
                       <div className="flex items-center gap-2">
                          <h4 className="text-[13px] font-bold text-[#0F172A]">Live Chat</h4>
                          <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 text-[8px] font-bold uppercase">Online</span>
                       </div>
                       <p className="text-[11px] text-gray-400 font-medium">Chat with our support team</p>
                    </div>
                 </div>
              </button>

              <button className="w-full flex items-center justify-between group">
                 <div className="flex items-center gap-4 text-left">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                       <Mail size={18} />
                    </div>
                    <div>
                       <h4 className="text-[13px] font-bold text-[#0F172A]">Email Support</h4>
                       <p className="text-[11px] text-gray-400 font-medium">support@ranko.in</p>
                       <p className="text-[9px] text-blue-500 font-bold uppercase mt-0.5">We usually reply in 24 hrs</p>
                    </div>
                 </div>
                 <ChevronRight size={16} className="text-gray-300 group-hover:text-blue-600 transition-all" />
              </button>

              <button className="w-full flex items-center justify-between group">
                 <div className="flex items-center gap-4 text-left">
                    <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center group-hover:bg-orange-600 group-hover:text-white transition-all">
                       <Phone size={18} />
                    </div>
                    <div>
                       <h4 className="text-[13px] font-bold text-[#0F172A]">Call Us</h4>
                       <p className="text-[11px] text-gray-400 font-medium">+91 98765 43210</p>
                       <p className="text-[9px] text-gray-300 font-bold uppercase mt-0.5">Mon - Sat, 9:00 AM to 6:00 PM</p>
                    </div>
                 </div>
                 <ChevronRight size={16} className="text-gray-300 group-hover:text-orange-600 transition-all" />
              </button>

              <button className="w-full flex items-center justify-between group">
                 <div className="flex items-center gap-4 text-left">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-all">
                       <MessageSquare size={18} />
                    </div>
                    <div>
                       <h4 className="text-[13px] font-bold text-[#0F172A]">WhatsApp Support</h4>
                       <p className="text-[11px] text-gray-400 font-medium">+91 98765 43210</p>
                       <p className="text-[9px] text-gray-300 font-bold uppercase mt-0.5">Mon - Sat, 9:00 AM to 6:00 PM</p>
                    </div>
                 </div>
                 <ChevronRight size={16} className="text-gray-300 group-hover:text-emerald-600 transition-all" />
              </button>
           </div>
           
           <button className="w-full py-4 bg-white border border-blue-100 text-blue-600 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-50 transition-all">
              <PlusCircle size={18} /> Create a Support Ticket
           </button>
        </div>

        {/* System Status */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex items-center justify-between">
           <span className="text-[11px] font-bold text-[#0F172A] uppercase tracking-widest">System Status</span>
           <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]"></div>
              <span className="text-[10px] font-bold text-gray-400 uppercase">All Systems Operational</span>
           </div>
        </div>

        {/* Useful Resources */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
           <h3 className="font-bold text-[#0F172A] text-[17px] mb-6">Useful Resources</h3>
           <div className="space-y-6">
              {[
                { label: 'TNPSC Exam Calendar', icon: <FileText size={16} /> },
                { label: 'Syllabus & Exam Pattern', icon: <BookOpen size={16} /> },
                { label: 'Preparation Strategy', icon: <Download size={16} /> },
                { label: 'Ranko User Guide (PDF)', icon: <FileText size={16} /> },
                { label: 'Shortcuts & Tips', icon: <HelpCircle size={16} /> },
              ].map((r, i) => (
                <button key={i} className="w-full flex items-center justify-between group">
                   <div className="flex items-center gap-4 text-left">
                      <div className="w-8 h-8 rounded-lg bg-gray-50 text-gray-400 flex items-center justify-center group-hover:bg-blue-50 group-hover:text-blue-600 transition-all">
                         {r.icon}
                      </div>
                      <span className="text-[11px] font-bold text-[#0F172A]">{r.label}</span>
                   </div>
                   <ChevronRight size={16} className="text-gray-300 group-hover:text-blue-600 transition-all" />
                </button>
              ))}
           </div>
        </div>

        {/* Still need help? */}
        <div className="bg-gray-50/50 rounded-3xl p-6 border border-gray-100 flex items-center justify-between group cursor-pointer hover:bg-gray-50 transition-all">
           <div>
              <h4 className="text-[13px] font-bold text-[#0F172A]">Still need help?</h4>
              <p className="text-[10px] text-gray-400 font-medium">Create a ticket and we&apos;ll get back to you.</p>
           </div>
           <div className="w-10 h-10 rounded-full bg-white border border-gray-100 flex items-center justify-center text-blue-600 shadow-sm group-hover:scale-110 transition-transform">
              <Headphones size={20} />
           </div>
        </div>

      </div>
    </div>
  );
}
