'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { BookOpenText, SearchIcon } from 'lucide-react';
import { cn } from '@/lib/utils'; // Assuming this utility is available

// Define the Book interface based on the API response structure
export interface Book {
  id: number;
  title: string;
  author: string;
  description: string;
  thumbnail: string;
  source: string;
}

const API_BASE_URL = 'http://10.4.16.40:6556';

const Page = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      setBooks([]);
      setHasSearched(true);
      return;
    }

    setLoading(true);
    setHasSearched(true);
    setBooks([]);

    try {
      const response = await axios.get<Book[]>(
        `${API_BASE_URL}/search/api/books/?search=${encodeURIComponent(searchTerm)}`
      );
      setBooks(response.data);
    } catch (error) {
      console.error('Failed to fetch books:', error);
      // You can add a toast notification here for errors
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="flex flex-col min-h-screen p-4 md:p-8 bg-white dark:bg-gray-950 text-black dark:text-white">
      <div className="flex flex-col pt-4">
        <div className="flex items-center">
          <BookOpenText className="text-gray-600 dark:text-gray-300" />
          <h1 className="text-2xl md:text-3xl font-medium p-2">Book Library Search</h1>
        </div>
        <hr className="border-t border-gray-300 dark:border-gray-700 my-4 w-full" />
      </div>

      <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-4 mb-8">
        <div className="relative w-full md:w-1/2">
          <input
            type="text"
            className="w-full pl-10 pr-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-[#24A0ED] dark:bg-gray-800 dark:border-gray-700 dark:text-white"
            placeholder="Search by book title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleKeyPress}
          />
          <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={20} />
        </div>
        <button
          onClick={handleSearch}
          className="w-full md:w-auto px-6 py-2 bg-[#24A0ED] text-white font-semibold rounded-full hover:bg-[#1e8ad4] transition-colors duration-200"
        >
          Search
        </button>
      </div>

      {loading && (
        <div className="flex flex-row items-center justify-center min-h-screen">
          <svg
            aria-hidden="true"
            className="w-8 h-8 text-gray-300 animate-spin fill-[#24A0ED]"
            viewBox="0 0 100 101"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M100 50.5908C100.003 78.2051 78.1951 100.003 50.5908 100C22.9765 99.9972 0.997224 78.018 1 50.4037C1.00281 22.7993 22.8108 0.997224 50.4251 1C78.0395 1.00281 100.018 22.8108 100 50.4251ZM9.08164 50.594C9.06312 73.3997 27.7909 92.1272 50.5966 92.1457C73.4023 92.1642 92.1298 73.4365 92.1483 50.6308C92.1669 27.8251 73.4392 9.0973 50.6335 9.07878C27.8278 9.06026 9.10003 27.787 9.08164 50.594Z"
              fill="currentColor"
            />
            <path
              d="M93.9676 39.0409C96.393 38.4037 97.8624 35.9116 96.9801 33.5533C95.1945 28.8227 92.871 24.3692 90.0681 20.348C85.6237 14.1775 79.4473 9.36872 72.0454 6.45794C64.6435 3.54717 56.3134 2.65431 48.3133 3.89319C45.869 4.27179 44.3768 6.77534 45.014 9.20079C45.6512 11.6262 48.1343 13.0956 50.5786 12.717C56.5073 11.8281 62.5542 12.5399 68.0406 14.7911C73.527 17.0422 78.2187 20.7487 81.5841 25.4923C83.7976 28.5886 85.4467 32.059 86.4416 35.7474C87.1273 38.1189 89.5423 39.6781 91.9676 39.0409Z"
              fill="currentFill"
            />
          </svg>
        </div>
      )}

      {hasSearched && !loading && books.length === 0 && (
        <div className="flex flex-row items-center justify-center min-h-[50vh]">
          <p className="text-gray-500 dark:text-gray-400 text-sm md:text-base">
            No books found.
          </p>
        </div>
      )}

      {!loading && books.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
          {books.map((book) => (
            <div
              key={book.id}
              className="bg-gray-100 dark:bg-gray-800 rounded-lg shadow-md p-4 flex flex-col items-center text-center transition-transform transform hover:scale-105"
            >
              <img
                src={book.thumbnail}
                alt={book.title}
                className="w-32 h-48 object-cover rounded-md shadow-lg mb-4"
              />
              <h3 className="text-base md:text-lg font-semibold truncate w-full px-2">
                {book.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                by {book.author || 'Unknown Author'}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-2 line-clamp-3">
                {book.description || 'No description available.'}
              </p>
              <Link
                href={`/books/${book.id}`}
                className="mt-4 px-4 py-2 bg-[#24A0ED] text-white font-medium rounded-full hover:bg-[#1e8ad4] transition-colors duration-200"
              >
                View Book
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Page;