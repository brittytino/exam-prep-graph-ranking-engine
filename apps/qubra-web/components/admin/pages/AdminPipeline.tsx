'use client';

import React, { useState, useEffect, useRef } from 'react';
import { fetchApi } from '@/lib/api';

interface UploadBatch {
  id: string;
  type: string;
  status: string;
  totalItems: number;
  processedItems: number;
  approvedCount: number;
  duplicateCount: number;
  rejectedCount: number;
  createdAt: string;
}

export function AdminPipeline() {
  const [batches, setBatches] = useState<UploadBatch[]>([]);
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const [batchDetails, setBatchDetails] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [scraping, setScraping] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadBatches();
    const interval = setInterval(loadBatches, 10000); // Poll batches every 10s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (selectedBatchId) {
      loadBatchDetails(selectedBatchId);
      interval = setInterval(() => loadBatchDetails(selectedBatchId), 3000);
    }
    return () => clearInterval(interval);
  }, [selectedBatchId]);

  const loadBatches = async () => {
    try {
      const data = await fetchApi('/api/creator/batches?limit=10');
      setBatches(data);
    } catch (e) {
      console.error('Failed to load batches', e);
    }
  };

  const loadBatchDetails = async (id: string) => {
    try {
      const data = await fetchApi(`/api/creator/batches/${id}`);
      setBatchDetails(data);
    } catch (e) {
      console.error('Failed to load batch details', e);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('tags', 'admin-upload');
    formData.append('difficulty', 'MEDIUM');
    formData.append('subjectId', 'admin');

    const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.csv');
    const endpoint = isExcel ? '/api/creator/upload/excel' : '/api/creator/upload/ocr';

    try {
      // Direct fetch for multipart/form-data
      const res = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('Upload failed');
      const data = await res.json();
      loadBatches();
      setSelectedBatchId(data.data.batchId);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const triggerScrape = async () => {
    setScraping(true);
    try {
      await fetchApi('/api/alerts/tnpsc/scrape', { method: 'POST' });
      alert('Scraper triggered successfully!');
    } catch (e: any) {
      alert(e.message);
    } finally {
      setScraping(false);
    }
  };

  return (
    <div className="p-8 h-full overflow-y-auto bg-gray-50">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Data Pipeline</h1>
          <p className="text-gray-500">Manage uploads and background workers</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={triggerScrape}
            disabled={scraping}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
          >
            {scraping ? 'Scraping...' : 'Trigger TNPSC Scraper'}
          </button>
          
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept=".pdf,.xlsx,.csv,.jpg,.png"
            onChange={handleUpload}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            {uploading ? 'Uploading...' : 'Upload Questions'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 h-[calc(100vh-200px)]">
        {/* Batches List */}
        <div className="col-span-1 bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col">
          <div className="p-4 border-b border-gray-200 bg-gray-50 font-semibold text-gray-700">
            Recent Upload Batches
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
            {batches.map((batch) => (
              <div
                key={batch.id}
                onClick={() => setSelectedBatchId(batch.id)}
                className={`p-4 cursor-pointer hover:bg-blue-50 transition-colors ${
                  selectedBatchId === batch.id ? 'bg-blue-50 border-l-4 border-blue-600' : 'border-l-4 border-transparent'
                }`}
              >
                <div className="flex justify-between mb-1">
                  <span className="font-medium text-gray-900 truncate pr-2">
                    {batch.id.split('-')[0]}... ({batch.type})
                  </span>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    batch.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                    batch.status === 'FAILED' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700 animate-pulse'
                  }`}>
                    {batch.status}
                  </span>
                </div>
                <div className="text-sm text-gray-500 flex justify-between">
                  <span>{new Date(batch.createdAt).toLocaleString()}</span>
                  <span>{batch.processedItems}/{batch.totalItems}</span>
                </div>
              </div>
            ))}
            {batches.length === 0 && (
              <div className="p-8 text-center text-gray-500">No batches found</div>
            )}
          </div>
        </div>

        {/* Batch Details & Logs */}
        <div className="col-span-2 bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col">
          {batchDetails ? (
            <>
              <div className="p-6 border-b border-gray-200 bg-gray-50">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">Batch Details</h2>
                    <p className="text-sm text-gray-500">ID: {batchDetails.id}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    batchDetails.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                    batchDetails.status === 'FAILED' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {batchDetails.status}
                  </span>
                </div>
                
                <div className="grid grid-cols-4 gap-4">
                  <div className="bg-white p-3 rounded-lg border border-gray-200 text-center">
                    <p className="text-2xl font-bold text-gray-900">{batchDetails.totalItems}</p>
                    <p className="text-xs text-gray-500 uppercase">Total</p>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-green-200 text-center">
                    <p className="text-2xl font-bold text-green-600">{batchDetails.approvedCount}</p>
                    <p className="text-xs text-green-600 uppercase">Approved</p>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-orange-200 text-center">
                    <p className="text-2xl font-bold text-orange-500">{batchDetails.duplicateCount}</p>
                    <p className="text-xs text-orange-500 uppercase">Duplicate</p>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-red-200 text-center">
                    <p className="text-2xl font-bold text-red-500">{batchDetails.rejectedCount}</p>
                    <p className="text-xs text-red-500 uppercase">Rejected</p>
                  </div>
                </div>
              </div>
              
              <div className="p-4 bg-gray-900 text-gray-300 font-mono text-sm flex-1 overflow-y-auto">
                {batchDetails.processingLog ? (
                  <pre className="whitespace-pre-wrap">
                    {typeof batchDetails.processingLog === 'string' 
                      ? batchDetails.processingLog 
                      : JSON.stringify(batchDetails.processingLog, null, 2)}
                  </pre>
                ) : (
                  <p className="text-gray-500 italic">No logs available.</p>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              Select a batch to view details and logs
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
