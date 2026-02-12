'use client';

import { useEffect } from 'react';
import { useReader } from '@/context/ReaderContext';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';

export function ReaderManager() {
  const { state, dispatch } = useReader();
  const { isPlaying, pages, currentPageIndex, currentParagraphIndex, voiceSettings } = state;
  const { speak, cancel } = useTextToSpeech(voiceSettings);

  useEffect(() => {
    // If not playing, stop everything
    if (!isPlaying) {
      cancel();
      return;
    }

    // If playing, get current text
    const page = pages[currentPageIndex];
    if (!page) return;
    
    const paragraph = page.paragraphs[currentParagraphIndex];
    
    if (!paragraph) {
        // If no paragraph, maybe next page?
        // The reducer handles NEXT_PARAGRAPH logic for page crossing, 
        // but if we land on an invalid index, we should stop.
        dispatch({ type: 'SET_PLAYING', payload: false });
        return;
    }

    // Speak it
    speak(paragraph.text, () => {
        // On End, advance to next
        // We dispatch NEXT_PARAGRAPH. 
        // If it was the last one, reducer sets isPlaying = false.
        dispatch({ type: 'NEXT_PARAGRAPH' });
    });

    // Cleanup: cancel speech when paragraph changes or component unmounts
    // This handles "skipping" effectively.
    return () => {
        cancel();
    };
  }, [isPlaying, currentPageIndex, currentParagraphIndex, pages, speak, cancel, dispatch]);

  return null;
}
