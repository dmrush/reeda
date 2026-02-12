'use client';
import { ReaderProvider } from '@/context/ReaderContext';

export function Providers({ children }: { children: React.ReactNode }) {
  return <ReaderProvider>{children}</ReaderProvider>;
}
