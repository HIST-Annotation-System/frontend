import type { ReactNode } from 'react';
import { useHotspotUpload } from '../features/hotspots/hooks/useHotspotUpload';
import { HotspotUploadContext } from './useHotspotUploadContext';

interface HotspotUploadProviderProps {
  children: ReactNode;
}

/** Mounted above the router so image uploads into a hotspot folder go on while navigating between pages. */
export default function HotspotUploadProvider({ children }: HotspotUploadProviderProps) {
  const value = useHotspotUpload();
  return <HotspotUploadContext.Provider value={value}>{children}</HotspotUploadContext.Provider>;
}
