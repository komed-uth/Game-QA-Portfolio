import { readFile } from 'node:fs/promises';
import { scanMarkdown } from './markdown.mjs';

function inventory(labels, empty, hint) {
  let refine = labels.length > 10;
  const rows = labels.slice(0, 10).map(label => {
    const line = String(label).replace(/[\r\n\u2028\u2029]+/g, ' ');
    if (line.length <= 350) return line;
    refine = true;
    return line.slice(0, 347) + '...';
  });
  console.log(rows.join('\n') || empty);
  if (refine) console.log('REFINE: ' + hint);
}

function excerpt(text) {
  const value = text.replace(/\r\n?|\u2028|\u2029/g, '\n').trim();
  if (value.length > 4000 || value.split('\n').length > 60) {
    throw new Error('REFINE: selection exceeds 4000 characters or 60 lines; choose a smaller subsection or inspect a bounded range in retained source.');
  }
  console.log(value);
}

function section(body, heading) {
  const headings = scanMarkdown(body).headings;
  let selected = headings.filter(item => item.title === heading);
  if (!selected.length && heading.includes(' > ')) {
    const parents = [];
    selected = headings.filter(item => {
      while (parents.length && parents.at(-1).depth >= item.depth) parents.pop();
      parents.push(item);
      return parents.map(parent => parent.title).join(' > ') === heading;
    });
  }
  if (selected.length !== 1) throw new Error('Section is missing or ambiguous; use Parent > Child to refine.');
  const [start] = selected;
  const end = headings.find(item => item.index > start.index && item.depth <= start.depth);
  return body.slice(start.index, end?.index);
}

// A local, read-only adapter: retain the original JSON file for later lossless edits.
const args = process.argv.slice(2);
try {
  if (args.length !== 4 || args[0] !== '--source' || !['--tools', '--schema', '--issues', '--headings', '--section', '--comments', '--comment'].includes(args[2])) {
    throw new Error('Usage: node scripts/bounded-inspection.mjs --source <retained.json> <--tools query|--schema exact-name|--issues query|--headings exact-id|--section id:heading|--comments exact-id|--comment id:comment-id>');
  }
  const source = JSON.parse(await readFile(args[1], 'utf8'));
  if (!Array.isArray(source)) throw new Error('Retained source must be a JSON array.');
  const [mode, selection] = args.slice(2);
  if (mode === '--tools' || mode === '--issues') {
    const matches = source.filter(item => mode === '--tools'
      ? String(item.name).toLowerCase().includes(selection.toLowerCase())
      : `${item.id ?? item.number} ${item.title}`.toLowerCase().includes(selection.toLowerCase()));
    const names = matches.map(item => mode === '--tools' ? item.name : `${item.id ?? item.number}: ${item.title}`);
    inventory(names, 'No matches. Narrow or change the query.', 'narrow the query or inspect the exact name in retained source.');
  } else if (mode === '--schema') {
    const matches = source.filter(item => item.name === selection);
    if (matches.length !== 1) throw new Error(matches.length ? 'Exact tool selection is ambiguous; refine the inventory.' : 'Exact tool selection is missing; discover names first.');
    console.log(JSON.stringify(matches[0], null, 2));
  } else {
    const separator = selection.indexOf(':');
    const detail = mode === '--section' || mode === '--comment';
    if (detail && separator < 1) throw new Error('Select an issue and heading or comment as issue-id:selection.');
    const id = detail ? selection.slice(0, separator) : selection;
    const key = selection.slice(separator + 1);
    const matches = source.filter(item => String(item.id ?? item.number) === id);
    if (matches.length !== 1) throw new Error('Select one exact issue identifier from the title inventory.');
    const body = String(matches[0].body ?? matches[0].description ?? '').replaceAll('\r\n', '\n');
    if (mode === '--comments' || mode === '--comment') {
      const comments = matches[0].comments ?? [];
      if (mode === '--comments') {
        inventory(comments.map(item => item.id), 'No comments.', 'select an exact comment ID from retained source.');
      } else {
        const selected = comments.filter(item => item.id != null && String(item.id) === key);
        if (selected.length !== 1 || typeof selected[0].body !== 'string') {
          throw new Error('Comment is missing or ambiguous; inspect comment IDs and refine.');
        }
        excerpt(selected[0].body);
      }
    } else if (mode === '--headings') {
      inventory(scanMarkdown(body).headings.map(match => match.title), 'No headings; retained source remains available.',
        'select a smaller subsection by exact heading in retained source.');
    } else {
      excerpt(section(body, key));
    }
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
