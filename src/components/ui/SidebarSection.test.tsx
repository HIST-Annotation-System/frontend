// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import SidebarSection from './SidebarSection';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('SidebarSection', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    root = createRoot(container);
  });

  afterEach(() => act(() => root.unmount()));

  it('starts unrolled and rolls up when its title is clicked', () => {
    act(() =>
      root.render(
        <SidebarSection title="Informacje" meta={3} collapsible>
          <p>Treść</p>
        </SidebarSection>,
      ),
    );
    expect(container.innerHTML).toMatchInlineSnapshot(`"<section class="sidebar-section"><header class="pane-strip"><button type="button" class="sidebar-section__toggle" aria-expanded="true"><span class="sidebar-section__caret">▾</span>Informacje<span class="sidebar-section__meta">3</span></button></header><div class="sidebar-section__body"><p>Treść</p></div></section>"`);

    act(() => container.querySelector('button')!.click());
    expect(container.innerHTML).toMatchInlineSnapshot(`"<section class="sidebar-section"><header class="pane-strip"><button type="button" class="sidebar-section__toggle" aria-expanded="false"><span class="sidebar-section__caret">▸</span>Informacje<span class="sidebar-section__meta">3</span></button></header></section>"`);
  });
});
