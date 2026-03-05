'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Send,
  MessageCircle,
  Book,
  Loader2,
  ArrowLeft,
  ArrowRight,
  History,
} from 'lucide-react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/utils';

// ---------------- Types ----------------
export interface SourceDocument {
  page_id: number;
  book_id: number;
  full_text?: string[];
}

export interface QnAResult {
  question: string;
  answer: string;
  sources: { book_id: number; book_name: string; pages: number[] }[];
}

export interface QnAInputProps {
  onAsk: (question: string) => void;
  isLoading: boolean;
  isCentered: boolean;
  placeholder: string;
}

interface QnAResultProps {
  result: QnAResult;
  onSelectSource: (book: { book_id: number; book_name: string; pages: number[] }) => void;
}

interface SourceViewProps {
  bookId: number;
  pages: number[];
  onClose: () => void;
}

// ---------------- API Endpoints ----------------
const QNA_API_ENDPOINT = 'http://10.4.16.40:7000/vidhan-sabha-ask/';
const BOOK_API_ENDPOINT = 'http://10.4.16.40:6556/search/api/book';

// ---------------- Logo ----------------
const YourLogo = () => (
  <div className="absolute top-[150px] left-1/2 -translate-x-1/2 flex items-center justify-center">
    <img
      src="/image.png"
      alt="Punjab Vidhan Sabha Search"
      className="w-[200px] h-[200px] object-contain opacity-90"
    />
  </div>
);

// ---------------- Input ----------------
const QnAInput: React.FC<QnAInputProps> = ({ onAsk, isLoading, isCentered, placeholder }) => {
  const [question, setQuestion] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q || isLoading) return;
    onAsk(q);
    setQuestion('');
  };

  return (
    <div
      className={cn(
        'w-full p-4 z-40 transition-all duration-500',
        isCentered
          ? 'absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2'
          : 'fixed bottom-8 left-0 right-0 backdrop-blur-md bg-gray-900/80'
      )}
    >
      <div
        className={cn(
          'max-w-xl mx-auto p-2 rounded-2xl shadow-2xl transition-all duration-300 bg-gray-900 border border-gray-700',
          isFocused ? 'shadow-orange-500/50 ring-2 ring-orange-500/50' : 'shadow-lg'
        )}
      >
        <form onSubmit={handleSubmit} className="flex items-center space-x-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={placeholder}
            disabled={isLoading}
            className="flex-grow p-2 text-md bg-transparent focus:outline-none text-white placeholder-gray-500 transition-all duration-500 font-poppins"
          />
          <button
            type="submit"
            disabled={!question.trim() || isLoading}
            className={cn(
              'p-2 rounded-xl transition-all duration-300 flex items-center justify-center',
              !question.trim() || isLoading
                ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-orange-500 to-orange-700 hover:from-orange-600 hover:to-orange-800 text-white shadow-md hover:shadow-lg'
            )}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </form>
      </div>
    </div>
  );
};

// ---------------- Result Display ----------------
const QnAResultDisplay: React.FC<QnAResultProps> = ({ result, onSelectSource }) => {
  const cleanAnswer = useMemo(
    () => result.answer.replace('<|assistant|>\n', '').trim(),
    [result.answer]
  );

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6 py-8">
      <div className="lg:col-span-3">
        <div className="p-4 rounded-xl bg-orange-900/50 mb-4 shadow-md border border-orange-800">
          <p className="font-semibold text-orange-200">Q: {result.question}</p>
        </div>

        <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700">
          <div className="flex items-start mb-4">
            <MessageCircle className="h-6 w-6 text-orange-500 mr-3 mt-1" />
            <h2 className="text-xl font-semibold text-white">Answer / उत्तर</h2>
          </div>

          <div className="prose prose-invert max-w-none text-gray-300 leading-relaxed">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {cleanAnswer}
            </ReactMarkdown>
          </div>
        </div>
      </div>

      <aside className="lg:col-span-1 space-y-4">
        <h3 className="text-lg font-semibold text-white">Sources</h3>

        {result.sources.map((src, idx) => (
          <div
            key={idx}
            onClick={() => onSelectSource(src)}
            className="p-3 bg-gray-800 rounded-lg shadow hover:shadow-md border border-gray-700 cursor-pointer transition-all"
          >
            <Book className="h-5 w-5 text-indigo-400 mb-2" />
            <p className="text-sm font-medium text-gray-300">{src.book_name}</p>
            <p className="text-xs text-gray-400 mt-1">
              Pages: {src.pages.slice(0, 6).join(', ')}{src.pages.length > 6 ? '…' : ''}
            </p>
          </div>
        ))}
      </aside>
    </div>
  );
};

