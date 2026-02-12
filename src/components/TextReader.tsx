'use client';

import React, { useEffect, useRef } from 'react';
import { useReader } from '@/context/ReaderContext';
import { cn } from '@/lib/utils';

export function TextReader() {
  const { state } = useReader();
  const { pages, currentPageIndex, currentParagraphIndex, zoomLevel } = state;
  const activeParagraphRef = useRef<HTMLDivElement>(null);

  const currentPage = pages[currentPageIndex];

  useEffect(() => {
    if (activeParagraphRef.current) {
      activeParagraphRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [currentParagraphIndex, currentPageIndex]);

  if (!currentPage) {
    return <div className="p-8 text-center text-gray-500">No content available</div>;
  }

  return (
    <div 
        className="max-w-3xl mx-auto p-6 md:p-10 bg-white shadow-sm min-h-screen pb-32 transition-all duration-200"
        style={{ fontSize: `${zoomLevel}%` }}
    >
      <div className="mb-8 text-sm text-gray-400 text-center uppercase tracking-wide" style={{ fontSize: '1rem' }}>
        Page {currentPageIndex + 1} of {pages.length}
      </div>
      
      <div className="leading-relaxed text-gray-800 font-serif" style={{ fontSize: '1.25em' }}>
        {currentPage.paragraphs.map((paragraph, idx) => {
          const isActive = idx === currentParagraphIndex;
          return (
            <span
              key={paragraph.id}
              ref={isActive ? activeParagraphRef : null}
              className={cn(
                "transition-all duration-300 rounded px-1",
                isActive 
                  ? "bg-red-100 text-gray-900 shadow-sm font-medium decoration-red-200 underline decoration-2 underline-offset-4" 
                  : "text-gray-700 hover:bg-gray-50"
              )}
            >
              {paragraph.text}{' '}
            </span>
          );
        })}
      </div>
    </div>
  );
}
