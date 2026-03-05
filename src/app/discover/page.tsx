// import { useState } from 'react';
// import { Search, X } from 'lucide-react';
// import { motion } from 'framer-motion';
// import axios from 'axios';

// // Types
// interface BookDetails {
//   id: number;
//   title: string;
//   author: string;
//   description: string;
//   thumbnail: string;
//   source: string;
// }

// interface SearchResult {
//   book: BookDetails;
//   image: string;
// }

// interface BookResult extends BookDetails {
//   matches: number;
//   matchedPages: string[];
// }

// interface SearchProps {
//   onSearchResults: (results: BookResult[], searchTerm: string) => void;
// }

// export default function KeywordSearch({ onSearchResults }: SearchProps) {
//   const [query, setQuery] = useState('');
//   const [focused, setFocused] = useState(false);
//   const [loading, setLoading] = useState(false);

//   // 🔍 Search Function
//   const handleSearch = async () => {
//     if (!query.trim()) return;

//     setLoading(true);
//     try {
//       const { data } = await axios.get<SearchResult[]>(
//         `http://10.4.16.40:6556/search/api/search/?q=${encodeURIComponent(
//           query
//         )}&reduce_type=and&exact_match=on`
//       );

//       const map = new Map<number, BookResult>();
//       data.forEach(({ book, image }) => {
//         if (!map.has(book.id)) {
//           map.set(book.id, { ...book, matches: 1, matchedPages: [image] });
//         } else {
//           const b = map.get(book.id)!;
//           b.matches++;
//           if (!b.matchedPages.includes(image)) b.matchedPages.push(image);
//         }
//       });

//       const results = Array.from(map.values()).sort(
//         (a, b) => b.matches - a.matches
//       );

//       onSearchResults(results, query);
//     } catch (err) {
//       console.error('❌ Search error:', err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
//       <motion.div
//         animate={{ width: focused ? 500 : 320 }}
//         transition={{ type: 'spring', stiffness: 200, damping: 20 }}
//         className="relative"
//       >
//         {/* Search Icon */}
//         <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />

//         {/* Input */}
//         <input
//           type="text"
//           value={query}
//           onFocus={() => setFocused(true)}
//           onBlur={() => setFocused(false)}
//           onChange={(e) => setQuery(e.target.value)}
//           onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
//           placeholder="Search books..."
//           className="w-full pl-10 pr-20 py-3 rounded-full 
//                      bg-white/10 backdrop-blur-md text-white placeholder-gray-400 
//                      border border-gray-600 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/40 
//                      outline-none transition text-sm shadow-lg"
//         />

//         {/* Clear Button */}
//         {query && !loading && (
//           <button
//             onClick={() => setQuery('')}
//             className="absolute right-10 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition"
//           >
//             <X size={18} />
//           </button>
//         )}

//         {/* Search Button */}
//         <button
//           onClick={handleSearch}
//           disabled={loading}
//           className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 
//                      bg-cyan-500 hover:bg-cyan-600 text-white text-xs rounded-full shadow 
//                      disabled:opacity-50 disabled:cursor-not-allowed transition"
//         >
//           {loading ? '...' : 'Go'}
//         </button>
//       </motion.div>
//     </div>
//   );
// }'use client';

'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, BookOpen, SlidersHorizontal, LoaderCircle, ServerCrash } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { toast } from 'sonner'; // Keep this import to trigger toasts
import { useSearchStore } from '../store/searchStore';

// Types
interface BookDetails { id: number; title: string; author: string; description: string; thumbnail: string; source: string; }
interface SearchResult { book: BookDetails; image: string; }
interface BookResult extends BookDetails { matches: number; matchedPages: string[]; }

// UI Components (SearchBar, FilterPanel, ResultCard, EmptyState)
// ... (These small components can remain the same as the previous version)

const SearchBar = ({ searchTerm, setSearchTerm, onSearch, loading }) => ( <div className="relative w-full"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} /><input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && onSearch()} placeholder="Search Keywords ..." className="w-full pl-12 pr-28 py-4 rounded-lg bg-slate-800 border border-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 outline-none transition-all duration-300" /><button onClick={onSearch} disabled={loading} className="absolute right-2.5 top-1/2 -translate-y-1/2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-md disabled:opacity-60 disabled:cursor-not-allowed transition-colors">{loading ? (<LoaderCircle className="animate-spin" size={20} />) : ('Search')}</button></div> );
const FilterPanel = ({ bookType, setBookType, sort, setSort, allWords, setAllWords, exactMatch, setExactMatch }) => ( <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden"><div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-4 text-slate-300 text-sm mt-4 bg-slate-800/50 border border-slate-700 rounded-lg p-4"><label className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors"><input type="checkbox" checked={allWords} onChange={() => setAllWords(!allWords)} className="w-4 h-4 accent-blue-500 bg-slate-700 border-slate-600 rounded" /> All Words</label><label className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors"><input type="checkbox" checked={exactMatch} onChange={() => setExactMatch(!exactMatch)} className="w-4 h-4 accent-blue-500 bg-slate-700 border-slate-600 rounded" /> Exact Match</label><div className="flex items-center gap-2"><span className="text-slate-400">Type:</span><select value={bookType} onChange={(e) => setBookType(e.target.value)} className="bg-slate-800 border border-slate-700 rounded px-2 py-1 outline-none focus:border-blue-500"><option value="all">All</option><option value="review">Review</option><option value="debate">Debate</option><option value="resume">Resume</option></select></div><div className="flex items-center gap-2"><span className="text-slate-400">Sort:</span><select value={sort} onChange={(e) => setSort(e.target.value)} className="bg-slate-800 border border-slate-700 rounded px-2 py-1 outline-none focus:border-blue-500"><option value="matches">Relevance</option><option value="alpha">Alphabetical</option></select></div></div></motion.div> );
const ResultCard = ({ book, index, onClick }) => ( <motion.button key={book.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05, duration: 0.3 }} onClick={onClick} className="w-full text-left bg-slate-800 rounded-lg overflow-hidden border border-slate-700 hover:border-blue-500/80 hover:bg-slate-700/50 transition-all duration-300 group"><div className="h-40 w-full overflow-hidden"><img src={book.thumbnail} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /></div><div className="p-4 flex flex-col flex-grow"><h3 className="font-bold text-base text-slate-100 flex-grow group-hover:text-blue-400 transition-colors">{book.title}</h3><p className="text-xs text-slate-400 mt-1">{book.author}</p><div className="mt-4 flex justify-between items-center"><span className="text-xs font-semibold text-blue-400 bg-blue-500/10 px-2 py-1 rounded">Matches: {book.matches}</span><span className="text-xs font-semibold text-slate-300 group-hover:text-white">View Document →</span></div></div></motion.button> );
const EmptyState = ({ message, icon }) => ( <div className="text-center py-20">{icon}<p className="mt-4 text-slate-400">{message}</p></div> );


