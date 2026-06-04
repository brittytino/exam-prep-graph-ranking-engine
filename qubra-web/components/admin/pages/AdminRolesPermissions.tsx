"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Plus, Search, ChevronDown, Shield, Users, 
  Lock, Eye, Edit2, Copy, UserCheck, Trash2,
  ArrowRight, Info, CheckCircle2, Minus,
  LayoutDashboard, UserCog, BookOpen, Settings
} from 'lucide-react';

const roles = [
  { id: 'super_admin', name: 'Super Admin', isDefault: true, desc: 'Full access to all features and settings. Can manage admins and all system configurations.', users: 1, permissions: 'All Access', status: 'Active', color: 'blue' },
  { id: 'admin', name: 'Admin', isDefault: false, desc: 'Access to manage users, content, tests, reports and other platform operations.', users: 5, permissions: '27 / 38', status: 'Active', color: 'indigo' },
  { id: 'users', name: 'Users', isDefault: false, desc: 'Limited access to own profile and assigned features.', users: 1245, permissions: '7 / 38', status: 'Active', color: 'green' },
];

const permissionGroups = [
  {
    module: 'Dashboard',
    icon: <LayoutDashboard size={14} />,
    permissions: [
      { name: 'View Dashboard', super: true, admin: true, user: true },
      { name: 'Access Analytics', super: true, admin: true, user: false },
    ]
  },
  {
    module: 'User Management',
    icon: <UserCog size={14} />,
    permissions: [
      { name: 'View Users', super: true, admin: true, user: false },
      { name: 'Add New Users', super: true, admin: true, user: false },
      { name: 'Edit Users', super: true, admin: true, user: false },
      { name: 'Delete Users', super: true, admin: false, user: false },
    ]
  },
  {
    module: 'Content Management',
    icon: <BookOpen size={14} />,
    permissions: [
      { name: 'Manage Courses', super: true, admin: true, user: false },
      { name: 'Manage Tests', super: true, admin: true, user: false },
      { name: 'Manage Content', super: true, admin: true, user: false },
      { name: 'Manage Materials', super: true, admin: true, user: false },
    ]
  }
];

