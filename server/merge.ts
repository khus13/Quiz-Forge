import type { ChunkResult } from './gemini';
import type { FormatConfig, GeneratedItem, QuizFormat } from './formats/types';

export function mergeResults(opts: {
  format: QuizFormat;
  config: FormatConfig;
  results: ChunkResult[];
  count: number;
  subject: string;
  topic: string;
  failedChunks: number;
}) {
  const { format, config, results, count, subject, topic, failedChunks } = opts;
  const seen = new Set<string>();
  const items: GeneratedItem[] = [];
  let dropped = 0;

  // Validate + dedupe
  for (const { data } of results) {
    for (const raw of data.quiz ?? []) {
      const item = config.normalize ? config.normalize(raw) : raw;
      if (!config.validate(item)) {
        dropped++;
        continue;
      }
      const key = config.dedupeKey(item);
      if (seen.has(key)) continue;
      seen.add(key);
      items.push(item);
    }
  }

  const quiz = items.slice(0, count).map((item, i) => ({ ...item, id: i + 1, format }));
  const warnings = Array.from(new Set(results.flatMap((r) => r.data.warnings ?? [])));

  // Shortfall warnings
  if (failedChunks > 0) {
    warnings.push(
      `Only ${quiz.length} of ${count} items could be generated because Gemini was busy. Click Generate again for a full set.`
    );
  } else if (quiz.length < count && dropped > 0) {
    warnings.push(`Only ${quiz.length} of ${count} items passed the quality check. Click Generate again for a full set.`);
  }

  return {
    format,
    subject: results[0]?.data.subject || subject,
    topic: results[0]?.data.topic || topic,
    notes_sufficient: results.every((r) => r.data.notes_sufficient !== false),
    warnings,
    quiz,
  };
}
