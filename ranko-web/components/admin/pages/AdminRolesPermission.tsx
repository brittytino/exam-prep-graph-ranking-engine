"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { 
  Shield, Users, Lock, Plus, Search, ChevronDown, 
  Info, Check, Minus, Edit3, Copy, Trash2, ChevronRight
} from 'lucide-react';

const roles = [
  { id: 'super_admin', name: 'Super Admin', isDefault: true, desc: 'Full access to all features and settings. Can manage admins and all system configurations.', users: 1, permissions: 'All Access', status: 'Active', color: 'blue' },
  { id: 'admin', name: 'Admin', isDefault: false, desc: 'Access to manage users, content, tests, reports and other platform operations.', users: 5, permissions: '27 / 38', status: 'Active', color: 'blue' },
  { id: 'users', name: 'Users', isDefault: false, desc: 'Limited access to own profile and assigned features.', users: '1,245', permissions: '7 / 38', status: 'Active', color: 'green' },
];

const permissionCategories = [
  {
    id: 'dashboard',
    name: 'Dashboard',
    icon: <Lock size={14} />,
    items: [
      { id: 'view_dashboard', name: 'View Dashboard', super: 'all', admin: 'all', users: 'all' },
      { id: 'access_analytics', name: 'Access Analytics', super: 'all', admin: 'all', users: 'none' },
    ]
  },
  {
    id: 'user_management',
    name: 'User Management',
    icon: <Users size={14} />,
    items: [
      { id: 'view_users', name: 'View Users', super: 'all', admin: 'all', users: 'limited' },
      { id: 'add_users', name: 'Add New Users', super: 'all', admin: 'all', users: 'none' },
      { id: 'edit_users', name: 'Edit Users', super: 'all', admin: 'all', users: 'none' },
      { id: 'delete_users', name: 'Delete Users', super: 'all', admin: 'none', users: 'none' },
    ]
  },
  {
    id: 'content_management',
    name: 'Content Management',
    icon: <Lock size={14} />,
    items: [
      { id: 'manage_courses', name: 'Manage Courses', super: 'all', admin: 'all', users: 'limited' },
      { id: 'manage_tests', name: 'Manage Tests', super: 'all', admin: 'all', users: 'limited' },
      { id: 'manage_content', name: 'Manage Content', super: 'all', admin: 'all', users: 'limited' },
      { id: 'manage_materials', name: 'Manage Materials', super: 'all', admin: 'all', users: 'limited' },
    ]
  }
];