export function AdminRolesPermissions() {
  const [activeTab, setActiveTab] = useState('Permissions');
  const [selectedRole, setSelectedRole] = useState(roles[0]);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]" style={{ zoom: 0.9 }}>
      <AdminHeader title="Roles & Permissions" breadcrumbs={['Dashboard', 'Settings', 'Roles & Permissions']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Roles & Permissions</h2>
            <p className="text-gray-500 font-medium">Manage user roles and their permissions across the platform.</p>
          </div>
          <button className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 rounded-xl text-xs font-black uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
             <Plus className="w-4 h-4" />
             Add Role
          </button>
        </div>

        {/* Role Cards */}
        <div className="grid grid-cols-3 gap-8 mb-8">
          {roles.map(role => (
            <div 
              key={role.id}
              onClick={() => setSelectedRole(role)}
              className={`p-8 bg-white rounded-3xl border-2 transition-all cursor-pointer group ${
                selectedRole.id === role.id ? 'border-blue-600 shadow-xl shadow-blue-50' : 'border-white shadow-sm hover:border-gray-100'
              }`}
            >
              <div className="flex items-start justify-between mb-6">
                <div className={`p-4 rounded-2xl ${
                  role.color === 'blue' ? 'bg-blue-50 text-blue-600' :
                  role.color === 'indigo' ? 'bg-indigo-50 text-indigo-600' :
                  'bg-green-50 text-green-600'
                } group-hover:scale-110 transition-transform`}>
                   {role.id === 'users' ? <Users size={24} /> : <Shield size={24} />}
                </div>
                {role.isDefault && (
                  <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded-full">Default</span>
                )}
              </div>
              <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter mb-2">{role.name}</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-relaxed mb-8 line-clamp-2">{role.desc}</p>
              
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-gray-50">
                <div>
                   <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Users</p>
                   <p className="text-sm font-black text-gray-900">{role.users}</p>
                </div>
                <div>
                   <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Permissions</p>
                   <p className="text-sm font-black text-gray-900 uppercase tracking-tighter">{role.permissions}</p>
                </div>
                <div className="text-right">
                   <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Status</p>
                   <span className="px-2 py-0.5 bg-green-50 text-green-600 text-[9px] font-black uppercase tracking-widest rounded-md">{role.status}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-8 border-b border-gray-100 mb-8 px-2">
          {['Permissions', 'Role Users'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-4 text-sm font-bold transition-all relative ${activeTab === tab ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              {tab}
              {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />}
            </button>
          ))}
        </div>

        <div className="flex gap-8">
          <div className="flex-1 min-w-0">
             {/* Toolbar */}
             <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-6 flex items-center justify-between">
                <div className="relative flex-1 max-w-xs">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                   <input 
                      type="text" 
                      placeholder="Search permissions..." 
                      className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 transition-all"
                   />
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-100 transition-all cursor-pointer">
                   All Modules
                   <ChevronDown size={14} className="text-gray-400 ml-2" />
                </div>
             </div>

             {/* Permission Matrix */}
             <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-sm text-left">
                   <thead className="text-[10px] text-gray-400 uppercase tracking-widest font-black bg-gray-50/30 border-b border-gray-50">
                      <tr>
                         <th className="px-8 py-5">Permission</th>
                         <th className="px-8 py-5 text-center">
                            <div className="flex flex-col items-center gap-1">
                               <span>Super Admin</span>
                               <span className="px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded text-[8px]">All</span>
                            </div>
                         </th>
                         <th className="px-8 py-5 text-center">
                            <div className="flex flex-col items-center gap-1">
                               <span>Admin</span>
                               <span className="px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded text-[8px]">27 / 38</span>
                            </div>
                         </th>
                         <th className="px-8 py-5 text-center">
                            <div className="flex flex-col items-center gap-1">
                               <span>Users</span>
                               <span className="px-1.5 py-0.5 bg-green-50 text-green-600 rounded text-[8px]">7 / 38</span>
                            </div>
                         </th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-50">
                      {permissionGroups.map((group, idx) => (
                         <React.Fragment key={idx}>
                            <tr className="bg-gray-50/30">
                               <td colSpan={4} className="px-8 py-4">
                                  <div className="flex items-center gap-2 text-gray-900">
                                     <div className="p-1.5 bg-white rounded-lg shadow-sm">{group.icon}</div>
                                     <span className="text-[10px] font-black uppercase tracking-widest">{group.module}</span>
                                  </div>
                               </td>
                            </tr>
                            {group.permissions.map((p, pIdx) => (
                               <tr key={pIdx} className="hover:bg-gray-50/50 transition-colors group">
                                  <td className="px-8 py-5">
                                     <div className="flex items-center gap-2">
                                        <span className="font-bold text-gray-700 uppercase tracking-tight text-[11px]">{p.name}</span>
                                        <Info size={12} className="text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                                     </div>
                                  </td>
                                  <td className="px-8 py-5 text-center">
                                     <PermissionBadge active={p.super} />
                                  </td>
                                  <td className="px-8 py-5 text-center">
                                     <PermissionBadge active={p.admin} />
                                  </td>
                                  <td className="px-8 py-5 text-center">
                                     <PermissionBadge active={p.user} />
                                  </td>
                               </tr>
                            ))}
                         </React.Fragment>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-80 shrink-0 space-y-6">
             <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden">
                <div className="flex items-center gap-3 mb-8">
                   <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl shadow-sm">
                      <Shield size={20} />
                   </div>
                   <div>
                      <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">{selectedRole.name}</h3>
                      <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest">Default Role</span>
                   </div>
                </div>

                <p className="text-[11px] text-gray-400 font-bold leading-relaxed mb-8 uppercase tracking-widest">
                   {selectedRole.desc}
                </p>

                <div className="space-y-4 mb-8">
                   <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Role Information</h4>
                   <DetailRow label="Role Name" value={selectedRole.name} />
                   <DetailRow label="Role Slug" value={selectedRole.id} />
                   <div className="py-2">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Description</p>
                      <p className="text-[11px] text-gray-900 font-black uppercase tracking-tighter leading-relaxed">{selectedRole.desc}</p>
                   </div>
                   <div className="flex justify-between items-center py-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Status</span>
                      <div className="flex items-center gap-2 px-2 py-1 bg-green-50 text-green-600 rounded-lg text-[9px] font-black uppercase tracking-widest cursor-pointer border border-green-100">
                         Active <ChevronDown size={12} />
                      </div>
                   </div>
                </div>

                <div className="space-y-3 pt-8 border-t border-gray-50">
                   <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Quick Actions</h4>
                   <QuickAction icon={<Edit2 size={14} />} label="Edit Role" />
                   <QuickAction icon={<Copy size={14} />} label="Duplicate Role" />
                   <QuickAction icon={<UserCheck size={14} />} label={`View Role Users (${selectedRole.users})`} />
                   <div className="h-px bg-gray-50 my-2" />
                   <QuickAction icon={<Trash2 size={14} />} label="Delete Role" color="rose" disabled={selectedRole.isDefault} />
                </div>

                {selectedRole.isDefault && (
                   <div className="mt-6 flex items-center gap-2 p-3 bg-gray-50 rounded-xl">
                      <Info size={14} className="text-gray-400" />
                      <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Default roles cannot be deleted.</p>
                   </div>
                )}
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function PermissionBadge({ active }: { active: boolean }) {
   return (
      <div className="flex justify-center">
         {active ? (
            <div className="w-5 h-5 bg-blue-600 rounded-md flex items-center justify-center shadow-md shadow-blue-100">
               <CheckCircle2 size={12} className="text-white" />
            </div>
         ) : (
            <div className="w-5 h-5 bg-gray-100 rounded-md flex items-center justify-center">
               <Minus size={12} className="text-gray-300" />
            </div>
         )}
      </div>
   );
}

function DetailRow({ label, value }: any) {
   return (
      <div className="flex justify-between items-center py-2">
         <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</span>
         <span className="text-[11px] font-black text-gray-900 uppercase tracking-tighter">{value}</span>
      </div>
   );
}

function QuickAction({ icon, label, color = 'blue', disabled }: any) {
   return (
     <button 
        disabled={disabled}
        className={`w-full flex items-center justify-between p-3.5 bg-white border border-gray-50 rounded-2xl transition-all group text-left ${
           disabled ? 'opacity-50 cursor-not-allowed' : `hover:border-${color}-100 hover:shadow-sm`
        }`}
     >
        <div className="flex items-center gap-3">
           <div className={`p-2 bg-gray-50 rounded-lg group-hover:scale-110 transition-transform ${color === 'rose' ? 'text-rose-500' : 'text-blue-500'}`}>
              {icon}
           </div>
           <p className={`text-[10px] font-black uppercase tracking-widest leading-none ${color === 'rose' ? 'text-rose-600' : 'text-gray-900'}`}>{label}</p>
        </div>
        {!disabled && <ArrowRight size={14} className={`text-gray-300 group-hover:translate-x-0.5 transition-all ${color === 'rose' ? 'group-hover:text-rose-500' : 'group-hover:text-blue-500'}`} />}
     </button>
   );
 }
