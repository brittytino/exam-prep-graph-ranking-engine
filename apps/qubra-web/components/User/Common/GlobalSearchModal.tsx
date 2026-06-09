import React, { useState, useEffect, useRef } from 'react';
import { Search, X, BookOpen, HelpCircle, Loader2, FileText, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useDebounce } from 'use-debounce';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GlobalSearchModal({ isOpen, onClose }: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [debouncedQuery] = useDebounce(query, 300);
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeScope, setActiveScope] = useState<'all' | 'materials' | 'questions'>('all');
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
      setQuery('');
      setResults([]);
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    const fetchResults = async () => {
      if (!debouncedQuery.trim()) {
        setResults([]);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}&scope=${activeScope}&limit=10`);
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

  if (!isOpen) return null;

  const handleResultClick = (item: any) => {
    onClose();
    if (item.entityType === 'material') {
      router.push(`/user/materials?search=${item.id}`);
    } else if (item.entityType === 'question') {
      router.push(`/user/tests?search=${item.id}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-gray-100 max-h-[80vh]">
        
        {/* Search Input Area */}
        <div className="relative flex items-center px-6 py-4 border-b border-gray-100 bg-white z-10">
          <Search className="w-5 h-5 text-gray-400 mr-3" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search materials, questions, topics..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent border-none text-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-0"
          />
          {loading ? (
            <Loader2 className="w-5 h-5 text-blue-500 animate-spin ml-3" />
          ) : query ? (
            <button onClick={() => setQuery('')} className="p-1 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors ml-3">
              <X className="w-4 h-4" />
            </button>
          ) : null}
        </div>

        {/* Filters */}
        <div className="flex px-6 py-3 border-b border-gray-50 bg-gray-50/50 gap-2">
          {['all', 'materials', 'questions'].map(scope => (
            <button
              key={scope}
              onClick={() => setActiveScope(scope as any)}
              className={`px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest transition-all ${
                activeScope === scope 
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-200' 
                  : 'bg-white border border-gray-200 text-gray-500 hover:bg-gray-50'
              }`}
            >
              {scope}
            </button>
          ))}
        </div>

        {/* Results Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-gray-50/30">
          {!query ? (
            <div className="px-8 py-16 text-center">
              <Search className="w-12 h-12 text-gray-200 mx-auto mb-4" />
              <p className="text-gray-400 font-bold text-sm">Start typing to search across the platform</p>
              <div className="flex justify-center gap-4 mt-6">
                 <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 bg-white px-3 py-1.5 rounded-lg border border-gray-100 shadow-sm"><kbd className="bg-gray-100 px-1.5 py-0.5 rounded text-gray-500">↑</kbd> <kbd className="bg-gray-100 px-1.5 py-0.5 rounded text-gray-500">↓</kbd> to navigate</div>
                 <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 bg-white px-3 py-1.5 rounded-lg border border-gray-100 shadow-sm"><kbd className="bg-gray-100 px-1.5 py-0.5 rounded text-gray-500">Esc</kbd> to close</div>
              </div>
            </div>
          ) : results.length > 0 ? (
            <ul className="p-4 space-y-2">
              {results.map((item, index) => (
                <li key={item.id || index}>
                  <button
                    onClick={() => handleResultClick(item)}
                    className="w-full text-left p-4 bg-white border border-gray-100 rounded-2xl hover:border-blue-200 hover:shadow-md transition-all group flex items-start gap-4"
                  >
                    <div className={`p-3 rounded-xl shrink-0 ${
                      item.entityType === 'material' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'
                    }`}>
                      {item.entityType === 'material' ? <BookOpen size={20} /> : <HelpCircle size={20} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest ${
                          item.entityType === 'material' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
                        }`}>
                          {item.entityType}
                        </span>
                        {item.topicName && (
                          <span className="text-[10px] font-bold text-gray-400 truncate">{item.topicName}</span>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-gray-900 line-clamp-1 mb-1">{item.title}</h4>
                      {item.summary && (
                        <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">{item.summary}</p>
                      )}
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity p-2 text-gray-300 group-hover:text-blue-500">
                       <ArrowRight size={18} />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          ) : !loading ? (
            <div className="px-8 py-16 text-center">
              <FileText className="w-12 h-12 text-gray-200 mx-auto mb-4" />
              <p className="text-gray-900 font-bold mb-1">No results found</p>
              <p className="text-gray-400 text-sm">We couldn't find anything matching "{query}"</p>
            </div>
          ) : (
            <div className="px-8 py-16 flex justify-center">
               <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
          )}
        </div>
        
        {/* Footer */}
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
           <p className="text-[10px] font-bold text-gray-400">Search powered by Qubra Intelligence</p>
        </div>
      </div>
    </div>
  );
}
