import type { Difficulty } from './formats/types';

export type Mix = 'Balanced' | 'Easy-heavy' | 'Hard-heavy';

// Difficulty mix
const MIX_RATIOS: Record<Mix, [easy: number, hard: number]> = {
  Balanced: [1 / 3, 1 / 3],
  'Easy-heavy': [0.5, 0.2],
  'Hard-heavy': [0.2, 0.5],
};

export function planDifficulties(count: number, mix: Mix): Difficulty[] {
  const [easyShare, hardShare] = MIX_RATIOS[mix];
  const easy = Math.round(count * easyShare);
  const hard = Math.round(count * hardShare);
  const medium = Math.max(0, count - easy - hard);
  const rep = (d: Difficulty, n: number) => Array.from({ length: n }, () => d);
  return [...rep('easy', easy), ...rep('medium', medium), ...rep('hard', hard)].slice(0, count);
}

// Chunking
export function splitIntoChunks(difficulties: Difficulty[], perRequest: number): Difficulty[][] {
  const chunkCount = Math.max(1, Math.ceil(difficulties.length / perRequest));
  const chunks: Difficulty[][] = Array.from({ length: chunkCount }, () => []);
  difficulties.forEach((d, i) => chunks[i % chunkCount].push(d));
  return chunks;
}

// Prompt
export function buildPrompt(opts: {
  formatLabel: string;
  subject: string;
  topic: string;
  notes: string;
  difficulties: Difficulty[];
  part: number;
  parts: number;
}): string {
  const { formatLabel, subject, topic, notes, difficulties, part, parts } = opts;
  const overlapHint =
    parts > 1
      ? `\nThis is part ${part} of ${parts}; the other parts are generated separately. To avoid overlap, draw your items mainly from portion ${part} of ${parts} of the notes (by order) and test different concepts.`
      : '';

  return `Quiz format: ${formatLabel}
Subject: ${subject}
Topic: ${topic}
Number of items: ${difficulties.length}
Difficulty of each item, in order: ${difficulties.join(', ')}${overlapHint}

LECTURE NOTES:
"""
${notes}
"""

Generate the practice quiz.`;
}
