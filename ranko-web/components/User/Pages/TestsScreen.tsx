'use client';

import React, { useState } from 'react';
import {
  FileText, BookOpen, Clock, Target,
  ChevronRight, Bookmark, MoreVertical,
  ChevronDown, Filter, RotateCcw, ArrowRight,
  TrendingUp, Award, Timer, CheckCircle
} from 'lucide-react';

const testStats = [
  { label: 'Full Length Tests', count: 24, icon: <FileText size={20} />, color: 'text-blue-600', bg: 'bg-blue-50' },
  { label: 'Topic Tests', count: 156, icon: <BookOpen size={20} />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { label: 'PYQ Tests', count: 320, icon: <RotateCcw size={20} />, color: 'text-purple-600', bg: 'bg-purple-50' },
  { label: 'Mock Tests', count: 12, icon: <Target size={20} />, color: 'text-orange-600', bg: 'bg-orange-50' },
];

const testList = [
  {
    title: 'TNPSC Group 4 – Full Length Test 01',
    type: 'Full Length Test',
    questions: '100 Questions',
    duration: '120 Min',
    marks: '200 Marks',
    difficulty: 'Medium',
    difficultyColor: 'text-blue-600 bg-blue-50',
    attempts: 'Attempted by 12.5K Students',
    icon: <FileText size={24} className="text-blue-600" />,
    iconBg: 'bg-blue-50'
  },
  {
    title: 'TNUSRB SI – Full Length Test 02',
    type: 'Full Length Test',
    questions: '200 Questions',
    duration: '180 Min',
    marks: '400 Marks',
    difficulty: 'Hard',
    difficultyColor: 'text-red-600 bg-red-50',
    attempts: 'Attempted by 8.7K Students',
    icon: <FileText size={24} className="text-emerald-600" />,
    iconBg: 'bg-emerald-50'
  },
  {
    title: 'TNPSC Group 2 – General Studies Test',
    type: 'Topic Test',
    questions: '150 Questions',
    duration: '90 Min',
    marks: '150 Marks',
    difficulty: 'Medium',
    difficultyColor: 'text-blue-600 bg-blue-50',
    attempts: 'Attempted by 6.3K Students',
    icon: <BookOpen size={24} className="text-purple-600" />,
    iconBg: 'bg-purple-50'
  },
  {
    title: 'TNPSC Group 4 – Mental Ability Test',
    type: 'Topic Test',
    questions: '100 Questions',
    duration: '90 Min',
    marks: '100 Marks',
    difficulty: 'Easy',
    difficultyColor: 'text-emerald-600 bg-emerald-50',
    attempts: 'Attempted by 9.1K Students',
    icon: <Target size={24} className="text-orange-600" />,
    iconBg: 'bg-orange-50'
  },
  {
    title: 'TNPSC Group 1 – PYQ Test (2023)',
    type: 'PYQ Test',
    questions: '200 Questions',
    duration: '180 Min',
    marks: '400 Marks',
    difficulty: 'Hard',
    difficultyColor: 'text-red-600 bg-red-50',
    icon: <RotateCcw size={24} className="text-red-500" />,
    iconBg: 'bg-red-50'
  },
  {
    title: 'TNUSRB SI – Mock Test 01',
    type: 'Mock Test',
    questions: '200 Questions',
    duration: '180 Min',
    marks: '400 Marks',
    difficulty: 'Medium',
    difficultyColor: 'text-blue-600 bg-blue-50',
    icon: <Target size={24} className="text-cyan-500" />,
    iconBg: 'bg-cyan-50'
  },
];

import dynamic from 'next/dynamic';

const TestsScreenClient = dynamic(() => import('./TestsScreenClient').then(m => m.TestsScreenClient), { ssr: false });

export function TestsScreen() {
  return (
    <div>
      <TestsScreenClient />
    </div>
  );
}
