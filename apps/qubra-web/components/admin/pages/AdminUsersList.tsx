'use client';

import React, { useState, useMemo } from 'react';
import {
  Users, UserCheck, UserMinus, UserPlus, Search, Filter,
  ChevronDown, MoreVertical, ChevronLeft, ChevronRight, X, FileBox, Plus
} from 'lucide-react';
import { useAdminUsers } from '@/features/admin/users/useAdminUsers';

export function AdminUsersList() {
  const [activeTab, setActiveTab] = useState('All Users');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [page, setPage] = useState(1);
  const { users, isLoading, error, fetchUsers, changeRole } = useAdminUsers();

  const handleRoleChange = (userId: string, currentRole: string) => {
    const roles = ['user', 'creator', 'admin'];
    const newRole = prompt(`Enter new role for user (options: ${roles.join(', ')}):`, currentRole);
    if (newRole && roles.includes(newRole)) {
      changeRole(userId, newRole as any);
    } else if (newRole) {
      alert("Invalid role.");
    }
  };

  const filteredUsers = useMemo(() => {
    if (!users) return [];
    return users.filter(user => {
      // Simulate status filtering since real users might just have roles. 
      // We will map 'Active' to users without bans (or just show all for now since backend status might be missing).
      // For this UI mockup, if tab is "All Users", show all. If "Active", show all. (assuming no banned property yet).
      const matchesSearch = 
        (user.fullName || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
        (user.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (user.username || '').toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesSearch; 
    });
  }, [users, searchQuery]);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]">

      {/* Add User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-gray-100 overflow-hidden animate-in zoom-in-95">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50">
              <h3 className="font-bold text-lg text-gray-900">Add New User</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest mb-1.5">Full Name</label>
                <input type="text" placeholder="e.g. Rahul Sharma" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest mb-1.5">Email Address</label>
                <input type="email" placeholder="e.g. rahul@example.com" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest mb-1.5">Role</label>
                <select className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all appearance-none">
                  <option>user</option>
                  <option>creator</option>
                  <option>admin</option>
                </select>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/50">
              <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-200 transition-colors">Cancel</button>
              <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-200 transition-all">Create User</button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Users</h2>
            <p className="text-gray-500 font-medium">Manage all users and their accounts.</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm">
              <DownloadIcon className="w-4 h-4" />
              Export
            </button>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 rounded-xl text-sm font-bold text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
            >
              <UserPlus className="w-4 h-4" />
              Add New User
            </button>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Users" value={users.length || "0"} trend="+12.5%" trendUp={true} icon={<Users className="text-purple-600" />} color="bg-purple-50" />
          <StatCard title="Active Users" value={users.length || "0"} trend="+10.3%" trendUp={true} icon={<UserCheck className="text-green-600" />} color="bg-green-50" />
          <StatCard title="Inactive Users" value="0" trend="↓ 4.2%" trendUp={false} icon={<UserMinus className="text-orange-600" />} color="bg-orange-50" />
          <StatCard title="New Users" value="2" trend="+15.8%" trendUp={true} icon={<UserPlus className="text-blue-600" />} color="bg-blue-50" />
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden flex flex-col min-h-[500px]">
          {/* Toolbar */}
          <div className="border-b border-gray-100 px-6 py-4 bg-white shrink-0">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4">
              <div className="flex gap-6 border-b border-gray-100 w-full md:w-auto mt-2">
                {['All Users', 'Active', 'Inactive', 'Banned'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-3 text-sm font-bold border-b-2 transition-all ${activeTab === tab
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-400 hover:text-gray-700'
                      }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3 w-full md:w-auto">
                <div className="relative flex-1 md:flex-none">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
                <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors bg-white shrink-0 shadow-sm">
                  <Filter className="w-4 h-4" />
                  Filters
                </button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button className="flex items-center gap-2 px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold uppercase tracking-widest text-gray-600 hover:bg-gray-50 transition-all">
                Bulk Actions
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-medium text-gray-400">0 users selected</span>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto flex-1 bg-white">
            <table className="w-full text-sm text-left">
              <thead className="text-[11px] font-black text-gray-400 uppercase tracking-widest bg-gray-50/50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 w-12"><input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer" /></th>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Joined On</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {isLoading ? (
                  <tr>
                    <td colSpan={7}>
                      <div className="flex items-center justify-center py-20">
                         <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                      </div>
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan={7}>
                      <div className="flex flex-col items-center justify-center py-20 text-center text-red-500">
                         <p>Error loading users.</p>
                      </div>
                    </td>
                  </tr>
                ) : filteredUsers.length > 0 ? (
                  filteredUsers.map(user => (
                    <tr key={user.id} className="hover:bg-blue-50/30 transition-colors group">
                      <td className="px-6 py-4"><input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer" /></td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.fullName || user.id}`} className="w-10 h-10 rounded-xl bg-gray-100 group-hover:scale-105 transition-transform" alt={user.fullName || 'User'} />
                          <div>
                            <p className="font-bold text-gray-900 group-hover:text-blue-700 transition-colors cursor-pointer">{user.fullName || 'No Name'}</p>
                            <p className="text-[11px] font-medium text-gray-400 mt-0.5">{user.username ? `@${user.username}` : 'N/A'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-600">{user.email || 'N/A'}</td>
                      <td className="px-6 py-4">
                        <RoleBadge role={user.role} />
                      </td>
                      <td className="p-4 align-middle whitespace-nowrap text-sm text-gray-500">
                         {new Date(user.createdAt as string).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <StatusBadge status={'Active'} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="relative inline-block text-left">
                          <button onClick={() => handleRoleChange(user.id, user.role)} className="text-[11px] uppercase tracking-widest text-blue-600 hover:text-blue-800 font-bold mr-4">
                            Edit Role
                          </button>
                          <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7}>
                      <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                          <Users className="text-gray-300 w-8 h-8" />
                        </div>
                        <h4 className="text-base font-bold text-gray-900 mb-1">No users found</h4>
                        <p className="text-sm font-medium text-gray-500">Try adjusting your filters or search query.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50 shrink-0">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">
              Showing {filteredUsers.length > 0 ? 1 : 0} to {filteredUsers.length} of {users.length} users
            </span>
            <div className="flex items-center gap-1.5">
              <button className="w-8 h-8 flex items-center justify-center bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-400 transition-colors shadow-sm">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button className="w-8 h-8 flex items-center justify-center border border-blue-600 bg-blue-600 rounded-lg text-white font-bold text-xs shadow-md shadow-blue-200">1</button>
              <button className="w-8 h-8 flex items-center justify-center bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600 font-bold text-xs transition-colors shadow-sm">2</button>
              <button className="w-8 h-8 flex items-center justify-center bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-400 transition-colors shadow-sm">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, trend, trendUp, icon, color }: any) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
      <div className={`p-4 rounded-xl ${color}`}>
        {icon}
      </div>
      <div>
        <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">{title}</h4>
        <div className="flex items-end gap-2">
          <span className="text-2xl font-black text-gray-900 leading-none">{value}</span>
          <span className={`text-[10px] font-bold uppercase tracking-widest mb-0.5 ${trendUp ? 'text-green-600' : 'text-red-600'}`}>{trend}</span>
        </div>
      </div>
    </div>
  );
}

function RoleBadge({ role }: { role: string }) {
  const styles: Record<string, string> = {
    'user': 'bg-blue-100 text-blue-700 border-blue-200/50',
    'admin': 'bg-purple-100 text-purple-700 border-purple-200/50',
    'creator': 'bg-green-100 text-green-700 border-green-200/50',
  };
  return (
    <span className={`inline-flex px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest border ${styles[role] || 'bg-gray-100 text-gray-600 border-gray-200/50'}`}>
      {role}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest border ${status === 'Active' ? 'bg-green-100 text-green-700 border-green-200/50' : 'bg-orange-100 text-orange-700 border-orange-200/50'}`}>
      {status}
    </span>
  );
}

function DownloadIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" x2="12" y1="15" y2="3" />
    </svg>
  );
}
