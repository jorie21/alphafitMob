const { execSync } = require("child_process");

console.log("🔎 Fetching latest build…");

try {
  const output = execSync(
    "eas build:list --limit=1 --platform android --json --non-interactive",
    { encoding: "utf-8" }
  );

  const builds = JSON.parse(output);
  const latest = builds[0];

  if (!latest) throw new Error("No builds found");

  const url = latest.artifacts?.buildUrl;
  console.log(`\n✅ APK Download URL:\n${url}\n`);
} catch (err) {
  console.error("❌ Error:", err.message);
}
