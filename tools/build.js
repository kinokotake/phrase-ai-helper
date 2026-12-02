// Generates prompts.json from prompts.js. The extension fetches prompts.json from GitHub,
// so run this after every prompt edit, then commit and push.
//   node tools/build.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const source = fs.readFileSync(path.join(root, "prompts.js"), "utf8");
const exported = vm.runInNewContext(
  `${source}\n;({ MODELS, SYSTEM_PROMPT, EXPLAIN_RULE, RESULT_ONLY_RULE, TAG_PROMPTS, PROMPTS_MIN_VERSION })`
);
const { version } = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));

const out = {
  schema: 1,
  version,
  minVersion: exported.PROMPTS_MIN_VERSION,
  MODELS: exported.MODELS,
  SYSTEM_PROMPT: exported.SYSTEM_PROMPT,
  EXPLAIN_RULE: exported.EXPLAIN_RULE,
  RESULT_ONLY_RULE: exported.RESULT_ONLY_RULE,
  TAG_PROMPTS: exported.TAG_PROMPTS,
};
fs.writeFileSync(path.join(root, "prompts.json"), JSON.stringify(out, null, 2) + "\n");
const tags = Object.keys(out.TAG_PROMPTS);
console.log(`prompts.json: v${version}, ${tags.length} tags (${tags.join(" / ")}), ${out.MODELS.length} models`);
