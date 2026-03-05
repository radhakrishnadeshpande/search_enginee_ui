'use client';

import React, { useEffect, useRef, useState, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import jsPDF from "jspdf";
import { CropperRef, Cropper } from "react-advanced-cropper";
import "react-advanced-cropper/dist/style.css";
import { TransformWrapper, TransformComponent, MiniMap, useControls } from "react-zoom-pan-pinch";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeftIcon as BackToSearchIcon, ArrowUturnLeftIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpDownIcon, MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon, ArrowDownTrayIcon, XMarkIcon, ScissorsIcon, ArrowPathIcon, ArrowPathRoundedSquareIcon } from "@heroicons/react/24/outline";
import { toast, Toaster } from "sonner";
import { useSearchStore } from "../store/searchStore";

// Types
interface BookResult { id: number; title: string; author: string; description: string; thumbnail: string; source: string; matches: number; matchedPages: string[]; highlightedImages?: { [key: string]: { image_url: string; text_url: string; text_filename: string; }; }; }
interface BookPage { id: number; pagetitle: string; image: string; txt_file: string; }

const API_BASE_URL = "http://10.4.16.40:6556";

const Modal = ({ isOpen, onClose, title, children }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
        <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className="relative bg-white rounded-lg shadow-xl w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between p-4 border-b"><h3 className="text-lg font-semibold text-gray-800">{title}</h3><button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-200"><XMarkIcon className="w-6 h-6" /></button></div>
          <div className="p-6">{children}</div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

const ImageViewerControls = ({ rotationAngle, setRotationAngle }) => {
    const { zoomIn, zoomOut, resetTransform } = useControls();
    const controlButtonClass = "p-2.5 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-lg";
    return (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 p-2 bg-black/20 backdrop-blur-md rounded-lg">
            <button onClick={() => zoomOut()} className={controlButtonClass} title="Zoom Out"><MagnifyingGlassMinusIcon className="w-5 h-5"/></button>
            <button onClick={() => zoomIn()} className={controlButtonClass} title="Zoom In"><MagnifyingGlassPlusIcon className="w-5 h-5"/></button>
            <button onClick={() => resetTransform()} className={controlButtonClass} title="Reset View"><ArrowPathIcon className="w-5 h-5"/></button>
            <div className="w-px h-7 bg-white/20 mx-1"></div>
            <button onClick={() => setRotationAngle(prev => prev - 90)} className={controlButtonClass} title="Rotate Left"><ArrowUturnLeftIcon className="w-5 h-5"/></button>
            <button onClick={() => setRotationAngle(prev => prev + 90)} className={controlButtonClass} title="Rotate Right"><ArrowPathRoundedSquareIcon className="w-5 h-5 -scale-x-100"/></button>
            <span className="text-sm font-medium text-white bg-black/30 rounded-md w-14 text-center py-2.5">{rotationAngle % 360}°</span>
        </div>
    );
};

function SearchResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { results: allBooksFromStore, searchTerm, setSearchResults } = useSearchStore();

  const currentBookIndex = parseInt(searchParams.get("index") || "0", 10);

  const [currentBook, setCurrentBook] = useState<BookResult | null>(allBooksFromStore[currentBookIndex] || null);
  const [currentBookIdx, setCurrentBookIdx] = useState<number>(currentBookIndex);
  const [allBooks, setAllBooks] = useState<BookResult[]>(allBooksFromStore);
  
  const [isLoadingBook, setIsLoadingBook] = useState<boolean>(false);
  const [bookPages, setBookPages] = useState<BookPage[]>([]);
  const [currentBookPage, setCurrentBookPage] = useState(1);
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [isSidebarPagesOpen, setSidebarPagesOpen] = useState(true);
  const [isCropModalOpen, setCropModalOpen] = useState(false);
  const [isDownloadModalOpen, setDownloadModalOpen] = useState(false);
  const [rotationAngle, setRotationAngle] = useState(0);
  const cropperRef = useRef<CropperRef>(null);

  const fetchBookPages = useCallback(async (bookId: number) => {
    try {
      const response = await axios.get<BookPage[]>(`${API_BASE_URL}/search/api/book/${bookId}/pages/`);
      const pages = response.data;
      setBookPages(pages);
      if (currentBook && currentBook.matchedPages.length > 0 && pages.length > 0) {
        const firstMatch = currentBook.matchedPages[0];
        const pageNumberStr = firstMatch.split('/').pop()?.split('_')[1] || '';
        const pageIndex = pages.findIndex(p => p.pagetitle.includes(pageNumberStr));
        setCurrentBookPage(pageIndex !== -1 ? pageIndex + 1 : 1);
      }
    } catch (error) { toast.error("Failed to fetch book pages."); }
  }, [currentBook]);

  useEffect(() => {
    if (currentBook?.id) {
      fetchBookPages(currentBook.id);
    }
  }, [currentBook?.id, fetchBookPages]);

  const fetchHighlightedImages = async (book: BookResult) => {
    if (book.highlightedImages) return book;
    try {
      const res = await axios.post(`${API_BASE_URL}/search/api/matched_images/`, { record_id: book.id, q: searchTerm, reduce_type: "and", exact_match: "on" });
      return { ...book, highlightedImages: res.data.diction };
    } catch (error) {
      toast.error("Could not load highlighted images.");
      return book;
    }
  };

  const navigateToBook = async (newIndex: number) => {
    if (newIndex < 0 || newIndex >= allBooks.length || isLoadingBook) return;
    setIsLoadingBook(true);
    toast.loading("Loading next book...");

    const bookToLoad = allBooks[newIndex];
    const bookWithHighlights = await fetchHighlightedImages(bookToLoad);
    
    const updatedBooks = [...allBooks];
    updatedBooks[newIndex] = bookWithHighlights;
    setAllBooks(updatedBooks);
    setSearchResults(updatedBooks, searchTerm);

    setCurrentBook(bookWithHighlights);
    setCurrentBookIdx(newIndex);
    setCurrentMatchIndex(0);
    setRotationAngle(0);
    
    toast.dismiss();
    toast.success(`Loaded "${bookWithHighlights.title}"`);
    setIsLoadingBook(false);
  };
  
  const handleMatchedPageChange = (newIndex: number) => {
    if (!currentBook || newIndex < 0 || newIndex >= currentBook.matchedPages.length) return;
    setCurrentMatchIndex(newIndex);
    const matchedPageFile = currentBook.matchedPages[newIndex];
    const pageNumberStr = matchedPageFile.split('/').pop()?.split('_')[1] || '';
    const pageIndex = bookPages.findIndex(p => p.pagetitle.includes(pageNumberStr));
    if (pageIndex !== -1) setCurrentBookPage(pageIndex + 1);
  };

  const handleBookPageChange = (newPage: number) => { if (newPage >= 1 && newPage <= bookPages.length) setCurrentBookPage(newPage); };
  const downloadCroppedImage = () => { /* ... Function remains the same ... */ };
  const downloadContent = async (format: 'image' | 'pdf' | 'text') => { /* ... Function remains the same ... */ };

  if (!currentBook) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-100"><div className="text-center p-8"><h2 className="text-xl font-semibold text-slate-700">Could not find book data.</h2><p className="text-slate-500 mt-2">The session may have expired. Please search again.</p><button onClick={() => router.push('/discover')} className="mt-6 px-4 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 flex items-center gap-2 mx-auto"><BackToSearchIcon className="w-5 h-5" /> Back to Search</button></div></div>
    );
  }

  const currentPageImage = (currentBook.highlightedImages ? Object.values(currentBook.highlightedImages)[currentMatchIndex]?.image_url : null) || bookPages[currentBookPage - 1]?.image;

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      <Toaster position="top-right" richColors />
      <aside className="w-80 bg-white border-r flex flex-col h-screen flex-shrink-0">
        <div className="p-4 border-b"><button onClick={() => router.push('/discover')} className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-slate-700 text-white font-semibold rounded-md hover:bg-slate-800 transition-colors"><BackToSearchIcon className="w-5 h-5" /> Back to Search</button></div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
           <div className="bg-slate-100 p-3 rounded-lg border border-slate-200"><h3 className="font-bold text-slate-800">{currentBook.title}</h3><p className="text-sm text-slate-600 mt-1 line-clamp-3">{currentBook.description}</p></div>
            <div>
                <button onClick={() => setSidebarPagesOpen(!isSidebarPagesOpen)} className="w-full flex justify-between items-center p-3 bg-slate-200 rounded-md text-left font-semibold text-slate-700 hover:bg-slate-300">Page Navigation <ChevronUpDownIcon className={`w-5 h-5 transition-transform ${isSidebarPagesOpen ? 'rotate-180' : ''}`} /></button>
                <AnimatePresence>
                {isSidebarPagesOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <div className="p-4 bg-slate-50 rounded-b-md border border-t-0 border-slate-200 space-y-4">
                            <div><label className="text-sm font-medium text-slate-600">Matched Pages</label><div className="flex items-center gap-2 mt-1"><button onClick={() => handleMatchedPageChange(currentMatchIndex - 1)} disabled={currentMatchIndex === 0} className="p-2 rounded-md bg-white border border-slate-300 disabled:opacity-50"><ChevronLeftIcon className="w-4 h-4" /></button><span className="flex-1 text-center text-sm font-medium text-slate-700">{currentMatchIndex + 1} of {currentBook.matchedPages.length}</span><button onClick={() => handleMatchedPageChange(currentMatchIndex + 1)} disabled={currentMatchIndex >= currentBook.matchedPages.length - 1} className="p-2 rounded-md bg-white border border-slate-300 disabled:opacity-50"><ChevronRightIcon className="w-4 h-4" /></button></div></div>
                            <div><label className="text-sm font-medium text-slate-600">Book Pages</label><div className="flex items-center gap-2 mt-1"><button onClick={() => handleBookPageChange(currentBookPage - 1)} disabled={currentBookPage === 1} className="p-2 rounded-md bg-white border border-slate-300 disabled:opacity-50"><ChevronLeftIcon className="w-4 h-4" /></button><input type="number" value={currentBookPage} min={1} max={bookPages.length} onChange={(e) => handleBookPageChange(Number(e.target.value))} className="w-full text-center border border-slate-300 rounded-md p-1 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"/><span className="px-2 text-slate-500">/ {bookPages.length}</span><button onClick={() => handleBookPageChange(currentBookPage + 1)} disabled={currentBookPage >= bookPages.length} className="p-2 rounded-md bg-white border border-slate-300 disabled:opacity-50"><ChevronRightIcon className="w-4 h-4" /></button></div></div>
                        </div>
                    </motion.div>
                )}
                </AnimatePresence>
            </div>
        </div>
      </aside>
      <main className="flex-1 flex flex-col bg-slate-200">
        <header className="flex justify-between items-center p-3 bg-white border-b z-10">
            <div className="flex items-center gap-2"><button onClick={() => navigateToBook(currentBookIdx - 1)} disabled={currentBookIdx === 0 || isLoadingBook} className="p-2 bg-slate-100 rounded-md disabled:opacity-50 hover:bg-slate-200" title="Previous Book"><ChevronLeftIcon className="w-5 h-5" /></button><span className="text-sm font-medium text-slate-600">Book {currentBookIdx + 1} of {allBooks.length}</span><button onClick={() => navigateToBook(currentBookIdx + 1)} disabled={currentBookIdx >= allBooks.length - 1 || isLoadingBook} className="p-2 bg-slate-100 rounded-md disabled:opacity-50 hover:bg-slate-200" title="Next Book"><ChevronRightIcon className="w-5 h-5" /></button></div>
            <div className="flex items-center gap-3"><button onClick={() => setCropModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-white text-slate-700 border border-slate-300 rounded-md hover:bg-slate-100 font-semibold text-sm"><ScissorsIcon className="w-5 h-5" /> Crop</button><button onClick={() => setDownloadModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-semibold text-sm"><ArrowDownTrayIcon className="w-5 h-5" /> Download</button></div>
        </header>
        <div className="flex-1 relative flex items-center justify-center overflow-hidden p-4">
            {currentPageImage ? (
              <TransformWrapper wheel={{ step: 0.2 }} doubleClick={{ step: 0.5 }} minScale={0.1} maxScale={15} initialScale={1}>
                <ImageViewerControls rotationAngle={rotationAngle} setRotationAngle={setRotationAngle}/>
                <TransformComponent wrapperStyle={{ width: '100%', height: '100%' }}><img src={`${API_BASE_URL}${currentPageImage}`} alt={`Page ${currentBookPage}`} className="max-h-full max-w-full object-contain drop-shadow-2xl transition-transform duration-300" style={{ transform: `rotate(${rotationAngle}deg)` }}/></TransformComponent>
                <div className="absolute top-4 right-4 z-10 border-2 border-slate-400 rounded-md overflow-hidden bg-white shadow-lg"><MiniMap width={200} height={150}><img src={`${API_BASE_URL}${currentPageImage}`} alt="Minimap" /></MiniMap></div>
              </TransformWrapper>
            ) : ( <div className="text-center"><p className="text-slate-500">Loading image...</p></div> )}
        </div>
      </main>
      <Modal isOpen={isCropModalOpen} onClose={() => setCropModalOpen(false)} title="Crop Image">
        <div className="w-full h-[60vh] bg-slate-100 rounded-md overflow-hidden"><Cropper ref={cropperRef} src={`${API_BASE_URL}${currentPageImage}`} className="h-full" /></div>
        <div className="flex justify-end gap-3 mt-4"><button onClick={() => setCropModalOpen(false)} className="px-4 py-2 bg-slate-200 text-slate-800 font-semibold rounded-md hover:bg-slate-300">Cancel</button><button onClick={downloadCroppedImage} className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700">Download Crop</button></div>
      </Modal>
      <Modal isOpen={isDownloadModalOpen} onClose={() => setDownloadModalOpen(false)} title="Download Options">
         <div className="grid grid-cols-1 md:grid-cols-3 gap-4"><button onClick={() => downloadContent('image')} className="p-4 border rounded-lg flex flex-col items-center gap-2 hover:bg-slate-100 transition-colors"><ArrowDownTrayIcon className="w-8 h-8 text-blue-500"/><span className="font-semibold text-slate-700">Page (JPG)</span><span className="text-xs text-slate-500 text-center">Download the current page as an image.</span></button><button onClick={() => downloadContent('text')} className="p-4 border rounded-lg flex flex-col items-center gap-2 hover:bg-slate-100 transition-colors"><ArrowDownTrayIcon className="w-8 h-8 text-green-500"/><span className="font-semibold text-slate-700">Text (TXT)</span><span className="text-xs text-slate-500 text-center">Download the OCR text for this page.</span></button><button onClick={() => downloadContent('pdf')} className="p-4 border rounded-lg flex flex-col items-center gap-2 hover:bg-slate-100 transition-colors"><ArrowDownTrayIcon className="w-8 h-8 text-red-500"/><span className="font-semibold text-slate-700">Book (PDF)</span><span className="text-xs text-slate-500 text-center">Download all pages as a single PDF.</span></button></div>
      </Modal>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="h-screen w-screen flex items-center justify-center"><p>Loading Page...</p></div>}>
      <SearchResultsContent />
    </Suspense>
  );
}