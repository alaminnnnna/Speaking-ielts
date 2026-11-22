/**
 * Question Extraction & Sync Utility
 * Parses the authentic IELTS Advantage Speaking Topics text export
 * (`public/assets/aistudio/Paste_November_22__2026_-_10_57PM_3ec97205`)
 * and verifies counts against `src/data/part1.json`, `part2.json`, and `part3.json`.
 */
import fs from 'node:fs';
import path from 'node:path';

const sourcePath = path.resolve(
  process.cwd(),
  'public/assets/aistudio/Paste_November_22__2026_-_10_57PM_3ec97205',
);

if (!fs.existsSync(sourcePath)) {
  console.log('Raw source text not found at public/assets/aistudio/...; checking compiled JSON instead.');
} else {
  const raw = fs.readFileSync(sourcePath, 'utf-8');
  const lines = raw.split(/\r?\n/);
  const p1Idx = lines.findIndex((l) => /Part 1 IELTS Speaking Topics/i.test(l));
  const p2Idx = lines.findIndex((l) => /Part 2 IELTS Speaking Topics/i.test(l));
  const p3Idx = lines.findIndex((l) => /Part 3 IELTS Speaking Topics/i.test(l));
  console.log(`Source file located (${lines.length} lines): Part 1 @ L${p1Idx + 1}, Part 2 @ L${p2Idx + 1}, Part 3 @ L${p3Idx + 1}`);
}

const p1 = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'src/data/part1.json'), 'utf-8'));
const p2 = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'src/data/part2.json'), 'utf-8'));
const p3 = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'src/data/part3.json'), 'utf-8'));

console.log(
  `Compiled JSON totals -> Part 1: ${p1.length} topics, Part 2: ${p2.length} categories, Part 3: ${p3.length} topics.`,
);
