"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import {
  Users, UserCheck, UserMinus, UserPlus, Search, Filter,
  ChevronDown, MoreVertical, ChevronLeft, ChevronRight
} from 'lucide-react';

const usersList = [
  { id: 1, name: 'Karthik R.', phone: '+91 98765 43210', email: 'karthik.r@example.com', role: 'Aspirant', joined: 'Jun 11, 2024', lastActive: '2 hours ago', status: 'Active' },
  { id: 2, name: 'Priya S.', phone: '+91 98765 43211', email: 'priya.s@example.com', role: 'Aspirant', joined: 'Jun 11, 2024', lastActive: '1 day ago', status: 'Active' },
  { id: 3, name: 'Vignesh M.', phone: '+91 98765 43212', email: 'vignesh.m@example.com', role: 'Aspirant', joined: 'Jun 10, 2024', lastActive: '3 hours ago', status: 'Active' },
  { id: 4, name: 'Arun Kumar', phone: '+91 98765 43213', email: 'arun.k@example.com', role: 'Aspirant', joined: 'Jun 10, 2024', lastActive: '5 days ago', status: 'Inactive' },
  { id: 5, name: 'Sneha T.', phone: '+91 98765 43214', email: 'sneha.t@example.com', role: 'Aspirant', joined: 'Jun 09, 2024', lastActive: '2 hours ago', status: 'Active' },
  { id: 6, name: 'Rajesh P.', phone: '+91 98765 43215', email: 'rajesh.p@example.com', role: 'Aspirant', joined: 'Jun 09, 2024', lastActive: '1 week ago', status: 'Inactive' },
  { id: 7, name: 'Meena R.', phone: '+91 98765 43216', email: 'meena.r@example.com', role: 'Admin', joined: 'Jun 08, 2024', lastActive: '30 mins ago', status: 'Active' },
  { id: 8, name: 'Suresh B.', phone: '+91 98765 43217', email: 'suresh.b@example.com', role: 'Moderator', joined: 'Jun 07, 2024', lastActive: '4 hours ago', status: 'Active' },
  { id: 9, name: 'Dinesh K.', phone: '+91 98765 43218', email: 'dinesh.k@example.com', role: 'Aspirant', joined: 'Jun 07, 2024', lastActive: '2 days ago', status: 'Inactive' },
  { id: 10, name: 'Gayathri N.', phone: '+91 98765 43219', email: 'gayathri.n@example.com', role: 'Aspirant', joined: 'Jun 06, 2024', lastActive: '1 hour ago', status: 'Active' },
];

import { useAdminUsers } from '@/features/admin/users/useAdminUsers';

