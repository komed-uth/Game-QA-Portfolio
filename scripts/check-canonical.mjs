import { parseArgs } from 'node:util';
import { expected } from './approved-content.mjs';
import { loadContentDefinitions, validateContent } from './content-validation.mjs';

function compare(field, wanted, actual) {
  if (Array.isArray(wanted) && Array.isArray(actual)) {
    compare(field + '.length', wanted.length, actual.length);
    wanted.forEach((entry, index) => compare(field + '[' + (entry.id ?? index) + ']', entry, actual[index]));
  } else if (wanted && typeof wanted === 'object' && actual && typeof actual === 'object') {
    for (const [key, value] of Object.entries(wanted)) compare(field + '.' + key, value, actual[key]);
  } else if (wanted !== actual) {
    const show = value => String(JSON.stringify(value)).slice(0, 550);
    throw new Error(field + ': expected ' + show(wanted) + ', actual ' + show(actual));
  }
}

try {
  const { values } = parseArgs({ options: { definitions: { type: 'string' } } });
  const definitions = await loadContentDefinitions({ directory: values.definitions });
  compare('content', expected, definitions);
  const errors = await validateContent(definitions);
  if (errors.length) throw new Error(errors.join('\n'));
  console.log('PASS: canonical content');
} catch (error) {
  console.error('FAIL: canonical content: ' + error.message);
  process.exitCode = 1;
}
