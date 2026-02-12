import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PdfUploaderProps {
  onFileSelect: (file: File) => void;
  isProcessing?: boolean;
}

export function PdfUploader({ onFileSelect, isProcessing }: PdfUploaderProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFileSelect(acceptedFiles[0]);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false,
    disabled: isProcessing
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-4 min-h-[300px] bg-white",
        isDragActive ? "border-red-500 bg-red-50" : "border-gray-300 hover:border-red-400 hover:bg-gray-50",
        isProcessing && "opacity-50 cursor-not-allowed"
      )}
    >
      <input {...getInputProps()} />
      <div className="bg-red-100 p-4 rounded-full">
        <Upload className="w-10 h-10 text-red-600" />
      </div>
      <div className="space-y-2">
        <h3 className="text-xl font-semibold text-gray-900">
          {isProcessing ? 'Processing PDF...' : 'Upload your PDF'}
        </h3>
        <p className="text-gray-500">
          {isDragActive
            ? "Drop the PDF here"
            : "Drag & drop or click to browse"}
        </p>
      </div>
      <p className="text-xs text-gray-400 mt-4">
        Supported format: PDF
      </p>
    </div>
  );
}
