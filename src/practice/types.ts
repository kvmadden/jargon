export type Evidence =
  | { kind: 'forest'; caption: string; reference: number; rows: [string, number, number, number][] }
  | { kind: 'flow'; caption: string; steps: string[] }
  | { kind: 'table'; caption: string; headers: string[]; rows: string[][] }
  | { kind: 'bars'; caption: string; max: number; unit: string; values: [string, number][] }
  | { kind: 'run'; caption: string; median: number; baselineCount: number; values: [string, number][] }
  | { kind: 'control'; caption: string; max: number; lines: [number, number, number]; values: [string, number][] }
  | { kind: 'timeline'; caption: string; days: number; fills: [number, number][] };

export interface Choice {
  text: string;
  why: string;
}

export type Challenge = {
  prompt: string;
  hint: string;
  evidence?: Evidence;
} & (
  | { kind: 'choice'; choices: Choice[]; correct: number }
  | { kind: 'number'; answer: number; unit: string; why: string; tolerance?: number }
  | { kind: 'brief'; criteria: string[]; example: string; followUp?: { prompt: string; example: string } }
);

export interface PracticeCase {
  id: string;
  title: string;
  topic: string;
  week?: number;
  programIds: string[];
  termIds: string[];
  concept: string;
  example: string;
  evidence: Evidence;
  challenges: Challenge[];
  takeaway: string;
}
