import type { ReactNode } from 'react';
import { useUploadQueue } from '../features/upload/hooks/useUploadQueue';
import { UploadContext } from './useUpload';

interface UploadProviderProps {
  children: ReactNode;
}

/** Mounted above the router so the upload queue survives navigating between pages. */
export default function UploadProvider({ children }: UploadProviderProps) {
  const value = useUploadQueue();
  return <UploadContext.Provider value={value}>{children}</UploadContext.Provider>;
}