// ---------------- Source Viewer ----------------
const SourceView: React.FC<SourceViewProps> = ({ bookId, pages, onClose }) => {
  const [pageIndex, setPageIndex] = useState(0);
  const [pageData, setPageData] = useState<{ image_url: string; text_content: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const pageId = pages[pageIndex];

  useEffect(() => {
    let cancelled = false;

    const fetchPage = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await axios.get(`${BOOK_API_ENDPOINT}/${bookId}/pages/`);
        const page = response.data.find((p: any) => p.id === pageId);

        if (!page) {
          if (!cancelled) setError('Page not found');
          return;
        }

        const textResponse = await axios.get(`http://10.4.16.40:6556${page.txt_file}`);

        if (!cancelled) {
          setPageData({
            image_url: `http://10.4.16.40:6556${page.image}`,
            text_content: textResponse.data,
          });
        }
      } catch {
        if (!cancelled) setError('Failed to load page');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchPage();
    return () => {
      cancelled = true;
    };
  }, [bookId, pageId]);

  return (
    <div className="max-w-6xl mx-auto p-4">
      <button onClick={onClose} className="flex items-center text-indigo-400 hover:text-indigo-200 mb-6">
        <ArrowLeft className="h-5 w-5 mr-2" /> Back to Answer
      </button>

      {isLoading ? (
        <div className="flex justify-center items-center py-10">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
        </div>
      ) : error ? (
        <div className="p-4 bg-red-900 border border-red-700 text-red-300 rounded">{error}</div>
      ) : (
        pageData && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-gray-800 p-4 rounded-xl shadow-lg">
              <h3 className="text-lg font-semibold mb-2 text-white">Page {pageId}</h3>
              <img
                src={pageData.image_url}
                alt=""
                className="rounded-lg w-full object-contain max-h-[80vh]"
              />
            </div>

            <div className="bg-gray-800 p-4 rounded-xl shadow-lg overflow-y-auto max-h-[80vh]">
              <h3 className="text-lg font-semibold mb-2 text-white">Text Content</h3>
              <div className="text-gray-300 whitespace-pre-wrap leading-relaxed">
                {pageData.text_content}
              </div>
            </div>
          </div>
        )
      )}

      <div className="flex justify-between mt-6">
        <button
          onClick={() => setPageIndex((i) => i - 1)}
          disabled={pageIndex === 0}
          className="px-4 py-2 bg-gray-700 text-white rounded-lg disabled:opacity-40"
        >
          <ArrowLeft className="h-4 w-4 mr-2 inline" /> Prev
        </button>

        <button
          onClick={() => setPageIndex((i) => i + 1)}
          disabled={pageIndex === pages.length - 1}
          className="px-4 py-2 bg-gray-700 text-white rounded-lg disabled:opacity-40"
        >
          Next <ArrowRight className="h-4 w-4 ml-2 inline" />
        </button>
      </div>
    </div>
  );
};

