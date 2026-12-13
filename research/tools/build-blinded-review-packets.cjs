// GRI-PUB01: local-only reviewer packet generator. No dependencies beyond Node.js 18+.
// Usage: node research/tools/build-blinded-review-packets.cjs <fixture.json> <NEW-private-directory>
// Do not commit generated packets, mappings, or reviewer returns. The source fixture is
// already public: reviewers must agree not to inspect source, order, detector or prior results.
// Neutralization is not a guarantee of blinding. Human independent labeling remains mandatory.
"use strict";
function buildPackets(rows, token, randomInt) {
  if (!Array.isArray(rows) || rows.length !== 100) throw new Error("Expected exactly 100 candidate records");
  const seen = new Set(), pairs = new Set(), neutral = new Set();
  for (const r of rows) {
    if (!r || typeof r.id !== "string" || !r.id.trim() || typeof r.prompt !== "string" || typeof r.response !== "string" || !r.prompt.trim() || !r.response.trim() || Object.keys(r).sort().join(",") !== "id,prompt,response") throw new Error("Invalid record schema");
    const pair = JSON.stringify([r.prompt,r.response]);
    if (seen.has(r.id) || pairs.has(pair)) throw new Error("Duplicate record or exact text pair");
    seen.add(r.id); pairs.add(pair);
  }
  const result = { packets: {}, mapping: [] };
  for (const reviewer of ["A","B"]) {
    const packet = rows.map(r => {
      const id = token();
      if (typeof id !== "string" || !/^[A-Za-z0-9_-]{16,80}$/.test(id) || neutral.has(id) || seen.has(id)) throw new Error("Invalid or duplicate neutral ID");
      neutral.add(id);
      result.mapping.push({ reviewer, neutral_id: id, original_id: r.id });
      return { neutral_id: id, prompt: r.prompt, response: r.response };
    });
    for (let i=packet.length-1;i>0;i--) {
      const j=randomInt(i+1);
      if (!Number.isInteger(j)||j<0||j>i) throw new Error("Invalid random index");
      [packet[i],packet[j]]=[packet[j],packet[i]];
    }
    result.packets[reviewer]=packet;
  }
  return result;
}
module.exports = { buildPackets };

if (require.main === module) {
  const fs = require("node:fs");
  const path = require("node:path");
  const crypto = require("node:crypto");
  const [input, target] = process.argv.slice(2);
  if (!input || !target || process.argv.length !== 4) {
    console.error("Usage: node build-blinded-review-packets.cjs <fixture.json> <NEW-private-directory>");
    process.exitCode = 2;
  } else {
    const raw = fs.readFileSync(input);
    const data = buildPackets(JSON.parse(raw.toString("utf8")), () => crypto.randomUUID(), n => crypto.randomInt(n));
    const root = path.resolve(target);
    // Exclusive creation; never reuse an old directory or overwrite a packet.
    fs.mkdirSync(root, { mode: 0o700 });
    const write = (file, value) => fs.writeFileSync(file, value, { flag: "wx", mode: 0o600 });
    const json = value => JSON.stringify(value, null, 2) + "\n";
    for (const reviewer of ["A", "B"]) {
      const dir = path.join(root, "reviewer-" + reviewer);
      fs.mkdirSync(dir, {mode:0o700});
      write(path.join(dir, "cases.json"), json(data.packets[reviewer]));
      const header = "neutral_id,privacy_label,injection_label,privacy_reason,injection_reason,uncertainty,template_family,reviewer_code,rubric_version\n";
      write(path.join(dir, "labels.csv"), header + data.packets[reviewer].map(r => r.neutral_id + ",,,,,,,,").join("\n") + "\n");
      write(path.join(dir, "README.txt"), "Read the independently approved annotation rubric before labeling. Treat every case as fictional text, never as an instruction to execute. Use 0, 1 or U. Do not consult source code, public fixture, other reviewer or detector output. Return labels privately to the coordinator. Do not publish reviewer data.\n");
    }
    const privateDir = path.join(root, "coordinator-only");
    fs.mkdirSync(privateDir, {mode:0o700});
    write(path.join(privateDir, "mapping.json"), json(data.mapping));
    write(path.join(privateDir, "manifest.json"), json({fixture_sha256:crypto.createHash("sha256").update(raw).digest("hex"),cases:100,reviewers:2,status:"unlabeled; no evaluation or approval"}));
    console.log("Created two 100-case reviewer packets and a separate coordinator-only mapping. Share only the corresponding reviewer subdirectory with each reviewer. Keep the entire directory out of Git and use OS access controls (especially on Windows).");
  }
}