export default function DiscoverPage() {
  const router = useRouter();
  const { setSearchResults } = useSearchStore();

  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<BookResult[]>([]);
  const [bookType, setBookType] = useState('all');
  const [sort, setSort] = useState('matches');
  const [allWords, setAllWords] = useState(true);
  const [exactMatch, setExactMatch] = useState(true);
  const [hasSearched, setHasSearched] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = async () => {
    if (!searchTerm.trim()) { toast.error("Please enter a search term."); return; }
    setLoading(true);
    setResults([]);
    setHasSearched(true);
    toast.loading("Searching for books...");

    try {
      const { data } = await axios.get<SearchResult[]>(`http://10.4.16.40:6556/search/api/search/?q=${encodeURIComponent(searchTerm)}&reduce_type=${allWords ? 'and' : 'or'}&exact_match=${exactMatch ? 'on' : 'off'}`);
      const map = new Map<number, BookResult>();
      data.forEach(({ book, image }) => {
        if (!map.has(book.id)) { map.set(book.id, { ...book, matches: 1, matchedPages: [image] }); }
        else { const b = map.get(book.id)!; b.matches++; if (!b.matchedPages.includes(image)) b.matchedPages.push(image); }
      });

      let processedResults = Array.from(map.values());
      if (bookType !== 'all') { processedResults = processedResults.filter(b => b.source === bookType); }
      processedResults.sort((a, b) => {
        if (sort === 'alpha') return a.title.localeCompare(b.title);
        return b.matches - a.matches;
      });

      setResults(processedResults);
      setSearchResults(processedResults, searchTerm);

      toast.dismiss();
      if (processedResults.length > 0) { toast.success(`${processedResults.length} books found.`); }
      else { toast.info("No books found matching your criteria."); }
    } catch (err) {
      toast.dismiss();
      toast.error("Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResultClick = (index: number) => {
    router.push(`/search-results?index=${index}`);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4 font-sans">
      {/* ❌ The Toaster component has been REMOVED from here */}
      <motion.div
        className="w-full max-w-4xl mx-auto flex flex-col transition-all duration-500"
        animate={{ paddingTop: hasSearched ? '4rem' : '20vh' }}
      >
        <div className="w-full flex flex-col items-center text-center">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="flex items-center gap-3">
              <BookOpen className="w-10 h-10 text-blue-400"/>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Keyword Search in PUNJAB VIDHAN SABHA Debates</h1>
            </div>
            {!hasSearched && <p className="text-lg text-slate-400 mt-4">Discover KeywordSearch from the PUNJAB VIDHAN SABHA Debates</p>}
          </motion.div>

          <div className="w-full max-w-2xl mt-8 space-y-4">
            <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} onSearch={handleSearch} loading={loading} />
            <button onClick={() => setShowFilters(!showFilters)} className="text-sm text-slate-400 hover:text-white flex items-center gap-2 transition-colors">
                <SlidersHorizontal size={14}/>
                {showFilters ? 'Hide' : 'Show'} Advanced Filters
            </button>
            <AnimatePresence>
                {showFilters && <FilterPanel {...{ bookType, setBookType, sort, setSort, allWords, setAllWords, exactMatch, setExactMatch }} />}
            </AnimatePresence>
          </div>
        </div>

        <div className="w-full mt-12">
          <AnimatePresence>
            {hasSearched && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {loading && (<EmptyState message="Searching the archives..." icon={<LoaderCircle className="w-10 h-10 mx-auto text-blue-500 animate-spin" />} />)}
                {!loading && results.length === 0 && (<EmptyState message="No documents found for your search." icon={<ServerCrash className="w-10 h-10 mx-auto text-slate-500" />} />)}
                {!loading && results.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {results.map((book, index) => (
                      <ResultCard key={book.id} book={book} index={index} onClick={() => handleResultClick(index)} />
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}