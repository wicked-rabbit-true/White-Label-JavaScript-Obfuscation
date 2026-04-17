import fs from "node:fs";
import path from "node:path";
import { build as esbuild } from "esbuild";
import JavaScriptObfuscator from "javascript-obfuscator";
import { minify } from "terser";

const root = path.resolve(process.cwd());
const srcEntry = path.join(root, "src", "loader.js");
const distDir = path.join(root, "dist");

const CUSTOMER_KEY = (process.env.CUSTOMER_KEY || "customer").trim();
const AGENT_ID = (process.env.AGENT_ID || "").trim();
const WIDGET_SRC = (process.env.WIDGET_SRC || "").trim();

if (!AGENT_ID) {
  console.error("Missing AGENT_ID. Example: cross-env AGENT_ID=agent_xxx npm run build");
  process.exit(1);
}
if (!WIDGET_SRC) {
  console.error(
    "Missing WIDGET_SRC. This should be YOUR hosted copy/proxy URL (not unpkg).\n" +
      "Example: cross-env WIDGET_SRC=https://cdn.yourdomain.com/widget/convai-widget-embed.js npm run build"
  );
  process.exit(1);
}

fs.mkdirSync(distDir, { recursive: true });

const outBase = `widget-${CUSTOMER_KEY}`;
const tmpBundled = path.join(distDir, `${outBase}.bundled.js`);
const outFile = path.join(distDir, `${outBase}.min.js`);

// 1) Bundle (keeps it a single file even if you expand logic later)
await esbuild({
  entryPoints: [srcEntry],
  bundle: true,
  format: "iife",
  platform: "browser",
  target: ["es2019"],
  write: true,
  outfile: tmpBundled,
  legalComments: "none",
  define: {
    "__CUSTOMER_KEY__": JSON.stringify(CUSTOMER_KEY),
    "__AGENT_ID__": JSON.stringify(AGENT_ID),
    "__WIDGET_SRC__": JSON.stringify(WIDGET_SRC)
  }
});

const bundledCode = fs.readFileSync(tmpBundled, "utf8");

// 2) Obfuscate (strongly, but keeping runtime safe)
const obfuscated = JavaScriptObfuscator.obfuscate(bundledCode, {
  compact: true,
  controlFlowFlattening: true,
  controlFlowFlatteningThreshold: 0.85,
  deadCodeInjection: true,
  deadCodeInjectionThreshold: 0.35,
  debugProtection: false,
  disableConsoleOutput: true,
  identifierNamesGenerator: "hexadecimal",
  renameGlobals: false,
  rotateStringArray: true,
  selfDefending: true,
  shuffleStringArray: true,
  splitStrings: true,
  splitStringsChunkLength: 6,
  stringArray: true,
  stringArrayEncoding: ["rc4"],
  stringArrayThreshold: 1,
  transformObjectKeys: true,
  unicodeEscapeSequence: false
});

// 3) Minify again (helps shrink the obfuscator output)
const terserResult = await minify(obfuscated.getObfuscatedCode(), {
  compress: {
    passes: 2,
    unsafe: false
  },
  mangle: true,
  format: {
    comments: false
  }
});

if (!terserResult.code) {
  console.error("Terser produced no output.");
  process.exit(1);
}

fs.writeFileSync(outFile, terserResult.code, "utf8");

// Optional: remove intermediate bundle
fs.unlinkSync(tmpBundled);

console.log(`Built: ${path.relative(root, outFile)}`);

