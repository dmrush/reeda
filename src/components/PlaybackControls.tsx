'use client';

import React from 'react';
import { useReader } from '@/context/ReaderContext';
import { Play, Pause, SkipBack, SkipForward, ChevronLeft, ChevronRight, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PlaybackControlsProps {
  onOpenSettings?: () => void;
}

export function PlaybackControls({ onOpenSettings }: PlaybackControlsProps) {
  const { state, dispatch } = useReader();
  const { isPlaying, pages } = state;
  const hasPages = pages.length > 0;

  if (!hasPages) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-gray-200 p-4 pb-8 md:pb-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-50">
      <div className="max-w-2xl mx-auto flex items-center justify-between gap-4 md:gap-8">
        
        {/* Settings (Mobile) */}
         <button
          onClick={onOpenSettings}
          className="p-2 text-gray-500 hover:text-red-600 md:hidden"
        >
          <Settings className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 md:gap-4 flex-1 justify-center">
            {/* Previous Page */}
            <button
            onClick={() => dispatch({ type: 'PREV_PAGE' })}
            className="p-2 text-gray-400 hover:text-red-600 transition-colors hidden sm:block"
            title="Previous Page"
            >
            <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Previous Paragraph */}
            <button
            onClick={() => dispatch({ type: 'PREV_PARAGRAPH' })}
            className="p-3 text-gray-600 hover:text-red-600 transition-colors rounded-full hover:bg-gray-100"
            title="Previous Paragraph"
            >
            <SkipBack className="w-6 h-6 fill-current" />
            </button>

            {/* Play/Pause */}
            <button
            onClick={() => dispatch({ type: 'TOGGLE_PLAYBACK' })}
            className={cn(
                "p-4 rounded-full text-white shadow-xl transition-all hover:scale-105 active:scale-95 flex items-center justify-center w-16 h-16",
                isPlaying ? "bg-red-600 hover:bg-red-700" : "bg-red-600 hover:bg-red-700"
            )}
            title={isPlaying ? "Pause" : "Play"}
            >
            {isPlaying ? (
                <Pause className="w-8 h-8 fill-current" />
            ) : (
                <Play className="w-8 h-8 fill-current ml-1" />
            )}
            </button>

            {/* Next Paragraph */}
            <button
            onClick={() => dispatch({ type: 'NEXT_PARAGRAPH' })}
            className="p-3 text-gray-600 hover:text-red-600 transition-colors rounded-full hover:bg-gray-100"
            title="Next Paragraph"
            >
            <SkipForward className="w-6 h-6 fill-current" />
            </button>

            {/* Next Page */}
            <button
            onClick={() => dispatch({ type: 'NEXT_PAGE' })}
            className="p-2 text-gray-400 hover:text-red-600 transition-colors hidden sm:block"
            title="Next Page"
            >
            <ChevronRight className="w-6 h-6" />
            </button>
        </div>

        {/* Settings (Desktop) */}
         <button
          onClick={onOpenSettings}
          className="p-2 text-gray-500 hover:text-red-600 hidden md:block"
        >
          <Settings className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
