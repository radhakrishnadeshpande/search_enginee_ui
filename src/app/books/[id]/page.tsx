'use client';

import React, { useEffect, useRef, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import axios from "axios";
import jsPDF from "jspdf";
import { CropperRef, Cropper } from "react-advanced-cropper";
import "react-advanced-cropper/dist/style.css";
import { TransformWrapper, TransformComponent, MiniMap, useControls } from "react-zoom-pan-pinch";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeftIcon as BackToSearchIcon,
  ArrowUturnLeftIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MagnifyingGlassMinusIcon,
  MagnifyingGlassPlusIcon,
  ArrowDownTrayIcon,
  XMarkIcon,
  ScissorsIcon,
  ArrowPathIcon,
  ArrowPathRoundedSquareIcon,
} from "@heroicons/react/24/outline";
import { toast, Toaster } from "sonner";
import Link from 'next/link';

// Types
interface BookPage {
  id: number;
  pagetitle: string;
  image: string;
  txt_file: string;
}

interface BookDetails {
  id: number;
  title: string;
  author: string;
  description: string;
  thumbnail: string;
  source: string;
}

const API_BASE_URL = "http://10.4.16.40:6556";

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
        <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className="relative bg-white rounded-lg shadow-xl w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between p-4 border-b">
            <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
            <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-200">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>
          <div className="p-6">{children}</div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

const ImageViewerControls = ({ rotationAngle, setRotationAngle }: { rotationAngle: number; setRotationAngle: (prev: (prev: number) => number) => void }) => {
    const { zoomIn, zoomOut, resetTransform } = useControls();
    const controlButtonClass = "p-2.5 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-lg";
    return (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 p-2 bg-black/20 backdrop-blur-md rounded-lg">
            <button onClick={() => zoomOut()} className={controlButtonClass} title="Zoom Out">
              <MagnifyingGlassMinusIcon className="w-5 h-5"/>
            </button>
            <button onClick={() => zoomIn()} className={controlButtonClass} title="Zoom In">
              <MagnifyingGlassPlusIcon className="w-5 h-5"/>
            </button>
            <button onClick={() => resetTransform()} className={controlButtonClass} title="Reset View">
              <ArrowPathIcon className="w-5 h-5"/>
            </button>
            <div className="w-px h-7 bg-white/20 mx-1"></div>
            <button onClick={() => setRotationAngle(prev => prev - 90)} className={controlButtonClass} title="Rotate Left">
              <ArrowUturnLeftIcon className="w-5 h-5"/>
            </button>
            <button onClick={() => setRotationAngle(prev => prev + 90)} className={controlButtonClass} title="Rotate Right">
              <ArrowPathRoundedSquareIcon className="w-5 h-5 -scale-x-100"/>
            </button>
            <span className="text-sm font-medium text-white bg-black/30 rounded-md w-14 text-center py-2.5">{rotationAngle % 360}°</span>
        </div>
    );
};

