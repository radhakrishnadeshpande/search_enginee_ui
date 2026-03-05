'use client';

import ChatWindow from '@/components/ChatWindow';
// import { ChatProvider } from '@/lib/hooks/useChat'; // Removed
import { useParams } from 'next/navigation';
import React from 'react';

const Page = () => {
  const { chatId }: { chatId: string } = useParams();

  // The QnA logic is now entirely self-contained within ChatWindow/Chat components.
  // The chatId is ignored for the Q/A functionality.
  return (
    <ChatWindow />
  );
};

export default Page;