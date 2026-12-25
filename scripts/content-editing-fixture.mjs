import { readText as readFile, replaceFile } from "./safe-text.mjs";
import { readFile as readLock } from "node:fs/promises";
import path from "node:path";
import ts from "typescript";
import { repositoryRoot } from "./content-validation.mjs";

export const contentPath = path.join(repositoryRoot, "src/data.ts");

// Change a definition through the same file the owner edits, preserving its
// type annotation and every unrelated definition. Queue saves in this process.
export async function createContentEditor(file = contentPath) {
  if (path.resolve(file) === contentPath) {
    const owner = JSON.parse(await readLock(path.join(repositoryRoot, '.writer'), 'utf8'));
    if (owner.pid !== process.pid) throw new Error('Fixture writer ownership required');
  }
  const original = await readFile(file, "utf8");
  let pending = Promise.resolve();
  return {
    write(name, value) {
      pending = pending.then(async () => {
        const source = await readFile(file, "utf8");
        const module = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
        const declarations = module.statements
          .filter(ts.isVariableStatement)
          .flatMap(statement => [...statement.declarationList.declarations])
          .filter(record => record.name.getText(module) === name);
        const [declaration] = declarations;
        if (declarations.length !== 1 || !declaration?.initializer) throw new Error(`Expected exactly one initialized content definition: ${name}`);
        const initializer = declaration.initializer;
        await replaceFile(file, source, source.slice(0, initializer.getStart(module)) +
          JSON.stringify(value, null, 2).replaceAll("\n", source.includes("\r\n") ? "\r\n" : "\n") + source.slice(initializer.end));
      });
      return pending;
    },
    async restore() {
      await pending.catch(() => {});
      await replaceFile(file, await readFile(file), original);
    },
  };
}

export async function writeContentFixture(directory, definitions) {
  const editor = await createContentEditor(path.join(directory, "data.ts"));
  for (const name of ["siteContent", "portfolioPage", "projects", "evidence", "skillsPage", "aboutMePage"])
    await editor.write(name, definitions[name]);
}
