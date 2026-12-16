// One compact experiment per existing case. The data live with the explanation.
export type Gate = {
  kind: 'gate';
  ask: string;
  // Toggle two pieces of evidence independently. Start with both at index zero.
  a: [label: string, first: string, second: string];
  b: [label: string, first: string, second: string];
  // Each terminal is a short label followed by the consequence. Order 00, 01, 10, 11.
  results: [outcome: string, note: string][];
  // Terminal lane 0 for an unresolved decision, 1 for a supported decision.
  lanes: [number, number, number, number];
};
export type Meter = {
  kind: 'meter';
  ask: string;
  label: string; unit: string;
  // Marks to plot, in slider order. Show at least four.
  points: [input: number, outcome: number][];
  result: string; suffix: string;
  // Optional comparison line on the outcome scale.
  reference?: number;
  note: string;
};
export type Model = Gate | Meter;
