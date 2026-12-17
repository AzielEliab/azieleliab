/** Node test hook: import "../CITATION.cff" as a default string export. */
import { readFile } from "node:fs/promises";

export async function resolve(specifier, context, nextResolve) {
  if (specifier.endsWith(".cff")) {
    const url = new URL(specifier, context.parentURL).href;
    return { url, shortCircuit: true };
  }
  return nextResolve(specifier, context);
}

export async function load(url, context, nextLoad) {
  if (url.endsWith(".cff")) {
    const text = await readFile(new URL(url), "utf8");
    return {
      format: "module",
      source: "export default " + JSON.stringify(text) + ";\n",
      shortCircuit: true,
    };
  }
  return nextLoad(url, context);
}
