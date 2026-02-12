import { useState, useCallback } from 'react';
import { DocumentMetadata, PageContent, Paragraph } from '@/types';
import { splitIntoSentences } from '@/lib/text-processing';

interface UsePdfParserReturn {
  isProcessing: boolean;
  error: string | null;
  processPdf: (file: File) => Promise<{ metadata: DocumentMetadata; pages: PageContent[] } | null>;
}

export function usePdfParser(): UsePdfParserReturn {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processPdf = useCallback(async (file: File) => {
    setIsProcessing(true);
    setError(null);

    try {
      // Dynamic import to avoid SSR issues
      const pdfjsLib = await import('pdfjs-dist');
      
      // Set worker source
      // Using unpkg for simplicity. In production, copy worker to public/
      if (typeof window !== 'undefined' && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@4.4.168/build/pdf.worker.min.mjs`;
      }

      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;

      const totalPages = pdf.numPages;
      const pages: PageContent[] = [];
      const docId = crypto.randomUUID();

      for (let i = 1; i <= totalPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        
        // Basic text extraction
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const items = textContent.items as any[];
        let pageText = '';
        let lastY: number | null = null;
        
        // Simple layout preservation based on Y coordinate changes
        // This helps to identify new lines/paragraphs
        for (const item of items) {
            // pdfjs coordinate system: (0,0) is bottom-left. transform[5] is Y.
            // When moving down, Y decreases.
            // Check for significant vertical gap to infer paragraph/line break
            const currentY = item.transform[5];
            if (lastY !== null && Math.abs(currentY - lastY) > 10) {
                pageText += '\n';
            } else if (pageText.length > 0 && !pageText.endsWith(' ') && !pageText.endsWith('\n')) {
                pageText += ' ';
            }
            pageText += item.str;
            lastY = currentY;
        }

        // Split text into sentences using robust splitter
        // This handles abbreviations and removes internal newlines
        const sentenceTexts = splitIntoSentences(pageText);

        const paragraphs: Paragraph[] = sentenceTexts.map((text, idx) => ({
          id: `${docId}-p-${i}-${idx}`,
          index: idx,
          text: text.trim(),
          startIndex: 0, 
          endIndex: 0
        }));

        pages.push({
          id: `${docId}-page-${i}`,
          documentId: docId,
          pageNumber: i,
          text: pageText,
          paragraphs
        });
      }

      const metadata: DocumentMetadata = {
        id: docId,
        filename: file.name,
        totalPages,
        fileSize: file.size,
        uploadDate: new Date().toISOString(),
        lastReadPosition: { page: 1, paragraph: 0 },
        readingProgress: 0
      };

      setIsProcessing(false);
      return { metadata, pages };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error('PDF parsing error:', err);
      setError(err.message || 'Failed to parse PDF');
      setIsProcessing(false);
      return null;
    }
  }, []);

  return { isProcessing, error, processPdf };
}
