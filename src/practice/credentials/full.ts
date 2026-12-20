import { arrange, type Form } from './engine.ts';
import { cases } from './cases.ts';
import { foundations } from './foundations.ts';
import { rules } from './rules.ts';
import { development } from './development.ts';
import { deployment } from './deployment.ts';
import { extra } from './extra.ts';

// Keep the published form stable across refreshes and devices. Each half has
// five complete cases plus 35 standalone items. Bump the ID for future forms.
const standalone = [...foundations, ...rules, ...development, ...deployment, ...extra];
const order = [
  35, 25, 14, 40, 3, 17, 53, 50, 65, 6, 7, 28, 46, 58, 45, 42, 9, 11, 54, 39, 64, 32, 41, 69, 16, 27, 49, 63, 66,
  15, 10, 60, 19, 48, 4, 36, 57, 55, 8, 23, 29, 21, 43, 30, 56, 0, 18, 52, 47, 20, 61, 12, 5, 38, 2, 13, 37, 33, 24,
  34, 31, 62, 59, 68, 44, 26, 51, 22, 67, 1,
];
const interleaved = order.map((n) => standalone[n]!);
const caseOrder = [5, 1, 8, 7, 2, 9, 3, 0, 4, 6];
const insertAt = [3, 10, 16, 24, 30, 36, 44, 52, 58, 66];
for (let j = caseOrder.length - 1; j >= 0; j--) interleaved.splice(insertAt[j]!, 0, ...cases[caseOrder[j]!]!);
export const full: Form = {
  id: 'field-1',
  title: 'AIGP · full diagnostic',
  split: true,
  seconds: 4950,
  items: arrange(
    interleaved,
    'ADDCABDDBACAACBAADABBBCDCCABBDACCCACBDDCABCDCCBDBDCBCBCADCDBBADDCABAADBCAADACBDBADBADBCBDAABDCCBACDD',
  ),
};
