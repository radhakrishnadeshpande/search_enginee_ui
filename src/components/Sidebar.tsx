// 'use client';

// import { cn } from '@/lib/utils';
// import { BookOpenText, Home, Search, SquarePen, Settings } from 'lucide-react';
// import Link from 'next/link';
// import { useSelectedLayoutSegments } from 'next/navigation';
// import React, { useState, type ReactNode } from 'react';
// import Layout from './Layout';

// const VerticalIconContainer = ({ children }: { children: ReactNode }) => {
//   return (
//     <div className="flex flex-col items-center gap-y-3 w-full">{children}</div>
//   );
// };

// const Sidebar = ({ children }: { children: React.ReactNode }) => {
//   const segments = useSelectedLayoutSegments();

//   const navLinks = [
//     {
//       icon: Home,
//       href: '/',
//       active: segments.length === 0 || segments.includes('c'),
//       label: 'Home',
//     },
//     {
//       icon: Search,
//       href: '/discover',
//       active: segments.includes('discover'),
//       label: 'Discover',
//     },
//     {
//       icon: BookOpenText,
//       href: '/library',
//       active: segments.includes('library'),
//       label: 'Library',
//     },
//   ];

//   return (
//     <div>
//       <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-20 lg:flex-col">
//         <div className="flex grow flex-col items-center justify-between gap-y-5 overflow-y-auto bg-light-secondary dark:bg-dark-secondary px-2 py-8">
//           <a href="/">
//             <SquarePen className="cursor-pointer" />
//           </a>
//           <VerticalIconContainer>
//             {navLinks.map((link, i) => (
//               <Link
//                 key={i}
//                 href={link.href}
//                 className={cn(
//                   'relative flex flex-row items-center justify-center cursor-pointer hover:bg-black/10 dark:hover:bg-white/10 duration-150 transition w-full py-2 rounded-lg',
//                   link.active
//                     ? 'text-black dark:text-white'
//                     : 'text-black/70 dark:text-white/70',
//                 )}
//               >
//                 <link.icon />
//                 {link.active && (
//                   <div className="absolute right-0 -mr-2 h-full w-1 rounded-l-lg bg-black dark:bg-white" />
//                 )}
//               </Link>
//             ))}
//           </VerticalIconContainer>

//           <Link href="/settings">
//             <Settings className="cursor-pointer" />
//           </Link>
//         </div>
//       </div>

//       <div className="fixed bottom-0 w-full z-50 flex flex-row items-center gap-x-6 bg-light-primary dark:bg-dark-primary px-4 py-4 shadow-sm lg:hidden">
//         {navLinks.map((link, i) => (
//           <Link
//             href={link.href}
//             key={i}
//             className={cn(
//               'relative flex flex-col items-center space-y-1 text-center w-full',
//               link.active
//                 ? 'text-black dark:text-white'
//                 : 'text-black dark:text-white/70',
//             )}
//           >
//             {link.active && (
//               <div className="absolute top-0 -mt-4 h-1 w-full rounded-b-lg bg-black dark:bg-white" />
//             )}
//             <link.icon />
//             <p className="text-xs">{link.label}</p>
//           </Link>
//         ))}
//       </div>

//       <Layout>{children}</Layout>
//     </div>
//   );
// };

// export default Sidebar;
'use client';

import { cn } from '@/lib/utils';
import { BookOpenText,Phone, Home, Search, Settings, PanelLeftOpen, PanelLeftClose } from 'lucide-react';
import Link from 'next/link';
import { useSelectedLayoutSegments } from 'next/navigation';
import React, { useState, type ReactNode } from 'react';
import Layout from './Layout'; // Import your Layout component

// Simple container (remains largely unused in the final vertical layout, but kept for minimal change)
const VerticalIconContainer = ({ children }: { children: ReactNode }) => {
  return (
    <div className="flex flex-col items-center gap-y-3 w-full">{children}</div>
  );
};

