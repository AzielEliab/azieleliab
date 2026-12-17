/** Load repo text modules (CITATION.cff) the same way Wrangler's Text rule does. */
import { register } from "node:module";

register("./text-module-hook.mjs", import.meta.url);
