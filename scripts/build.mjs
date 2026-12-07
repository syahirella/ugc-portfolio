// Build script used by Vercel (and `npm run build`).
// - With Tina Cloud keys set: builds the real /admin editor connected to Tina Cloud.
// - Without keys: still builds the website from the local content files,
//   so a missing key never takes your site offline.
import { execSync } from "node:child_process";

const hasCloud = process.env.NEXT_PUBLIC_TINA_CLIENT_ID && process.env.TINA_TOKEN;
const run = (cmd) => execSync(cmd, { stdio: "inherit" });

if (hasCloud) {
  run("npx tinacms build");
  run("npx next build");
} else {
  console.warn(
    "\n⚠  Tina Cloud keys not found (NEXT_PUBLIC_TINA_CLIENT_ID / TINA_TOKEN).\n" +
      "   Building the website from local content. The /admin editor will not work online\n" +
      "   until you add the keys — see SETUP.md, step 4.\n"
  );
  run('npx tinacms build --local --skip-cloud-checks --skip-search-index -c "NODE_ENV=production next build"');
}
