'use client';

import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/layout/Sidebar';
import Header from '../../components/layout/Header';
import MobileNav from '../../components/layout/MobileNav';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Close mobile navigation drawer on resize if it goes back to desktop viewports
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileNavOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-50 dark:bg-zinc-950 font-sans antialiased text-zinc-800 dark:text-zinc-100">
      
      {/* Sidebar for large viewports */}
      <Sidebar />

      {/* Mobile Nav drawer */}
      <MobileNav isOpen={isMobileNavOpen} onClose={() => setIsMobileNavOpen(false)} />

      {/* Main content body wrap */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        
        {/* Sticky Header */}
        <Header onMenuClick={() => setIsMobileNavOpen(true)} />

        {/* Scrollable Viewport Page Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 bg-zinc-50/50 dark:bg-zinc-950/50">
          <div className="max-w-7xl mx-auto space-y-8">
            {children}
          </div>
        </main>

      </div>

    </div>
  );
}
