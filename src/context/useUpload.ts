import { createContext, useContext } from 'react';
import type { useUploadQueue } from '../features/upload/hooks/useUploadQueue';

// Apart from UploadProvider.tsx, which may then export only its component (React fast refresh).
type UploadContextValue = ReturnType<typeof useUploadQueue>;

export const UploadContext = createContext<UploadContextValue | null>(null);

export function useUpload(): UploadContextValue {
  const context = useContext(UploadContext);
  if (!context) {
    throw new Error('useUpload must be used within an UploadProvider');
  }
  return context;
}
