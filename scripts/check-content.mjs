import { readFileSync } from 'node:fs';

const content = readFileSync(new URL('../src/content.js', import.meta.url), 'utf8');
const forbidden = [/ADD LINK/i, /ADD OWN SCREENSHOT/i, /\bTBD\b/i, /\bLorem\b/i];
const found = forbidden.filter(pattern => pattern.test(content));
if (found.length) {
  console.error('Content contains unfinished public copy:', found.map(String).join(', '));
  process.exit(1);
}
