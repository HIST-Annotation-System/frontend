// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Agreement } from '../../../types/reannotation';
import { useAgreement } from '../hooks/useReannotation';
import AgreementDialog from './AgreementDialog';

vi.mock('../hooks/useReannotation', () => ({ useAgreement: vi.fn() }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const agreement: Agreement = {
  layered: true,
  my_status: 'confirmed',
  started_count: 3,
  confirmed_count: 3,
  metric: 'kappa',
  threshold: 0.6,
  kappa: 0.52,
  ac1: 0.7,
  iou: null,
  min_confirmed: 3,
  ready: false,
  participants: [
    { account_id: 1, username: 'ala', full_name: 'Ala Kot', status: 'confirmed', confirmed_at: null },
    { account_id: 2, username: 'ola', full_name: null, status: 'draft', confirmed_at: null },
  ],
  annotators: [
    {
      account_id: 1,
      username: 'ala',
      full_name: 'Ala Kot',
      kappa_without: 0.4,
      ac1_without: null,
      iou_without: 0.5,
      iou_with_rest: 0.75,
      changes: { unchanged: ['a'], reshaped: [], relabeled: ['b', 'c'], removed: [], added: [] },
    },
  ],
};

describe('AgreementDialog', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    // jsdom has no modal dialogs.
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
      this.open = true;
    };
    container = document.createElement('div');
    root = createRoot(container);
  });

  afterEach(() => act(() => root.unmount()));

  it('lists the figures, the participants and each annotator', () => {
    vi.mocked(useAgreement).mockReturnValue({
      data: agreement,
      isPending: false,
      isError: false,
      error: null,
    } as unknown as ReturnType<typeof useAgreement>);
    act(() => root.render(<AgreementDialog hotspotId="h1" hotspotName="Hotspot 1" open onClose={() => {}} />));
    expect(container.querySelector('.modal__body')!.innerHTML).toMatchInlineSnapshot(`"<dl class="agreement-facts"><dt>Zatwierdziło</dt><dd>3 (min. 3)</dd><div class="agreement-facts__row"><dt>κ Fleissa<span class="agreement-facts__gate"> (decyduje)</span></dt><dd>0.52</dd></div><div class="agreement-facts__row"><dt>AC1 Gweta</dt><dd>0.70</dd></div><div class="agreement-facts__row"><dt>Jaccard (IoU)</dt><dd>—</dd></div><dt>Próg T</dt><dd>0.60<span class="agreement-facts__gate"> · nieosiągnięty</span></dd><dt>Stan</dt><dd>Jeszcze nie poprawione</dd></dl><h3 class="agreement-heading">Anotatorzy</h3><ul class="agreement-participants"><li><span>Ala Kot</span><span class="agreement-participants__status">zatwierdził</span></li><li><span>ola</span><span class="agreement-participants__status">w trakcie</span></li></ul><h3 class="agreement-heading">Wkład każdego</h3><div class="agreement-table-wrap"><table class="agreement-table"><thead><tr><th>Anotator</th><th title="Zgodność grupy bez tej osoby">κ bez</th><th title="Zgodność grupy bez tej osoby">AC1 bez</th><th title="Zgodność grupy bez tej osoby">Jaccard bez</th><th title="Średni indeks Jaccarda (IoU) z pozostałymi">Jaccard z resztą</th><th>Zmiany względem modelu</th></tr></thead><tbody><tr><td>Ala Kot</td><td class="mono-data">0.40</td><td class="mono-data">—</td><td class="mono-data">0.50</td><td class="mono-data">0.75</td><td class="agreement-table__changes">bez zmian: 1 · zmieniony typ: 2</td></tr></tbody></table></div>"`);
  });
});
