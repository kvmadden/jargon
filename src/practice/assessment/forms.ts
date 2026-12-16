import { domain0 } from './domain0';
import { domain1 } from './domain1';
import { domain2 } from './domain2';
import { domain3 } from './domain3';
import { domain4 } from './domain4';
import { domain5 } from './domain5';
import { domain6 } from './domain6';

// Independent questions, balanced by domain for feedback. Domain order from
// the 2026 US candidate handbook, detailed content outline, available from
// https://cdn.nahq.org/wp-content/uploads/2022/01/2026-US-handbook_V.2026.7.pdf
// These are never part of the ordinary practice or model prompt pool.
export const diagnostic = [...domain0, ...domain1, ...domain2, ...domain3, ...domain4, ...domain5, ...domain6];
