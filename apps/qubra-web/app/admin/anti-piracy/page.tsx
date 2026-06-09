'use client';

import React, { useState } from 'react';
import {
  ShieldAlert, Search, Eye, AlertTriangle, TrendingUp,
  Camera, Monitor, Code2, Globe, RefreshCw, Users, Activity
} from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

const SEVERITY_COLORS: Record<string, string> = {
  critical: 'bg-red-100 text-red-700 border-red-200',
  high: 'bg-orange-100 text-orange-700 border-orange-200',
  medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  low: 'bg-blue-100 text-blue-700 border-blue-200',
};

const EVENT_ICONS: Record<string, React.ReactNode> = {
  screenshot_attempt: <Camera size={14} />,
  recording_detected: <Monitor size={14} />,
  devtools_open: <Code2 size={14} />,
  automation_detected: <Globe size={14} />,
  tamper_detected: <AlertTriangle size={14} />,
  iframe_embed: <Eye size={14} />,
  url_share_attempt: <Globe size={14} />,
  concurrent_limit_exceeded: <Users size={14} />,
  session_replay_attempt: <RefreshCw size={14} />,
};

function useAntiPiracyData(params: { page: number; severity?: string; eventType?: string }) {
  return useQuery({
    queryKey: ['admin-anti-piracy', params],
    queryFn: async () => {
      const sp = new URLSearchParams({ page: params.page.toString(), limit: '20' });
      if (params.severity) sp.set('severity', params.severity);
      if (params.eventType) sp.set('eventType', params.eventType);
      const res = await fetch(`${API_BASE}/api/admin/anti-piracy?${sp}`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to load');
      const data = await res.json();
      return data.data;
    },
    refetchInterval: 30000, // Auto-refresh every 30s
  });
}

function useForensicInvestigation() {
  return useMutation({
    mutationFn: async (partialWatermark: string) => {
      const res = await fetch(`${API_BASE}/api/admin/anti-piracy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ partialWatermark }),
      });
      if (!res.ok) throw new Error('Investigation failed');
      const data = await res.json();
      return data.data;
    },
  });
}

export default function AntiPiracyDashboard() {
  const [page, setPage] = useState(1);
  const [severityFilter, setSeverityFilter] = useState('');
  const [eventTypeFilter, setEventTypeFilter] = useState('');
  const [forensicQuery, setForensicQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'events' | 'forensics' | 'risk'>('events');

  const { data, isLoading, refetch } = useAntiPiracyData({ page, severity: severityFilter, eventType: eventTypeFilter });
  const forensics = useForensicInvestigation();

  const events = data?.events ?? [];
  const pagination = data?.pagination ?? { page: 1, pages: 1, total: 0 };
  const highRiskUsers = data?.highRiskUsers ?? [];

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center">
            <ShieldAlert size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black text-gray-900">Anti-Piracy Dashboard</h1>
            <p className="text-xs text-gray-500 font-medium">Forensic content protection monitoring</p>
          </div>
        </div>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-xs font-bold text-gray-600 transition-all"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Events', value: pagination.total, icon: <Activity size={18} />, color: 'text-blue-600 bg-blue-50' },
          { label: 'Critical Events', value: events.filter((e: Record<string, string>) => e.severity === 'critical').length, icon: <AlertTriangle size={18} />, color: 'text-red-600 bg-red-50' },
          { label: 'Recording Detections', value: events.filter((e: Record<string, string>) => e.event_type === 'recording_detected').length, icon: <Monitor size={18} />, color: 'text-orange-600 bg-orange-50' },
          { label: 'High-Risk Users', value: highRiskUsers.length, icon: <Users size={18} />, color: 'text-purple-600 bg-purple-50' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className={`w-8 h-8 rounded-lg ${stat.color} flex items-center justify-center mb-3`}>
              {stat.icon}
            </div>
            <p className="text-2xl font-black text-gray-900">{stat.value}</p>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {[
          { id: 'events', label: 'Events' },
          { id: 'forensics', label: 'Forensic Investigation' },
          { id: 'risk', label: 'High-Risk Users' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === tab.id ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Events Tab */}
      {activeTab === 'events' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Filters */}
          <div className="p-4 border-b border-gray-100 flex gap-3 flex-wrap">
            <select
              value={severityFilter}
              onChange={(e) => { setSeverityFilter(e.target.value); setPage(1); }}
              className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-2 text-xs font-bold text-gray-600 outline-none"
            >
              <option value="">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <select
              value={eventTypeFilter}
              onChange={(e) => { setEventTypeFilter(e.target.value); setPage(1); }}
              className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-2 text-xs font-bold text-gray-600 outline-none"
            >
              <option value="">All Event Types</option>
              <option value="screenshot_attempt">Screenshot Attempt</option>
              <option value="recording_detected">Recording Detected</option>
              <option value="devtools_open">DevTools Open</option>
              <option value="automation_detected">Automation Detected</option>
              <option value="tamper_detected">Tamper Detected</option>
              <option value="iframe_embed">iFrame Embed</option>
              <option value="url_share_attempt">URL Share Attempt</option>
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            {isLoading ? (
              <div className="p-8 text-center text-gray-400 text-sm">Loading events...</div>
            ) : events.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-sm">No events found</div>
            ) : (
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100">
                  <tr>
                    <th className="px-5 py-3">Event</th>
                    <th className="px-5 py-3">Severity</th>
                    <th className="px-5 py-3">User</th>
                    <th className="px-5 py-3">Material</th>
                    <th className="px-5 py-3">IP</th>
                    <th className="px-5 py-3">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {events.map((event: Record<string, unknown>) => (
                    <tr key={event.id as string} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-gray-400">
                            {EVENT_ICONS[event.event_type as string] ?? <Activity size={14} />}
                          </span>
                          <span className="text-xs font-bold text-gray-700">
                            {(event.event_type as string).replace(/_/g, ' ')}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase border ${SEVERITY_COLORS[event.severity as string] ?? 'bg-gray-100 text-gray-600'}`}>
                          {event.severity as string}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span className="text-xs font-medium text-gray-600">
                          {(event.user as { email?: string })?.email ?? 'Unknown'}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span className="text-xs font-medium text-gray-500 max-w-[120px] truncate block">
                          {(event.material as { title_en?: string })?.title_en ?? 'Unknown'}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span className="text-[10px] font-mono text-gray-400">{event.ip_address as string ?? '-'}</span>
                      </td>
                      <td className="px-5 py-3">
                        <span className="text-[10px] text-gray-400">
                          {new Date(event.created_at as string).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-gray-100 flex justify-between items-center">
            <span className="text-xs text-gray-400 font-bold">{pagination.total} total events</span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
                className="px-3 py-1.5 bg-gray-100 rounded-lg text-xs font-bold disabled:opacity-40 hover:bg-gray-200 transition-all"
              >
                Prev
              </button>
              <span className="px-3 py-1.5 text-xs font-bold text-gray-500">
                {page} / {pagination.pages}
              </span>
              <button
                disabled={page >= pagination.pages}
                onClick={() => setPage(p => p + 1)}
                className="px-3 py-1.5 bg-gray-100 rounded-lg text-xs font-bold disabled:opacity-40 hover:bg-gray-200 transition-all"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Forensic Investigation Tab */}
      {activeTab === 'forensics' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
          <div>
            <h3 className="text-base font-bold text-gray-900 mb-1">Watermark Forensic Investigation</h3>
            <p className="text-xs text-gray-500">
              Enter a partial watermark fragment from a leaked screenshot or recording to identify the source user.
              Works with fragments like user IDs, session IDs, email hashes, or nonces visible in leaked content.
            </p>
          </div>

          <div className="flex gap-3">
            <input
              type="text"
              value={forensicQuery}
              onChange={(e) => setForensicQuery(e.target.value)}
              placeholder="Enter watermark fragment (e.g. A1B2C3D4 or SID:ABCD1234)…"
              className="flex-1 bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm font-mono outline-none focus:border-blue-300"
            />
            <button
              onClick={() => forensics.mutate(forensicQuery)}
              disabled={!forensicQuery.trim() || forensics.isPending}
              className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-xl font-bold text-sm hover:bg-red-700 disabled:opacity-40 transition-all"
            >
              <Search size={16} />
              {forensics.isPending ? 'Investigating…' : 'Investigate'}
            </button>
          </div>

          {forensics.data && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-gray-700">
                  {forensics.data.totalMatches} candidate session(s) found for &quot;{forensics.data.query}&quot;
                </span>
              </div>
              <div className="space-y-3">
                {forensics.data.candidates.map((candidate: Record<string, unknown>, i: number) => (
                  <div key={candidate.logId as string} className="border border-gray-100 rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                        Match #{i + 1} — Score: {candidate.matchScore as number}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">
                        {new Date(candidate.timestamp as string).toLocaleString()}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-[11px]">
                      {[
                        { label: 'User ID', value: (candidate.watermarkFragment as Record<string, string>)?.userId },
                        { label: 'Email Hash', value: (candidate.watermarkFragment as Record<string, string>)?.emailHash },
                        { label: 'Session ID', value: (candidate.watermarkFragment as Record<string, string>)?.sessionId },
                        { label: 'IP Region', value: (candidate.watermarkFragment as Record<string, string>)?.ipRegion },
                      ].map(field => (
                        <div key={field.label} className="bg-gray-50 rounded-lg p-2">
                          <p className="text-gray-400 font-bold uppercase text-[9px] mb-0.5">{field.label}</p>
                          <p className="font-mono font-bold text-gray-800">{field.value ?? '-'}</p>
                        </div>
                      ))}
                    </div>
                    <p className="text-[10px] text-gray-400">
                      DB Session: <span className="font-mono">{candidate.sessionId as string ?? 'N/A'}</span>
                      {' | '}
                      IP: <span className="font-mono">{candidate.ipAddress as string ?? 'N/A'}</span>
                    </p>
                  </div>
                ))}
                {forensics.data.candidates.length === 0 && (
                  <div className="text-sm text-gray-400 text-center py-4">No matching sessions found for this fragment.</div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* High-Risk Users Tab */}
      {activeTab === 'risk' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h3 className="font-bold text-gray-900">High-Risk Users</h3>
            <p className="text-xs text-gray-500 mt-0.5">Ranked by cumulative piracy risk score across all sessions</p>
          </div>
          <div className="divide-y divide-gray-50">
            {highRiskUsers.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-sm">No high-risk users detected</div>
            ) : highRiskUsers.map((u: Record<string, unknown>, i: number) => (
              <div key={u.userId as string} className="px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${
                    i === 0 ? 'bg-red-100 text-red-700' : i === 1 ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {i + 1}
                  </span>
                  <span className="text-sm font-bold text-gray-700 font-mono">{u.userId as string}</span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp size={14} className="text-red-500" />
                  <span className="text-sm font-black text-red-600">
                    Risk Score: {(u._sum as Record<string, number>)?.piracyRiskScore ?? 0}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