const BookViewerPage = () => {
  const router = useRouter();
  const params = useParams();
  const bookId = params.id as string;

  const [bookDetails, setBookDetails] = useState<BookDetails | null>(null);
  const [bookPages, setBookPages] = useState<BookPage[]>([]);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rotationAngle, setRotationAngle] = useState(0);

  const [isCropModalOpen, setCropModalOpen] = useState(false);
  const [isDownloadModalOpen, setDownloadModalOpen] = useState(false);
  const cropperRef = useRef<CropperRef>(null);

  // Fetch book details and pages
  useEffect(() => {
    const fetchBookData = async () => {
      setLoading(true);
      setError(null);
      if (!bookId) {
        setError("Book ID not provided.");
        setLoading(false);
        return;
      }

      try {
        // Fetch all books and find the one with the matching ID
        const response = await axios.get<BookDetails[]>(
          `${API_BASE_URL}/search/api/books/`
        );
        const allBooks = response.data;
        const details = allBooks.find(b => b.id === Number(bookId));
        
        if (!details) {
          setError("Book not found.");
          setLoading(false);
          return;
        }
        setBookDetails(details);

        // Fetch book pages using the ID
        const pagesResponse = await axios.get<BookPage[]>(
          `${API_BASE_URL}/search/api/book/${bookId}/pages/`
        );
        setBookPages(pagesResponse.data);
      } catch (err) {
        console.error("Error fetching book data:", err);
        setError("Failed to load book content.");
      } finally {
        setLoading(false);
      }
    };

    fetchBookData();
  }, [bookId]);

  const currentPage = bookPages[currentPageIndex];

  const handlePageChange = (direction: 'next' | 'prev') => {
    if (direction === 'next' && currentPageIndex < bookPages.length - 1) {
      setCurrentPageIndex(currentPageIndex + 1);
    } else if (direction === 'prev' && currentPageIndex > 0) {
      setCurrentPageIndex(currentPageIndex - 1);
    }
    setRotationAngle(0); // Reset rotation on page change
  };

  const downloadCroppedImage = () => {
    if (cropperRef.current) {
      const canvas = cropperRef.current.getCanvas();
      if (canvas) {
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `cropped_page_${currentPageIndex + 1}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            toast.success("Image downloaded successfully!");
            setCropModalOpen(false);
          }
        }, 'image/png');
      }
    }
  };

  const downloadContent = async (format: 'image' | 'pdf' | 'text') => {
    if (!currentPage) return;
  
    try {
      if (format === 'image') {
        const imageResponse = await axios.get(`${API_BASE_URL}${currentPage.image}`, { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([imageResponse.data]));
        const link = document.createElement('a');
        link.href = url;
        link.download = `page_${currentPageIndex + 1}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success("Page image downloaded.");
      } else if (format === 'text') {
        const textResponse = await axios.get(`${API_BASE_URL}${currentPage.txt_file}`);
        const text = textResponse.data;
        const blob = new Blob([text], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `page_${currentPageIndex + 1}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success("Page text downloaded.");
      } else if (format === 'pdf') {
        toast.loading("Generating PDF... This may take a moment.");
        const doc = new jsPDF();
        for (let i = 0; i < bookPages.length; i++) {
          const page = bookPages[i];
          const imageResponse = await axios.get(`${API_BASE_URL}${page.image}`, { responseType: 'blob' });
          const imgUrl = window.URL.createObjectURL(new Blob([imageResponse.data]));
          const img = new Image();
          img.src = imgUrl;
  
          await new Promise((resolve) => {
            img.onload = () => {
              const imgWidth = img.width;
              const imgHeight = img.height;
              const ratio = imgHeight / imgWidth;
              const pageWidth = doc.internal.pageSize.getWidth();
              const pageHeight = pageWidth * ratio;
  
              if (i > 0) doc.addPage();
              doc.addImage(img, 'JPEG', 0, 0, pageWidth, pageHeight);
              window.URL.revokeObjectURL(imgUrl);
              resolve(true);
            };
          });
        }
        doc.save(`${bookDetails?.title || 'book'}.pdf`);
        toast.dismiss();
        toast.success("PDF generated successfully!");
      }
    } catch (err) {
      toast.error("Failed to download content.");
      console.error(err);
    } finally {
      setDownloadModalOpen(false);
    }
  };
  
  if (loading) {
    return (
      <div className="flex flex-row items-center justify-center min-h-screen bg-slate-50">
        <div className="flex flex-col items-center">
            <svg aria-hidden="true" className="w-8 h-8 text-slate-200 fill-blue-600 animate-spin" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M100 50.5908C100.003 78.2051 78.1951 100.003 50.5908 100C22.9765 99.9972 0.997224 78.018 1 50.4037C1.00281 22.7993 22.8108 0.997224 50.4251 1C78.0395 1.00281 100.018 22.8108 100 50.4251ZM9.08164 50.594C9.06312 73.3997 27.7909 92.1272 50.5966 92.1457C73.4023 92.1642 92.1298 73.4365 92.1483 50.6308C92.1669 27.8251 73.4392 9.0973 50.6335 9.07878C27.8278 9.06026 9.10003 27.787 9.08164 50.594Z" fill="currentColor"/>
              <path d="M93.9676 39.0409C96.393 38.4037 97.8624 35.9116 96.9801 33.5533C95.1945 28.8227 92.871 24.3692 90.0681 20.348C85.6237 14.1775 79.4473 9.36872 72.0454 6.45794C64.6435 3.54717 56.3134 2.65431 48.3133 3.89319C45.869 4.27179 44.3768 6.77534 45.014 9.20079C45.6512 11.6262 48.1343 13.0956 50.5786 12.717C56.5073 11.8281 62.5542 12.5399 68.0406 14.7911C73.527 17.0422 78.2187 20.7487 81.5841 25.4923C83.7976 28.5886 85.4467 32.059 86.4416 35.7474C87.1273 38.1189 89.5423 39.6781 91.9676 39.0409Z" fill="currentFill"/>
            </svg>
            <p className="mt-4 text-slate-600">Loading book content...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 text-slate-700">
            <h2 className="text-xl font-semibold">Error</h2>
            <p className="mt-2 text-red-500">{error}</p>
            <Link href="/" className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Back to Library</Link>
        </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      <Toaster position="top-right" richColors />
      <aside className="w-80 bg-white border-r flex flex-col h-screen flex-shrink-0">
        <div className="p-4 border-b">
          <Link href="/" className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-slate-700 text-white font-semibold rounded-md hover:bg-slate-800 transition-colors">
            <BackToSearchIcon className="w-5 h-5" /> Back to Library
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
           <div className="bg-slate-100 p-3 rounded-lg border border-slate-200">
              <h3 className="font-bold text-slate-800">{bookDetails?.title}</h3>
              <p className="text-sm text-slate-600 mt-1 line-clamp-3">{bookDetails?.description}</p>
           </div>
           <div className="p-4 bg-slate-50 rounded-b-md border border-t-0 border-slate-200 space-y-4">
              <div>
                  <label className="text-sm font-medium text-slate-600">Book Pages</label>
                  <div className="flex items-center gap-2 mt-1">
                      <button onClick={() => handlePageChange('prev')} disabled={currentPageIndex === 0} className="p-2 rounded-md bg-white border border-slate-300 disabled:opacity-50">
                          <ChevronLeftIcon className="w-4 h-4" />
                      </button>
                      <span className="flex-1 text-center text-sm font-medium text-slate-700">{currentPageIndex + 1} of {bookPages.length}</span>
                      <button onClick={() => handlePageChange('next')} disabled={currentPageIndex >= bookPages.length - 1} className="p-2 rounded-md bg-white border border-slate-300 disabled:opacity-50">
                          <ChevronRightIcon className="w-4 h-4" />
                      </button>
                  </div>
              </div>
           </div>
        </div>
      </aside>
      <main className="flex-1 flex flex-col bg-slate-200">
        <header className="flex justify-between items-center p-3 bg-white border-b z-10">
            <h1 className="text-lg font-semibold text-slate-800">Page {currentPageIndex + 1} of {bookPages.length}</h1>
            <div className="flex items-center gap-3">
                <button onClick={() => setCropModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-white text-slate-700 border border-slate-300 rounded-md hover:bg-slate-100 font-semibold text-sm">
                    <ScissorsIcon className="w-5 h-5" /> Crop
                </button>
                <button onClick={() => setDownloadModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-semibold text-sm">
                    <ArrowDownTrayIcon className="w-5 h-5" /> Download
                </button>
            </div>
        </header>
        <div className="flex-1 relative flex items-center justify-center overflow-hidden p-4">
            {currentPage ? (
              <TransformWrapper wheel={{ step: 0.2 }} doubleClick={{ step: 0.5 }} minScale={0.1} maxScale={15} initialScale="fit" initialPositionX={0} initialPositionY={0}>
                <ImageViewerControls rotationAngle={rotationAngle} setRotationAngle={setRotationAngle}/>
                <TransformComponent wrapperStyle={{ width: '100%', height: '100%' }}>
                  <img src={`${API_BASE_URL}${currentPage.image}`} alt={`Page ${currentPageIndex + 1}`} className="max-h-full max-w-full object-contain drop-shadow-2xl transition-transform duration-300" style={{ transform: `rotate(${rotationAngle}deg)` }}/>
                </TransformComponent>
                <div className="absolute top-4 right-4 z-10 border-2 border-slate-400 rounded-md overflow-hidden bg-white shadow-lg">
                  <MiniMap width={200} height={150}>
                    <img src={`${API_BASE_URL}${currentPage.image}`} alt="Minimap" />
                  </MiniMap>
                </div>
              </TransformWrapper>
            ) : ( <div className="text-center"><p className="text-slate-500">No page image available.</p></div> )}
        </div>
      </main>
      <Modal isOpen={isCropModalOpen} onClose={() => setCropModalOpen(false)} title="Crop Image">
        <div className="w-full h-[60vh] bg-slate-100 rounded-md overflow-hidden">
          {currentPage && <Cropper ref={cropperRef} src={`${API_BASE_URL}${currentPage.image}`} className="h-full" />}
        </div>
        <div className="flex justify-end gap-3 mt-4">
          <button onClick={() => setCropModalOpen(false)} className="px-4 py-2 bg-slate-200 text-slate-800 font-semibold rounded-md hover:bg-slate-300">Cancel</button>
          <button onClick={downloadCroppedImage} className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700">Download Crop</button>
        </div>
      </Modal>
      <Modal isOpen={isDownloadModalOpen} onClose={() => setDownloadModalOpen(false)} title="Download Options">
         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button onClick={() => downloadContent('image')} className="p-4 border rounded-lg flex flex-col items-center gap-2 hover:bg-slate-100 transition-colors">
              <ArrowDownTrayIcon className="w-8 h-8 text-blue-500"/>
              <span className="font-semibold text-slate-700">Page (JPG)</span>
              <span className="text-xs text-slate-500 text-center">Download the current page as an image.</span>
            </button>
            <button onClick={() => downloadContent('text')} className="p-4 border rounded-lg flex flex-col items-center gap-2 hover:bg-slate-100 transition-colors">
              <ArrowDownTrayIcon className="w-8 h-8 text-green-500"/>
              <span className="font-semibold text-slate-700">Text (TXT)</span>
              <span className="text-xs text-slate-500 text-center">Download the OCR text for this page.</span>
            </button>
            <button onClick={() => downloadContent('pdf')} className="p-4 border rounded-lg flex flex-col items-center gap-2 hover:bg-slate-100 transition-colors">
              <ArrowDownTrayIcon className="w-8 h-8 text-red-500"/>
              <span className="font-semibold text-slate-700">Book (PDF)</span>
              <span className="text-xs text-slate-500 text-center">Download all pages as a single PDF.</span>
            </button>
         </div>
      </Modal>
    </div>
  );
};

export default BookViewerPage;