export function AdminRolesPermission() {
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
          <button className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 rounded-xl text-sm font-bold text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-200">
            <Plus className="w-4 h-4" />
            Add Role
          </button>
        </div>

        {/* Role Cards */}
        <div className="grid grid-cols-3 gap-6 mb-8">
           {roles.map(role => (
              <button 
                 key={role.id}
                 onClick={() => setSelectedRole(role)}
                 className={`p-6 rounded-3xl border text-left transition-all relative overflow-hidden group ${selectedRole.id === role.id ? 'bg-white border-blue-200 shadow-xl shadow-blue-50/50' : 'bg-white border-gray-100 hover:border-blue-100 shadow-sm hover:shadow-md'}`}
              >
                 <div className="flex items-center justify-between mb-6">
                    <div className={`p-3 rounded-2xl ${role.id === 'super_admin' ? 'bg-blue-50 text-blue-600' : role.id === 'admin' ? 'bg-blue-50 text-blue-600' : 'bg-green-50 text-green-600'} transition-transform group-hover:scale-110`}>
                       {role.id === 'users' ? <Users size={20} /> : <Shield size={20} />}
                    </div>
                    {role.isDefault && (
                       <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[8px] font-black uppercase tracking-widest rounded-full border border-blue-100">Default</span>
                    )}
                 </div>
                 <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter mb-2">{role.name}</h3>
                 <p className="text-[10px] text-gray-400 font-bold leading-relaxed mb-6 line-clamp-2 uppercase tracking-widest">{role.desc}</p>
                 
                 <div className="grid grid-cols-3 gap-4 pt-6 border-t border-gray-50">
                    <div>
                       <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">Users</p>
                       <p className="text-xs font-black text-gray-900">{role.users}</p>
                    </div>
                    <div className="col-span-1">
                       <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">Permissions</p>
                       <p className="text-xs font-black text-gray-900">{role.permissions}</p>
                    </div>
                    <div className="text-right">
                       <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">Status</p>
                       <span className="text-[9px] font-black text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full border border-green-100 uppercase tracking-widest">{role.status}</span>
                    </div>
                 </div>
                 {selectedRole.id === role.id && <div className="absolute top-0 left-0 bottom-0 w-1 bg-blue-600" />}
              </button>
           ))}
        </div>

        <div className="flex gap-8">
           <div className="flex-1 min-w-0">
              {/* Tabs */}
              <div className="flex gap-8 border-b border-gray-100 mb-6 px-2">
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

              {/* Toolbar */}
              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-6 flex items-center justify-between">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Search permissions..." 
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                  />
                </div>
                <div className="relative ml-4">
                  <select className="px-6 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold appearance-none pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500">
                    <option>All Modules</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
              </div>

              {/* Permissions Table Header */}
              <div className="bg-white rounded-t-2xl border-x border-t border-gray-100 shadow-sm px-6 py-4 flex items-center bg-gray-50/30">
                 <div className="flex-1">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Permission</span>
                 </div>
                 <div className="flex items-center gap-16 mr-12">
                    <RoleHeader label="Super Admin" sub="All" color="text-purple-600" bg="bg-purple-50" />
                    <RoleHeader label="Admin" sub="27 / 38" color="text-blue-600" bg="bg-blue-50" />
                    <RoleHeader label="Users" sub="7 / 38" color="text-green-600" bg="bg-green-50" />
                 </div>
              </div>

              {/* Permissions List */}
              <div className="bg-white border-x border-b border-gray-100 rounded-b-2xl shadow-sm overflow-hidden divide-y divide-gray-50">
                 {permissionCategories.map(cat => (
                    <div key={cat.id}>
                       <div className="px-6 py-4 bg-gray-50/10 flex items-center gap-3">
                          <div className="text-gray-400">{cat.icon}</div>
                          <h4 className="text-xs font-black text-gray-900 uppercase tracking-tighter">{cat.name}</h4>
                       </div>
                       <div className="divide-y divide-gray-50">
                          {cat.items.map(item => (
                             <div key={item.id} className="px-6 py-4 flex items-center group hover:bg-gray-50/30 transition-colors">
                                <div className="flex-1 flex items-center gap-2">
                                   <span className="text-[11px] font-bold text-gray-700">{item.name}</span>
                                   <Info size={12} className="text-gray-300 cursor-pointer hover:text-blue-500 transition-colors" />
                                </div>
                                <div className="flex items-center gap-16 mr-12">
                                   <div className="w-16 flex justify-center"><CheckIcon type={item.super} /></div>
                                   <div className="w-16 flex justify-center"><CheckIcon type={item.admin} /></div>
                                   <div className="w-16 flex justify-center"><CheckIcon type={item.users} /></div>
                                </div>
                             </div>
                          ))}
                       </div>
                    </div>
                 ))}
              </div>
           </div>

           {/* Right Sidebar */}
           <div className="w-80 shrink-0 space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
                 <div className="flex items-center gap-4 mb-6">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                       <Shield size={20} />
                    </div>
                    <div>
                       <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">{selectedRole.name}</h3>
                       {selectedRole.isDefault && <span className="text-[8px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-1.5 py-0.5 rounded-full border border-blue-100">Default Role</span>}
                    </div>
                 </div>
                 <p className="text-[11px] text-gray-500 font-medium leading-relaxed mb-8">{selectedRole.desc}</p>
                 
                 <div className="space-y-4">
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-50 pb-2">Role Information</h4>
                    <DetailRow label="Role Name" value={selectedRole.name} />
                    <DetailRow label="Role Slug" value={selectedRole.id} />
                    <DetailRow label="Description" value="Has full access to all modules and settings including role management." wrap />
                    <div className="flex justify-between items-center py-1">
                       <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Status</span>
                       <div className="relative">
                          <button className="flex items-center gap-2 px-2 py-1 bg-green-50 text-green-600 text-[10px] font-black uppercase tracking-widest rounded-lg border border-green-100">
                             Active <ChevronDown size={10} />
                          </button>
                       </div>
                    </div>
                 </div>

                 <div className="mt-8 pt-8 border-t border-gray-50 space-y-3">
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Quick Actions</h4>
                    <QuickActionButton icon={<Edit3 size={14} />} label="Edit Role" />
                    <QuickActionButton icon={<Copy size={14} />} label="Duplicate Role" />
                    <QuickActionButton icon={<Users size={14} />} label={`View Role Users (${selectedRole.users})`} />
                    <QuickActionButton icon={<Trash2 size={14} />} label="Delete Role" red />
                 </div>
                 
                 {selectedRole.isDefault && (
                    <p className="mt-6 text-[9px] text-gray-400 font-bold uppercase tracking-widest text-center flex items-center justify-center gap-1">
                       <Info size={10} /> Default roles cannot be deleted.
                    </p>
                 )}
              </div>
           </div>
        </div>
      </main>
    </div>
  );
}

function RoleHeader({ label, sub, color, bg }: any) {
   return (
      <div className="w-16 flex flex-col items-center">
         <span className="text-[9px] font-black text-gray-900 uppercase tracking-tighter whitespace-nowrap mb-1">{label}</span>
         <span className={`text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-full ${bg} ${color}`}>{sub}</span>
      </div>
   );
}

function CheckIcon({ type }: { type: string }) {
   if (type === 'all') return <div className="w-5 h-5 bg-blue-600 rounded-md flex items-center justify-center shadow-md shadow-blue-100"><Check size={12} className="text-white" /></div>;
   if (type === 'limited') return <div className="w-5 h-5 bg-green-600 rounded-md flex items-center justify-center shadow-md shadow-green-100"><Minus size={12} className="text-white" /></div>;
   return <div className="w-5 h-5 bg-gray-100 rounded-md flex items-center justify-center border border-gray-200 shadow-inner" />;
}

function DetailRow({ label, value, wrap }: any) {
  return (
    <div className={`flex justify-between items-start group cursor-default py-1 ${wrap ? 'flex-col gap-1' : ''}`}>
      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest shrink-0">{label}</span>
      <span className={`text-[11px] font-black text-gray-900 ${wrap ? 'text-left leading-relaxed' : ''}`}>{value}</span>
    </div>
  );
}

function QuickActionButton({ icon, label, red }: any) {
  return (
    <button className={`w-full flex items-center justify-between p-3.5 bg-white border border-gray-100 rounded-2xl hover:border-blue-100 hover:shadow-sm transition-all group text-left ${red ? 'hover:bg-red-50/50' : ''}`}>
       <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg transition-transform group-hover:scale-110 ${red ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'}`}>
             {icon}
          </div>
          <span className={`text-[10px] font-black uppercase tracking-widest ${red ? 'text-red-500' : 'text-gray-600 group-hover:text-blue-600'}`}>{label}</span>
       </div>
       <ChevronRight size={14} className={`text-gray-300 group-hover:translate-x-0.5 transition-all ${red ? 'group-hover:text-red-500' : 'group-hover:text-blue-500'}`} />
    </button>
  );
}
