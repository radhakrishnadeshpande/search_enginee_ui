

"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import jsPDF from "jspdf";

import { CropperRef, Cropper } from "react-advanced-cropper";
import "react-advanced-cropper/dist/style.css";

import {
  ArrowBackIcon,
  ArrowForwardIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  SearchIcon,
} from "@chakra-ui/icons";
import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Box,
  Button,
  Input,
  InputGroup,
  InputLeftElement,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
  Divider,
  Image as Imagex,
  Text,
  HStack,
  useDisclosure,
  Tooltip,
  VStack,
  Switch,
  FormLabel,
  FormControl,
  Select,
} from "@chakra-ui/react";

import ZoomableRotatableImage from "@/components/ZoomRotatableImage";
import ZoomImage from "@/components/ZoomImage";

interface BookResult {
  id: number;
  title: string;
  author: string;
  description: string;
  thumbnail: string;
  source: string;
  matches: number;
  matchedPages: string[];
  highlightedImages?: {
    [key: string]: {
      image_url: string;
      text_url: string;
      text_filename: string;
    };
  };
}

interface BookPage {
  id: number;
  pagetitle: string;
  image: string;
  txt_file: string;
}

const SearchResults: React.FC = () => {
  const router = useRouter();
  const params = useSearchParams();

  const searchTerm = params.get("q") || "";
  const [allBooks, setAllBooks] = useState<BookResult[]>([]);
  const [currentBookIdx, setCurrentBookIdx] = useState(0);
  const [currentBook, setCurrentBook] = useState<BookResult | null>(null);

  // * UI modals
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { isOpen: isCropOpen, onOpen: onCropOpen, onClose: onCropClose } =
    useDisclosure();

  // * states
  const [query, setQuery] = useState(searchTerm);
  const [advanced, setAdvanced] = useState({
    reduce_type: "and",
    exact_match: true,
  });

  // * page controls
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [currentBookPage, setCurrentBookPage] = useState(1);
  const [bookPages, setBookPages] = useState<BookPage[]>([]);

  // * zoom controls
  const [zoomLevel, setZoomLevel] = useState(1);
  const [rotationAngle, setRotationAngle] = useState(0);

  const cropperRef = useRef<CropperRef>(null);

  // * highlighted images
  const [highlightedImages, setHighlightedImages] = useState<
    BookResult["highlightedImages"]
  >({});
  const [highlightedImageIndex, setHighlightedImageIndex] = useState<number>(0);
  const [countHighlightedImages, setCountHighlightedImages] =
    useState<number>(0);

  const [isLoadingBook, setIsLoadingBook] = useState<boolean>(false);

  // 🔎 Handle keyword search
  const handleSearch = async () => {
    if (!query.trim()) return;
    try {
      const response = await axios.post(
        "http://10.4.16.40:6556/search/api/search_books/",
        {
          q: query,
          reduce_type: advanced.reduce_type,
          exact_match: advanced.exact_match ? "on" : "off",
        }
      );
      setAllBooks(response.data.results || []);
      if (response.data.results.length > 0) {
        setCurrentBook(response.data.results[0]);
        setCurrentBookIdx(0);
      }
    } catch (err) {
      console.error("Search error:", err);
    }
  };

  // 📖 fetch book pages + highlighted images
  useEffect(() => {
    if (!currentBook) return;
    const fetchBookPages = async () => {
      try {
        const response = await axios.get<BookPage[]>(
          `http://10.4.16.40:6556/search/api/book/${currentBook.id}/pages/`
        );
        setBookPages(response.data);
        setHighlightedImages(currentBook.highlightedImages || {});
        if (currentBook.highlightedImages) {
          setCountHighlightedImages(
            Object.keys(currentBook.highlightedImages).length
          );
          setHighlightedImageIndex(0);
        }
        const firstMatchedPageTitle =
          currentBook.matchedPages[0]?.split("/").pop()?.split("_")[1] || "";
        const initialPageIndex = response.data.findIndex((page) =>
          page.pagetitle.includes(firstMatchedPageTitle)
        );
        setCurrentBookPage(initialPageIndex !== -1 ? initialPageIndex + 1 : 1);
        setCurrentMatchIndex(0);
      } catch (error) {
        console.error("Error fetching book pages:", error);
      }
    };
    fetchBookPages();
  }, [currentBook]);

  const handlePreviousBook = async () => {
    if (currentBookIdx > 0) {
      setIsLoadingBook(true);
      const newIndex = currentBookIdx - 1;
      setCurrentBookIdx(newIndex);
      setCurrentBook(allBooks[newIndex]);
      setIsLoadingBook(false);
    }
  };

  const handleNextBook = async () => {
    if (currentBookIdx < allBooks.length - 1) {
      setIsLoadingBook(true);
      const newIndex = currentBookIdx + 1;
      setCurrentBookIdx(newIndex);
      setCurrentBook(allBooks[newIndex]);
      setIsLoadingBook(false);
    }
  };

  const downloadCroppedImage = () => {
    if (cropperRef.current) {
      const canvas = cropperRef.current.getCanvas();
      if (canvas) {
        const croppedImage = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.href = croppedImage;
        link.download = "cropped-image.png";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    }
  };

  const handleZoomChange = (newZoom: number) => {
    setZoomLevel(newZoom);
  };

  const currentPageImage =
    highlightedImageIndex !== -1
      ? Object.values(highlightedImages || {})[highlightedImageIndex]?.image_url
      : bookPages[currentBookPage - 1]?.image || "";

  const currentPageText =
    highlightedImageIndex !== -1
      ? Object.values(highlightedImages || {})[highlightedImageIndex]?.text_url
      : bookPages[currentBookPage - 1]?.txt_file || "";

  const isCurrentPageMatched = currentBook?.matchedPages.some((matchedPage) =>
    matchedPage.includes(bookPages[currentBookPage - 1]?.pagetitle || "")
  );

  return (
    <div className="h-screen flex flex-col">
      {/* 🔎 Search Header */}
      <Box
        className="shadow-md"
        p={4}
        borderBottom="1px solid"
        borderColor="gray.200"
        bg="white"
      >
        <HStack justify="space-between">
          {/* Search Input */}
          <InputGroup maxW="600px">
            <InputLeftElement pointerEvents="none">
              <SearchIcon color="gray.400" />
            </InputLeftElement>
            <Input
              placeholder="Search books, pages..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
          </InputGroup>
          <Button colorScheme="teal" onClick={handleSearch}>
            Keyword Search
          </Button>
        </HStack>
      </Box>

      <div className="h-full flex">
        {/* Sidebar */}
        <div className="w-1/5 flex flex-col">
          <Accordion defaultIndex={[0]} allowMultiple>
            <AccordionItem>
              <AccordionButton>
                <Box as="span" flex="1" textAlign="left">
                  Pages
                </Box>
                <AccordionIcon />
              </AccordionButton>
              <AccordionPanel pb={4}>
                <Text>Matches in the page</Text>
                <HStack justifyContent="space-between" className="py-4">
                  <Button
                    onClick={() => setCurrentMatchIndex(currentMatchIndex - 1)}
                    isDisabled={currentMatchIndex === 0}
                  >
                    <ArrowBackIcon />
                  </Button>
                  <Text>
                    {currentMatchIndex + 1} / {currentBook?.matchedPages.length}
                  </Text>
                  <Button
                    onClick={() => setCurrentMatchIndex(currentMatchIndex + 1)}
                    isDisabled={
                      currentMatchIndex ===
                      (currentBook?.matchedPages.length || 0) - 1
                    }
                  >
                    <ArrowForwardIcon />
                  </Button>
                </HStack>
              </AccordionPanel>
            </AccordionItem>
          </Accordion>
        </div>

        {/* Main */}
        <div className="w-4/5 flex flex-col">
          <div className="h-16 flex items-center justify-between px-4">
            <div>
              <Text fontWeight="bold">{currentBook?.title}</Text>
              <Text>{currentBook?.description}</Text>
            </div>
            <HStack>
              <Button
                leftIcon={<ArrowBackIcon />}
                onClick={handlePreviousBook}
                isDisabled={currentBookIdx === 0}
                isLoading={isLoadingBook}
              >
                Previous Book
              </Button>
              <Button
                rightIcon={<ArrowForwardIcon />}
                onClick={handleNextBook}
                isDisabled={currentBookIdx === allBooks.length - 1}
                isLoading={isLoadingBook}
              >
                Next Book
              </Button>
              <Button colorScheme="teal" onClick={onCropOpen}>
                Crop
              </Button>
              <Button onClick={onOpen}>
                <DownloadIcon />
              </Button>
            </HStack>
          </div>

          <div className="flex-1 p-4 bg-stone-200 relative">
            <ZoomImage
              src={`http://10.4.16.40:6556${currentPageImage}`}
              alt={`Page ${currentBookPage}`}
              zoomLevel={zoomLevel}
              rotationAngle={rotationAngle}
              crossOrigin="anonymous"
            />

            <Button
              position="absolute"
              left="350px"
              top="50%"
              transform="translateY(-100%)"
              isDisabled={highlightedImageIndex === 0}
            >
              <ChevronLeftIcon />
            </Button>
            <Button
              position="absolute"
              right="30px"
              top="50%"
              transform="translateY(-100%)"
              isDisabled={
                highlightedImageIndex === countHighlightedImages - 1
              }
            >
              <ChevronRightIcon />
            </Button>
          </div>

          {isCurrentPageMatched && (
            <Text
              color="green.500"
              position="absolute"
              bottom="20px"
              fontWeight="bold"
              mt={2}
            >
              This page contains a match for your search term.
            </Text>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchResults;
