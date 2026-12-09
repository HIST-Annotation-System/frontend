import { createContext, useContext } from 'react';
import type { useHotspotUpload } from '../features/hotspots/hooks/useHotspotUpload';

// Apart from HotspotUploadProvider.tsx, which may then export only its component (React fast refresh).
type HotspotUploadContextValue = ReturnType<typeof useHotspotUpload>;

export const HotspotUploadContext = createContext<HotspotUploadContextValue | null>(null);

export function useHotspotUploadContext(): HotspotUploadContextValue {
  const context = useContext(HotspotUploadContext);
  if (!context) {
    throw new Error('useHotspotUploadContext must be used within a HotspotUploadProvider');
  }
  return context;
}