const Sidebar = ({ children }: { children: React.ReactNode }) => {
  const segments = useSelectedLayoutSegments();
  // State to manage the open/closed status of the large screen sidebar
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); 

  const navLinks = [
    { icon: Home, href: '/', active: segments.length === 0 || segments.includes('c'), label: 'Home' },
    { icon: Search, href: '/discover', active: segments.includes('discover'), label: 'Keyword Search' },
    { icon: BookOpenText, href: '/library', active: segments.includes('library'), label: 'Punjab Vidhan Sabha Debates' },
    { icon: Phone, href: '/contact', active: segments.includes('contact'), label: 'Contact' }
  ];
  
  // Dynamic CSS classes based on the sidebar state
  const sidebarWidth = isSidebarOpen ? 'lg:w-64' : 'lg:w-20';
  const iconSize = isSidebarOpen ? 'h-5 w-5' : 'h-6 w-6';

  return (
    <div>
      {/* LARGE SCREEN SIDEBAR (Hidden on mobile)
        - Uses dynamic width (w-20 or w-64)
      */}
      <div 
        className={cn(
          "hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:flex-col transition-all duration-300",
          sidebarWidth 
        )}
      >
        <div 
          className={cn(
            "flex grow flex-col gap-y-5 overflow-y-auto bg-light-secondary dark:bg-dark-secondary py-8 transition-all duration-300 h-full",
            isSidebarOpen ? 'lg:items-start lg:px-4' : 'lg:items-center lg:px-2',
            isSidebarOpen ? 'justify-start' : 'justify-between'
          )}
        >
          {/* Top Section & Toggle Button (New Chat icon REMOVED) */}
          <div className={cn("flex items-center w-full", isSidebarOpen ? 'justify-end pr-2' : 'justify-center')}>
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-1 rounded-md hover:bg-black/10 dark:hover:bg-white/10 transition"
            >
              {isSidebarOpen ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
            </button>
          </div>
          
          {/* Navigation Links */}
          <div className="flex flex-col gap-y-2 w-full px-2">
            {navLinks.map((link, i) => (
              <Link
                key={i}
                href={link.href}
                className={cn(
                  'relative flex items-center cursor-pointer hover:bg-black/10 dark:hover:bg-white/10 duration-150 transition py-2 rounded-lg',
                  link.active ? 'text-black dark:text-white' : 'text-black/70 dark:text-white/70',
                  isSidebarOpen ? 'justify-start px-3 space-x-3' : 'justify-center' // Show text or center icon
                )}
              >
                <link.icon className={iconSize} />
                {isSidebarOpen && <span className="text-sm font-medium">{link.label}</span>} 
                {link.active && (
                  <div className="absolute right-0 -mr-2 h-full w-1 rounded-l-lg bg-black dark:bg-white" />
                )}
              </Link>
            ))}
          </div>

          {/* Bottom Section (Settings Link) */}
          <div className={cn('w-full mt-auto', isSidebarOpen ? 'px-4' : 'px-0')}>
            <Link 
                href="/settings"
                className={cn(
                    'relative flex items-center cursor-pointer hover:bg-black/10 dark:hover:bg-white/10 duration-150 transition py-2 rounded-lg',
                    isSidebarOpen ? 'justify-start px-3 space-x-3' : 'justify-center'
                )}
            >
                <Settings className={iconSize} />
                {isSidebarOpen && <span className="text-sm font-medium">Settings</span>}
            </Link>
          </div>
        </div>
      </div>

      {/* MOBILE NAVBAR (Fixed to the bottom of the screen, Hides on lg screens)
        - This implements the "down while the screen becomes less" requirement.
      */}
      <div className="fixed bottom-0 w-full z-50 flex flex-row items-center gap-x-6 bg-light-primary dark:bg-dark-primary px-4 py-4 shadow-sm lg:hidden">
        {navLinks.map((link, i) => (
          <Link
            href={link.href}
            key={i}
            className={cn(
              'relative flex flex-col items-center space-y-1 text-center w-full',
              link.active
                ? 'text-black dark:text-white'
                : 'text-black dark:text-white/70',
            )}
          >
            {link.active && (
              <div className="absolute top-0 -mt-4 h-1 w-full rounded-b-lg bg-black dark:bg-white" />
            )}
            <link.icon />
            <p className="text-xs">{link.label}</p>
          </Link>
        ))}
      </div>

      {/* MAIN CONTENT: Pass state to Layout to adjust margin */}
      <Layout sidebarOpen={isSidebarOpen}>{children}</Layout>
    </div>
  );
};

export default Sidebar;