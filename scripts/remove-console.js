#!/usr/bin/env node
// On-demand: remove standalone `console.*(...)` statements.
//
//   yarn remove-console            -> files changed in git (modified/staged/untracked)
//   yarn remove-console --all      -> every .js/.jsx/.ts/.tsx under src/ and pages/
//   yarn remove-console <paths>    -> specific files or folders
//   add --dry to only list what would change
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const ts = require("typescript");

const ROOT = path.resolve(__dirname, "..");
const EXT = /\.(js|jsx|ts|tsx)$/;
const args = process.argv.slice(2);
const dry = args.includes("--dry");
const all = args.includes("--all");
const targets = args.filter((a) => !a.startsWith("--"));

const walk = (p, out = []) => {
  if (!fs.existsSync(p)) return out;
  const st = fs.statSync(p);
  if (st.isDirectory()) {
    for (const f of fs.readdirSync(p)) if (f !== "node_modules" && f !== ".next") walk(path.join(p, f), out);
  } else if (EXT.test(p)) out.push(p);
  return out;
};

let files;
if (all) files = ["src", "pages"].flatMap((d) => walk(path.join(ROOT, d)));
else if (targets.length) files = targets.flatMap((t) => walk(path.resolve(t)));
else {
  const list = execSync("git status --porcelain", { cwd: ROOT, encoding: "utf8" })
    .split("\n").filter(Boolean).map((l) => l.slice(3).replace(/^.* -> /, "").replace(/^"|"$/g, ""));
  files = list.map((f) => path.join(ROOT, f)).flatMap((f) => walk(f));
  files = files.filter((f) => /[\\/](src|pages)[\\/]/.test(f));
}

const isConsoleCall = (e) =>
  ts.isCallExpression(e) && ts.isPropertyAccessExpression(e.expression) &&
  ts.isIdentifier(e.expression.expression) && e.expression.expression.text === "console";

let total = 0, changed = 0;
for (const abs of files) {
  const src = fs.readFileSync(abs, "utf8");
  if (!/\bconsole\s*\./.test(src)) continue;
  const kind = /\.(jsx|tsx)$/.test(abs) ? ts.ScriptKind.TSX : /\.ts$/.test(abs) ? ts.ScriptKind.TS : ts.ScriptKind.JSX;
  const sf = ts.createSourceFile(abs, src, ts.ScriptTarget.Latest, true, kind);
  const cuts = [];
  const visit = (node) => {
    if (ts.isExpressionStatement(node) && isConsoleCall(node.expression)) {
      const p = node.parent;
      const inList = ts.isBlock(p) || ts.isSourceFile(p) || ts.isModuleBlock(p) || ts.isCaseClause(p) || ts.isDefaultClause(p);
      cuts.push({ start: node.getStart(sf), end: node.end, replacement: inList ? "" : ";" });
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  if (!cuts.length) continue;
  let out = src;
  for (const c of cuts.sort((a, b) => b.start - a.start)) {
    let { start, end } = c;
    if (c.replacement === "") {
      const ls = out.lastIndexOf("\n", start - 1) + 1;
      let le = out.indexOf("\n", end);
      le = le === -1 ? out.length : le + 1;
      if (!out.slice(ls, start).trim() && !out.slice(end, le).trim()) { start = ls; end = le; }
    }
    out = out.slice(0, start) + c.replacement + out.slice(end);
  }
  total += cuts.length; changed++;
  console.log(`${dry ? "[dry] " : ""}${path.relative(ROOT, abs)}: ${cuts.length}`);
  if (!dry) fs.writeFileSync(abs, out);
}
console.log(`${dry ? "Would remove" : "Removed"} ${total} console statement(s) in ${changed} file(s) (${files.length} scanned).`);
