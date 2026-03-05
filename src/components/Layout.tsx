// const Layout = ({ children }: { children: React.ReactNode }) => {
//   return (
//     <main className="lg:pl-20 bg-light-primary dark:bg-dark-primary min-h-screen">
//       <div className="max-w-screen-lg lg:mx-auto mx-4">{children}</div>
//     </main>
//   );
// };

// export default Layout;
// components/Layout.tsx

import React from 'react';
import { cn } from '@/lib/utils'; 

const Layout = ({ 
    children, 
    sidebarOpen // Accept the prop from Sidebar.tsx
}: { 
    children: React.ReactNode; 
    sidebarOpen: boolean; 
}) => {
    
    // Dynamic margin: 20 units when closed, 64 units when open
    const contentMarginClass = sidebarOpen ? 'lg:ml-64' : 'lg:ml-20';

    return (
        <main
            className={cn(
                "min-h-full transition-all duration-300 pb-20 lg:pb-0",
                contentMarginClass // Apply dynamic margin to shift content
            )}
        >
            {children}
        </main>
    );
};

export default Layout;