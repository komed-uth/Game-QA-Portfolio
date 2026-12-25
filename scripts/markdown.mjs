export function scanMarkdown(body) {
  const headings = [];
  const prose = [];
  let fence;
  for (const line of body.matchAll(/^.+$/gm)) {
    const text = line[0];
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(text);
    if (fence) {
      if (marker && marker[1].startsWith(fence) && !marker[2].trim()) fence = undefined;
      continue;
    }
    if (marker && (marker[1][0] === '~' || !marker[2].includes('`'))) {
      fence = marker[1];
      continue;
    }
    prose.push(text);
    const heading = /^ {0,3}(#{1,6})(?:[ \t]+(.*))?$/.exec(text);
    if (heading) headings.push({ index: line.index, depth: heading[1].length, title: (heading[2] ?? '').trim() });
  }
  return { headings, prose: prose.join('\n') };
}
