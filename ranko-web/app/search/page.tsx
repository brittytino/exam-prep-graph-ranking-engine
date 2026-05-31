'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { Search, BookOpen, HelpCircle, Loader2, ArrowRight } from 'lucide-react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useDebounce } from 'use-debounce';

function SearchPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery] = useDebounce(query, 500);
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeScope, setActiveScope] = useState<'all' | 'materials' | 'questions'>('all');

  useEffect(() => {
    const fetchResults = async () => {
      if (!debouncedQuery.trim()) {
        setResults([]);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}&scope=${activeScope}&limit=20`);
        const data = await res.json();
        if (data.success && data.data) {
          setResults(data.data.items || []);
        } else {
          setResults([]);
        }
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [debouncedQuery, activeScope]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(query)}`);
  };

  const getIcon = (type: string) => {
    if (type === 'material') return <BookOpen className="w-5 h-5 text-emerald-500" />;
    return <HelpCircle className="w-5 h-5 text-purple-500" />;
  };

  const getTypeStyle = (type: string) => {
    if (type === 'material') return 'bg-emerald-50 text-emerald-600 border-emerald-100';
    return 'bg-purple-50 text-purple-600 border-purple-100';
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-6">
            <a href="/" className="text-xl font-black text-blue-600 flex-shrink-0">
              RANKO
            </a>
            <form onSubmit={handleSearch} className="flex-1 max-w-2xl relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search materials, questions, topics..."
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-gray-900 font-medium"
              />
              {loading && (
                <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-500 animate-spin" />
              )}
            </form>
          </div>
          
          {/* Scope Filters */}
          <div className="flex items-center gap-4 mt-6 ml-[90px] overflow-x-auto no-scrollbar">
            {[
              { id: 'all', label: 'All Results' },
              { id: 'materials', label: 'Study Materials' },
              { id: 'questions', label: 'Questions & Tests' }
            ].map(scope => (
              <button
                key={scope.id}
                onClick={() => setActiveScope(scope.id as any)}
                className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${
                  activeScope === scope.id 
                    ? 'bg-gray-900 text-white' 
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                {scope.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Results Area */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 ml-[90px]">
        {debouncedQuery.trim() === '' ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-500 mb-4">
              <Search className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Search Ranko</h2>
            <p className="text-gray-500 font-medium">Type a keyword to find study materials and questions.</p>
          </div>
        ) : results.length === 0 && !loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <h2 className="text-xl font-bold text-gray-900 mb-2">No results found</h2>
            <p className="text-gray-500 font-medium">We couldn&apos;t find anything matching &quot;{debouncedQuery}&quot;</p>
          </div>
        ) : (
          <div className="space-y-4 max-w-3xl">
            {results.map((item, index) => (
              <div 
                key={index} 
                className="bg-white p-5 rounded-2xl border border-gray-100 hover:border-blue-200 hover:shadow-md transition-all cursor-pointer group"
                onClick={() => {
                  if (item.entityType === 'material') router.push(`/user/materials?search=${item.id}`);
                  else if (item.entityType === 'question') router.push(`/user/tests?search=${item.id}`);
                }}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl border ${getTypeStyle(item.entityType)}`}>
                    {getIcon(item.entityType)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                        {item.entityType}
                      </span>
                      {item.language && (
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-[10px] font-bold uppercase">
                          {item.language}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="text-sm text-gray-500 line-clamp-2">
                      {item.description || 'No description available for this item.'}
                    </p>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors shrink-0">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center"><Loader2 className="w-8 h-8 text-blue-500 animate-spin" /></div>}>
      <SearchPageContent />
    </Suspense>
  );
}
