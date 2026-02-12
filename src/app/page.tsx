'use client';
import { PdfUploader } from '@/components/PdfUploader';
import { usePdfParser } from '@/hooks/usePdfParser';
import { useReader } from '@/context/ReaderContext';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const { processPdf, isProcessing, error } = usePdfParser();
  const { dispatch } = useReader();
  const router = useRouter();

  const handleFileSelect = async (file: File) => {
    const result = await processPdf(file);
    if (result) {
      dispatch({ type: 'SET_DOCUMENT', payload: result });
      router.push('/reader');
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-xl w-full space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-bold text-red-600 tracking-tight">Reeda</h1>
          <p className="text-xl text-gray-600">
            Listen to your documents. Upload a PDF to get started.
          </p>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <PdfUploader onFileSelect={handleFileSelect} isProcessing={isProcessing} />
          
          {error && (
            <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-lg text-sm text-center">
              {error}
            </div>
          )}
        </div>

        {isProcessing && (
           <div className="text-center text-gray-500 flex items-center justify-center gap-2">
             <Loader2 className="w-5 h-5 animate-spin" />
             <span>Extracting text from PDF...</span>
           </div>
        )}
      </div>
    </main>
  );
}
