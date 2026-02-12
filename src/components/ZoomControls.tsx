
'use client';

import React, { useEffect } from 'react';
import { useReader } from '@/context/ReaderContext';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ZoomControls() {
  const { state, dispatch } = useReader();
  const { zoomLevel } = state;

  const handleZoomIn = () => {
    dispatch({ type: 'SET_ZOOM', payload: zoomLevel + 15 });
  };

  const handleZoomOut = () => {
    dispatch({ type: 'SET_ZOOM', payload: zoomLevel - 15 });
  };

  // Apply zoom to root HTML element
  // REMOVED: document.documentElement.style.fontSize = `${zoomLevel}%`;
  // We will apply this directly in TextReader.tsx instead

  return (
    <div className="flex items-center bg-gray-100 rounded-lg p-1 border border-gray-200 shadow-inner">
      <button
        onClick={handleZoomOut}
        disabled={zoomLevel <= 50}
        className={cn(
          "p-2 rounded-md transition-colors",
          zoomLevel <= 50 ? "text-gray-300 cursor-not-allowed" : "text-gray-600 hover:text-red-600 hover:bg-white shadow-sm"
        )}
        title="Zoom Out (-15%)"
      >
        <ZoomOut className="w-4 h-4" />
      </button>
      
      <span className="text-xs font-medium text-gray-500 w-12 text-center select-none">
        {zoomLevel}%
      </span>
      
      <button
        onClick={handleZoomIn}
        disabled={zoomLevel >= 200}
        className={cn(
          "p-2 rounded-md transition-colors",
          zoomLevel >= 200 ? "text-gray-300 cursor-not-allowed" : "text-gray-600 hover:text-red-600 hover:bg-white shadow-sm"
        )}
        title="Zoom In (+15%)"
      >
        <ZoomIn className="w-4 h-4" />
      </button>
    </div>
  );
}
