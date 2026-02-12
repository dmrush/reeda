'use client';

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { DocumentMetadata, PageContent, VoiceSettings } from '@/types';

interface ReaderState {
  metadata: DocumentMetadata | null;
  pages: PageContent[];
  currentPageIndex: number; // 0-based
  currentParagraphIndex: number; // 0-based within page
  isPlaying: boolean;
  voiceSettings: VoiceSettings;
  zoomLevel: number; // Percentage (e.g., 100, 115, 130)
}

type Action =
  | { type: 'SET_DOCUMENT'; payload: { metadata: DocumentMetadata; pages: PageContent[] } }
  | { type: 'SET_PAGE'; payload: number }
  | { type: 'SET_PARAGRAPH'; payload: number }
  | { type: 'NEXT_PARAGRAPH' }
  | { type: 'PREV_PARAGRAPH' }
  | { type: 'NEXT_PAGE' }
  | { type: 'PREV_PAGE' }
  | { type: 'TOGGLE_PLAYBACK' }
  | { type: 'SET_PLAYING'; payload: boolean }
  | { type: 'UPDATE_VOICE_SETTINGS'; payload: Partial<VoiceSettings> }
  | { type: 'SET_ZOOM'; payload: number };

const initialState: ReaderState = {
  metadata: null,
  pages: [],
  currentPageIndex: 0,
  currentParagraphIndex: 0,
  isPlaying: false,
  voiceSettings: {
    voiceURI: null,
    rate: 1.0,
    pitch: 1.0,
    volume: 1.0,
  },
  zoomLevel: 100,
};

const ReaderContext = createContext<{
  state: ReaderState;
  dispatch: React.Dispatch<Action>;
} | undefined>(undefined);

function readerReducer(state: ReaderState, action: Action): ReaderState {
  switch (action.type) {
    case 'SET_DOCUMENT':
      return {
        ...state,
        metadata: action.payload.metadata,
        pages: action.payload.pages,
        currentPageIndex: 0,
        currentParagraphIndex: 0,
        isPlaying: false,
      };
    case 'SET_PAGE':
      return {
        ...state,
        currentPageIndex: Math.max(0, Math.min(action.payload, state.pages.length - 1)),
        currentParagraphIndex: 0,
      };
    case 'SET_PARAGRAPH':
        // Ensure paragraph exists
        const page = state.pages[state.currentPageIndex];
        if (!page) return state;
        return {
            ...state,
            currentParagraphIndex: Math.max(0, Math.min(action.payload, page.paragraphs.length - 1))
        };
    case 'NEXT_PARAGRAPH': {
      const page = state.pages[state.currentPageIndex];
      if (!page) return state;
      if (state.currentParagraphIndex < page.paragraphs.length - 1) {
        return { ...state, currentParagraphIndex: state.currentParagraphIndex + 1 };
      } else if (state.currentPageIndex < state.pages.length - 1) {
        return { ...state, currentPageIndex: state.currentPageIndex + 1, currentParagraphIndex: 0 };
      }
      return { ...state, isPlaying: false }; // End of doc
    }
    case 'PREV_PARAGRAPH': {
      if (state.currentParagraphIndex > 0) {
        return { ...state, currentParagraphIndex: state.currentParagraphIndex - 1 };
      } else if (state.currentPageIndex > 0) {
        const prevPage = state.pages[state.currentPageIndex - 1];
        return {
            ...state,
            currentPageIndex: state.currentPageIndex - 1,
            currentParagraphIndex: Math.max(0, prevPage.paragraphs.length - 1)
        };
      }
      return state;
    }
    case 'NEXT_PAGE':
      return readerReducer(state, { type: 'SET_PAGE', payload: state.currentPageIndex + 1 });
    case 'PREV_PAGE':
      return readerReducer(state, { type: 'SET_PAGE', payload: state.currentPageIndex - 1 });
    case 'TOGGLE_PLAYBACK':
      return { ...state, isPlaying: !state.isPlaying };
    case 'SET_PLAYING':
      return { ...state, isPlaying: action.payload };
    case 'UPDATE_VOICE_SETTINGS':
      return { ...state, voiceSettings: { ...state.voiceSettings, ...action.payload } };
    case 'SET_ZOOM':
      // Ensure bounds: 50% to 200%
      const newZoom = Math.max(50, Math.min(200, action.payload));
      // Persist to localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('reeda_zoom_level', newZoom.toString());
      }
      return { ...state, zoomLevel: newZoom };
    default:
      return state;
  }
}

export function ReaderProvider({ children }: { children: ReactNode }) {
  // Initialize from local storage if available
  // Note: We need to handle this carefully to avoid hydration mismatch.
  // We'll rely on useEffect to sync it or accept initial flash.
  // Or just use a useEffect to load it.
  
  const [state, dispatch] = useReducer(readerReducer, initialState);

  React.useEffect(() => {
    const savedZoom = localStorage.getItem('reeda_zoom_level');
    if (savedZoom) {
        dispatch({ type: 'SET_ZOOM', payload: parseInt(savedZoom, 10) });
    }
  }, []);

  return (
    <ReaderContext.Provider value={{ state, dispatch }}>
      {children}
    </ReaderContext.Provider>
  );
}

export function useReader() {
  const context = useContext(ReaderContext);
  if (context === undefined) {
    throw new Error('useReader must be used within a ReaderProvider');
  }
  return context;
}
