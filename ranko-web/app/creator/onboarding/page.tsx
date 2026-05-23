'use client';

import React, { useState } from 'react';
import { ShieldCheck, Award, TrendingUp, CheckCircle } from 'lucide-react';
import { useCreatorOnboarding } from '@/features/creator/useCreatorOnboarding';
import { useRouter } from 'next/navigation';

export default function CreatorOnboardingPage() {
  const { status, applyAsCreator, isApplying } = useCreatorOnboarding();
  const [bio, setBio] = useState('');
  const router = useRouter();

  if (status === 'verified') {
    router.push('/creator');
    return null;
  }

  if (status === 'pending') {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-20 h-20 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mb-6">
          <ShieldCheck size={40} />
        </div>
        <h2 className="text-3xl font-black text-gray-900 mb-2">Application Under Review</h2>
        <p className="text-gray-500 text-center max-w-md">
          Your creator application has been submitted and is currently under review by our moderation team. You will be notified once approved.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">
      <div className="text-center py-10">
        <h1 className="text-4xl font-black text-gray-900 mb-4">Become a Creator</h1>
        <p className="text-gray-500 max-w-xl mx-auto">
          Share your knowledge with thousands of students, earn for every sale, and build your personal brand on Ranko.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Award size={24} />
          </div>
          <h3 className="font-bold text-gray-900 mb-2">Share Knowledge</h3>
          <p className="text-xs text-gray-500">Upload high-quality PDFs and Video lectures to help students crack their exams.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center">
          <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <TrendingUp size={24} />
          </div>
          <h3 className="font-bold text-gray-900 mb-2">Earn Money</h3>
          <p className="text-xs text-gray-500">Set your own prices and earn a revenue share for every purchase made by students.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center">
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <ShieldCheck size={24} />
          </div>
          <h3 className="font-bold text-gray-900 mb-2">Trusted Platform</h3>
          <p className="text-xs text-gray-500">Your content is protected with secure access and signed URLs to prevent piracy.</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Creator Application</h2>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Short Bio / Qualification</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us about your teaching experience and qualifications..."
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all min-h-[120px]"
            />
          </div>
          <div className="bg-blue-50 p-4 rounded-xl flex gap-3 text-blue-800 text-sm">
             <CheckCircle size={20} className="shrink-0 text-blue-600" />
             <p>By applying, you agree to our Creator Terms of Service. Note that all uploaded content will undergo a maker/checker review process before being published.</p>
          </div>
          <button
            onClick={() => applyAsCreator(bio)}
            disabled={!bio || isApplying}
            className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all disabled:opacity-50 shadow-lg shadow-blue-500/20"
          >
            {isApplying ? 'Submitting...' : 'Submit Application'}
          </button>
        </div>
      </div>
    </div>
  );
}