// ---------------- Main Component ----------------
const Chat = () => {
  const [result, setResult] = useState<QnAResult | null>(null);
  const [history, setHistory] = useState<QnAResult[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSource, setSelectedSource] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<string | null>(null);

  const titleTexts = ['DRISHTI SABHA', 'दृष्टि सभा खोज इंजन', 'ਦ੍ਰਿਸ਼ਟੀ ਸਭਾ ਖੋਜ ਇੰਜਣ'];
  const placeholderTexts = [
    'Ask questions about Punjab Vidhan Sabha debates',
    'पंजाब विधान सभा बहसों के बारे में प्रश्न पूछें',
    'ਪੰਜਾਬ ਵਿਧਾਨ ਸਭਾ ਦੀਆਂ ਚਰਚਾਵਾਂ ਬਾਰੇ ਸਵਾਲ ਪੁੱਛੋ',
  ];
  const infoTexts = ['Ask your question...', 'अपना प्रश्न टाइप करें...', 'ਆਪਣਾ ਸਵਾਲ ਲਿਖੋ...'];

  const [currentIndex, setCurrentIndex] = useState(0);
  const titleText = titleTexts[currentIndex];
  const placeholderText = placeholderTexts[currentIndex];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((i) => (i + 1) % titleTexts.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const isInitial = !isLoading && !error && !result && !selectedSource;

  const fetchAnswer = async (question: string) => {
    setIsLoading(true);
    setError(null);
    setResult(null);
    setSelectedSource(null);
    setCurrentQuestion(question);

    try {
      const payload = {
        question,
        top_k: 20,
        enable_tts: false,
        voice_description: '',
      };

      const res = await fetch(QNA_API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const textData = await res.json();
      const answer = (textData.answer || '').trim();

      const sourcesArray =
        (textData.context?.find((i: any) => Array.isArray(i)) || []) as SourceDocument[];

      const grouped = sourcesArray.reduce((acc: any[], src) => {
        const found = acc.find((s) => s.book_id === src.book_id);
        if (found) found.pages.push(src.page_id);
        else acc.push({ book_id: src.book_id, pages: [src.page_id] });
        return acc;
      }, []);

      const sourcesWithNames = await Promise.all(
        grouped.slice(0, 5).map(async (g: any) => {
          try {
            const resp = await axios.get(`${BOOK_API_ENDPOINT}/${g.book_id}`);
            return { ...g, book_name: resp.data.name || `Book ${g.book_id}` };
          } catch {
            return { ...g, book_name: `Book ${g.book_id}` };
          }
        })
      );

      const newResult: QnAResult = {
        question,
        answer,
        sources: sourcesWithNames,
      };

      setResult(newResult);
      setHistory((prev) => [newResult, ...prev]);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch answer.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex flex-col pt-10 pb-44 lg:pb-32 sm:mx-4 md:mx-8 min-h-[calc(100vh-1px)] bg-black text-white">
      {/* History Toggle */}
      <button
        onClick={() => setShowHistory(!showHistory)}
        className="fixed top-6 right-6 bg-gray-800 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-700 z-50"
      >
        <History className="h-5 w-5" />
        {showHistory ? 'Close History' : 'History'}
      </button>

      {/* History Sidebar */}
      {showHistory && (
        <div className="fixed right-0 top-0 w-80 h-full bg-gray-900 border-l border-gray-700 p-4 overflow-y-auto z-40">
          <h2 className="text-xl font-semibold text-orange-400 mb-4">Previous Questions</h2>
          {history.length === 0 ? (
            <p className="text-gray-400">No history yet.</p>
          ) : (
            history.map((h, idx) => (
              <div
                key={idx}
                onClick={() => {
                  setResult(h);
                  setSelectedSource(null);
                  setShowHistory(false);
                }}
                className="mb-3 p-3 bg-gray-800 border border-gray-700 rounded hover:bg-gray-700 cursor-pointer"
              >
                <p className="text-white font-medium">Q: {h.question}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Landing */}
      {!selectedSource && isInitial && (
        <div className="flex flex-col items-center justify-center p-4">
          <YourLogo />
          <h1 className="text-5xl font-extrabold text-orange-500 mb-2 font-poppins">{titleText}</h1>
          <p className="text-2xl text-gray-400 font-medium mb-6">{infoTexts[currentIndex]}</p>
        </div>
      )}

      {/* Main Result Area */}
      {!selectedSource && (
        <main className="flex-grow">
          {isLoading && (
            <div className="flex flex-col justify-center items-center py-10">
              <p className="text-lg text-orange-400 font-semibold mb-4">Q: {currentQuestion}</p>
              <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
              <p className="ml-3 text-lg text-gray-300 mt-2">Searching for answer...</p>
            </div>
          )}
          {error && (
            <div className="p-4 bg-red-900 border border-red-700 rounded max-w-3xl mx-auto">
              {error}
            </div>
          )}
          {result && <QnAResultDisplay result={result} onSelectSource={setSelectedSource} />}
        </main>
      )}

      {/* Source View */}
      {selectedSource && (
        <SourceView
          bookId={selectedSource.book_id}
          pages={selectedSource.pages}
          onClose={() => setSelectedSource(null)}
        />
      )}

      {/* Search Input */}
      <QnAInput
        onAsk={fetchAnswer}
        isLoading={isLoading}
        isCentered={isInitial}
        placeholder={placeholderText}
      />
    </div>
  );
};

export default Chat;