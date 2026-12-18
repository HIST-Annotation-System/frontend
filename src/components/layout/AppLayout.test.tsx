// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AccountResponse } from '../../types/user';
import AppLayout from './AppLayout';

vi.mock('../../context/useAuth', () => ({
  useAuth: () => ({
    user: {
      id: 1,
      username: 'ala',
      role: 'ANNOTATOR',
      is_first_login: false,
      organization: null,
      profile: { id: 1, first_name: '', last_name: '', can_upload: false },
    } satisfies AccountResponse,
    logout: vi.fn(),
  }),
}));
vi.mock('../../context/useTheme', () => ({ useTheme: () => ({ theme: 'light', toggleTheme: vi.fn() }) }));
vi.mock('./UploadStatusBar', () => ({ default: () => null }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('AppLayout user menu', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() =>
      root.render(
        <MemoryRouter>
          <AppLayout />
        </MemoryRouter>,
      ),
    );
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  const trigger = () => container.querySelector<HTMLButtonElement>('#user-menu-trigger')!;
  const items = () => [...container.querySelectorAll<HTMLElement>('[role="menuitem"]')];

  it('focuses the first item once open, and the trigger again once closed with Escape', async () => {
    act(() => trigger().click());
    await vi.waitFor(() => expect(document.activeElement).toBe(items()[0]));
    expect(trigger().getAttribute('aria-expanded')).toBe('true');

    act(() => {
      items()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(items()).toHaveLength(0);
    expect(document.activeElement).toBe(trigger());
  });
});
