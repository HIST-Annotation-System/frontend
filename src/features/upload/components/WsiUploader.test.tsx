// @vitest-environment jsdom
import { act, createRef } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import WsiUploader from './WsiUploader';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('WsiUploader', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    root = createRoot(container);
  });

  afterEach(() => act(() => root.unmount()));

  it('renders the help and upload buttons, and hands out the file picker', () => {
    const pickerRef = createRef<(() => void) | null>() as { current: (() => void) | null };
    const onUploadClick = vi.fn();
    act(() => root.render(<WsiUploader onFiles={() => 0} pickerRef={pickerRef} onUploadClick={onUploadClick} />));
    expect(container.querySelector('.wsi-uploader__buttons')!.outerHTML).toMatchInlineSnapshot(`"<div class="wsi-uploader__buttons"><button type="button" class="btn btn--ghost btn--icon-only" aria-label="Obsługiwane formaty" title="Obsługiwane formaty"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-question-mark lucide-help-circle lucide-circle-help" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5"></path><path d="M12 17h.01"></path></svg></button><button type="button" class="btn btn--primary">Wgraj</button></div>"`);
    expect(typeof pickerRef.current).toBe('function');

    act(() => container.querySelectorAll<HTMLButtonElement>('.wsi-uploader__buttons > button')[1].click());
    expect(onUploadClick).toHaveBeenCalledTimes(1);
  });
});
