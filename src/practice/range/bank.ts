import type { Scenario } from '../analytics/questions';
import { ai } from './ai';
import { industry } from './industry';
import { interop } from './interop';
import { systems } from './systems';
import { field } from './field';
import { quality } from './quality';
import { code } from './code';
import { power } from './power';

export const bank: Record<string, readonly Scenario[]> = {
  ...ai, ...industry, ...interop, ...systems, ...field, ...quality, ...code, ...power,
};
