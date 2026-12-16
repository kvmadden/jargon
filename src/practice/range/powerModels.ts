import type { Model } from './model';

export const powerModels: Record<string, Model> = {
  'bi-prepare': {
    kind: 'meter',
    ask: 'ten visits include four from north. the other six each have one lookup match. change the number of north matches. how many rows follow a left outer merge and expansion?',
    label: 'north matches', unit: '',
    points: [[0, 10], [1, 10], [2, 14], [3, 18], [4, 22], [5, 26]],
    result: 'expanded rows', suffix: '', reference: 10,
    note: 'zero matches leaves four visits with blank lookup fields. one match fills those blanks. every additional match repeats all four north visits and can inflate a sum.',
  },
  'bi-model': {
    kind: 'meter',
    ask: 'site A completes 90% of visits and site B completes 50%. give A more of the 100 visits. what would a measure dividing total completions by total visits show?',
    label: 'visits at A', unit: '',
    points: [[10, 54], [20, 58], [30, 62], [40, 66], [50, 70], [60, 74], [70, 78], [80, 82], [90, 86]],
    result: 'completion', suffix: '%', reference: 70,
    note: 'the simple mean of the two site rates stays at 70%. when A has 80 visits, 72 plus 10 visits finish. the measure returns 82% in that context.',
  },
  'bi-read': {
    kind: 'gate',
    ask: 'north accounts for 30 of 100 visits. a reader wants a selected clinic’s share visible inside the network total. try two interactions on a column chart that supports both.',
    a: ['selection', 'none', 'north'],
    b: ['interaction', 'filter', 'highlight'],
    results: [
      ['all 100', 'without a selection, the network column shows all visits. select a clinic to see the filter act.'],
      ['no highlight', 'the chart has the full column but no selected subset to emphasize.'],
      ['30 alone', 'the filter keeps north’s 30 visits. the other 70 disappear from this visual.'],
      ['30 within 100', 'highlighting emphasizes north’s segment and keeps the full height of 100 visible.'],
    ],
    lanes: [0, 0, 0, 1],
  },
  'bi-share': {
    kind: 'gate',
    ask: 'a reader must see only their region and today’s new orders. a tested regional RLS role applies to this account. assume no other grants. which setup satisfies both needs?',
    a: ['workspace role', 'Contributor', 'Viewer'],
    b: ['last import', 'before orders', 'after orders'],
    results: [
      ['two gaps', 'the import lacks the new orders. Contributor edit rights also put this user outside the Viewer RLS boundary.'],
      ['scope too broad', 'the orders are current but the Contributor role grants editing rights. test with the intended read-only role.'],
      ['stale data', 'the regional filter applies to this Viewer. the imported snapshot still predates the new orders.'],
      ['both checks pass', 'the Viewer gets regional filtering and the successful import includes today’s orders. verify timestamps and sample permitted rows.'],
    ],
    lanes: [0, 0, 0, 1],
  },
};
