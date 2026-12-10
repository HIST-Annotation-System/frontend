// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import Button from './Button';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Button', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    root = createRoot(container);
  });

  afterEach(() => act(() => root.unmount()));

  it('renders its variant, toggle state and extra class as classes', () => {
    act(() =>
      root.render(
        <>
          <Button>Zwykły</Button>
          <Button variant="primary" type="submit" disabled>
            Zapisz
          </Button>
          <Button variant="ghost" icon={<i />} aria-label="Ikona" />
          <Button variant="danger" className="extra" title="Usuń">
            Usuń
          </Button>
          <Button active>Przełącznik</Button>
          <Button active={false}>Wyłączony</Button>
        </>,
      ),
    );
    expect(container.innerHTML).toMatchInlineSnapshot(`"<button type="button" class="btn btn--default">Zwykły</button><button type="submit" class="btn btn--primary" disabled="">Zapisz</button><button type="button" class="btn btn--ghost btn--icon-only" aria-label="Ikona"><i></i></button><button type="button" class="btn btn--danger extra" title="Usuń">Usuń</button><button type="button" class="btn btn--default btn--active" aria-pressed="true">Przełącznik</button><button type="button" class="btn btn--default" aria-pressed="false">Wyłączony</button>"`);
  });
});