export function AdminUsersList() {
  const [activeTab, setActiveTab] = useState('All Users');
  const [page, setPage] = useState(1);
  const { users, isLoading, error, fetchUsers, changeRole } = useAdminUsers();

  const handleRoleChange = (userId: string, currentRole: string) => {
    const roles = ['user', 'creator', 'admin'];
    const newRole = prompt(`Enter new role for user (options: ${roles.join(', ')}):`, currentRole);
    if (newRole && roles.includes(newRole)) {
      changeRole(userId, newRole as any);
    } else if (newRole) {
      console.warn("Invalid role.");
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]">
      <AdminHeader title="Users" breadcrumbs={['Dashboard', 'Users']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Users</h2>
            <p className="text-gray-500">Manage all users and their accounts.</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
              <DownloadIcon className="w-4 h-4" />
              Export Users
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-lg text-sm font-medium text-white hover:bg-blue-700 transition-colors">
              <UserPlus className="w-4 h-4" />
              Add New User
            </button>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Users" value="50,236" trend="+12.5%" trendUp={true} icon={<Users className="text-purple-600" />} color="bg-purple-50" />
          <StatCard title="Active Users" value="38,742" trend="+10.3%" trendUp={true} icon={<UserCheck className="text-green-600" />} color="bg-green-50" />
          <StatCard title="Inactive Users" value="11,494" trend="↓ 4.2%" trendUp={false} icon={<UserMinus className="text-orange-600" />} color="bg-orange-50" />
          <StatCard title="New Users" value="28,450" trend="+15.8%" trendUp={true} icon={<UserPlus className="text-blue-600" />} color="bg-blue-50" />
        </div>

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
          {/* Toolbar */}
          <div className="border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex gap-6 border-b border-gray-200 w-full md:w-auto">
                {['All Users', 'Active', 'Inactive', 'Banned'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                      }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="hidden md:flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search users..."
                    className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-blue-600 hover:bg-gray-50 transition-colors bg-white">
                  <Filter className="w-4 h-4" />
                  Filters
                </button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button className="flex items-center gap-2 px-3 py-1.5 border border-gray-200 rounded text-sm font-medium text-gray-700 hover:bg-gray-50">
                Bulk Actions
                <ChevronDown className="w-4 h-4" />
              </button>
              <span className="text-sm text-gray-500">0 users selected</span>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-500 uppercase bg-gray-50/50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 w-12"><input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" /></th>
                  <th className="px-6 py-4 font-medium">User</th>
                  <th className="px-6 py-4 font-medium">Email</th>
                  <th className="px-6 py-4 font-medium">Role</th>
                  <th className="px-6 py-4 font-medium">Joined On</th>
                  <th className="px-6 py-4 font-medium">Last Active</th>
                  <th className="px-6 py-4 font-medium text-center">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {isLoading ? (
                  <tr><td colSpan={8} className="text-center py-8">Loading users...</td></tr>
                ) : users.length === 0 ? (
                  <tr><td colSpan={8} className="text-center py-8">No users found.</td></tr>
                ) : (
                  users.map(user => (
                    <tr key={user.id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="px-6 py-4"><input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" /></td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.fullName || user.id}`} className="w-9 h-9 rounded-full bg-gray-100" alt={user.fullName || 'User'} />
                          <div>
                            <p className="font-bold text-gray-900 text-sm">{user.fullName || user.username || 'Unnamed User'}</p>
                            <p className="text-xs text-gray-500">{user.phone}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{user.email || 'N/A'}</td>
                      <td className="px-6 py-4">
                        <RoleBadge role={user.role} />
                      </td>
                      <td className="px-6 py-4 text-gray-600">{new Date(user.createdAt as string).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-gray-600">{new Date(user.createdAt as string).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-center">
                        <StatusBadge status={'Active'} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="relative inline-block text-left">
                          <button onClick={() => handleRoleChange(user.id, user.role)} className="text-blue-600 hover:text-blue-800 text-xs font-bold mr-2">
                            Change Role
                          </button>
                          <button className="text-gray-400 hover:text-gray-900">
                            <MoreVertical className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-white">
            <span className="text-sm text-gray-500">Showing 1 to 10 of 50,236 users</span>
            <div className="flex items-center gap-2">
              <button className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded hover:bg-gray-50 text-gray-500">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button className="w-8 h-8 flex items-center justify-center border border-blue-600 bg-blue-50 rounded text-blue-600 font-medium text-sm">
                1
              </button>
              <button className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded hover:bg-gray-50 text-gray-700 font-medium text-sm">
                2
              </button>
              <button className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded hover:bg-gray-50 text-gray-700 font-medium text-sm">
                3
              </button>
              <span className="px-1 text-gray-400">...</span>
              <button className="h-8 px-3 flex items-center justify-center border border-gray-200 rounded hover:bg-gray-50 text-gray-700 font-medium text-sm">
                5024
              </button>
              <button className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded hover:bg-gray-50 text-gray-500">
                <ChevronRight className="w-4 h-4" />
              </button>
              <div className="ml-4 flex items-center gap-2 border border-gray-200 rounded px-3 py-1.5 cursor-pointer hover:bg-gray-50">
                <span className="text-sm text-gray-700 font-medium">10 / page</span>
                <ChevronDown className="w-4 h-4 text-gray-500" />
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, trend, trendUp, icon, color }: any) {
  return (
    <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
      <div className={`p-4 rounded-xl ${color}`}>
        {icon}
      </div>
      <div>
        <h4 className="text-sm font-medium text-gray-500 mb-1">{title}</h4>
        <div className="flex items-end gap-2">
          <span className="text-2xl font-bold text-gray-900">{value}</span>
          <span className={`text-xs font-medium mb-1 ${trendUp ? 'text-green-600' : 'text-red-600'}`}>{trend}</span>
        </div>
        <p className="text-xs text-gray-400 mt-0.5">vs last 30 days</p>
      </div>
    </div>
  );
}

function RoleBadge({ role }: { role: string }) {
  const styles: Record<string, string> = {
    'user': 'bg-blue-50 text-blue-600',
    'admin': 'bg-purple-50 text-purple-600',
    'creator': 'bg-green-50 text-green-600',
  };
  return (
    <span className={`inline-flex px-2.5 py-1 rounded text-xs font-medium uppercase ${styles[role] || 'bg-gray-50 text-gray-600'}`}>
      {role}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex px-2.5 py-1 rounded text-xs font-medium ${status === 'Active' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'}`}>
      {status}
    </span>
  );
}

function DownloadIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" x2="12" y1="15" y2="3" />
    </svg>
  );
}
