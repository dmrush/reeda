'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useReader } from '@/context/ReaderContext';
import { TextReader } from '@/components/TextReader';
import { PlaybackControls } from '@/components/PlaybackControls';
import { VoiceSettings } from '@/components/VoiceSettings';
import { ReaderManager } from '@/components/ReaderManager';
import { ZoomControls } from '@/components/ZoomControls';
import { ArrowLeft } from 'lucide-react';

export default function ReaderPage() {
  const { state } = useReader();
  const router = useRouter();
  const [showSettings, setShowSettings] = useState(false);

  // Protect route
  useEffect(() => {
    if (!state.metadata) {
      router.replace('/');
    }
  }, [state.metadata, router]);

  if (!state.metadata) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-gray-200 px-4 py-3 z-40 shadow-sm flex items-center justify-between transition-all">
         <button 
            onClick={() => router.push('/')}
            className="flex items-center text-gray-600 hover:text-red-600 transition-colors p-2 -ml-2 rounded-lg hover:bg-gray-100"
         >
            <ArrowLeft className="w-5 h-5 mr-2" />
            <span className="font-medium">Library</span>
         </button>
         <h1 className="text-lg font-semibold text-gray-800 truncate max-w-[200px] md:max-w-md hidden sm:block">
            {state.metadata.filename}
         </h1>
         <div className="flex items-center gap-2">
            <ZoomControls />
         </div>
      </header>

      <main>
        <TextReader />
      </main>

      <PlaybackControls onOpenSettings={() => setShowSettings(true)} />
      <VoiceSettings isOpen={showSettings} onClose={() => setShowSettings(false)} />
      
      {/* Logic Controller */}
      <ReaderManager />
    </div>
  );
}
