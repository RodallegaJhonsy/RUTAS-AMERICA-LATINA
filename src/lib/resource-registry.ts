import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  ResourceRegistryEntrySchema,
  type ResourceRegistryEntry,
} from '@/content/schemas';

/**
 * Parsea una línea CSV respetando comillas dobles escapadas (RFC 4180).
 */
export function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

export function loadResourceRegistry(
  csvPath = resolve(process.cwd(), 'docs/recursos/registro-recursos.csv'),
): ResourceRegistryEntry[] {
  const raw = readFileSync(csvPath, 'utf-8').replace(/^\uFEFF/, '');
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    return [];
  }

  const headers = parseCsvLine(lines[0] ?? '');
  const entries: ResourceRegistryEntry[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i] ?? '');
    const record: Record<string, string> = {};
    headers.forEach((h, idx) => {
      record[h] = values[idx] ?? '';
    });
    entries.push(ResourceRegistryEntrySchema.parse(record));
  }

  return entries;
}
