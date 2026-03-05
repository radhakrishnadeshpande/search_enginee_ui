'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Define the shape of a single book result
interface BookResult {
  id: number;
  title: string;
  author: string;
  description: string;
  thumbnail: string;
  source: string;
  matches: number;
  matchedPages: string[];
  highlightedImages?: { [key: string]: { image_url: string; text_url: string; text_filename: string; } };
}

// Define everything our store will hold
interface SearchState {
  results: BookResult[];
  searchTerm: string;
  setSearchResults: (results: BookResult[], searchTerm: string) => void;
}

// Create the store using Zustand
export const useSearchStore = create<SearchState>()(
  // The 'persist' function automatically saves the store's data
  persist(
    (set) => ({
      // Initial empty state
      results: [],
      searchTerm: '',
      
      // An action to update the state. This is how we put things in the store.
      setSearchResults: (newResults, newSearchTerm) => set({ results: newResults, searchTerm: newSearchTerm }),
    }),
    {
      name: 'digital-library-search', // Unique name for the storage item
      getStorage: () => sessionStorage, // Use sessionStorage (clears when tab is closed)
    }
  )
);