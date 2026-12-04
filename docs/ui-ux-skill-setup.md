# UI/UX Pro Max — Awaed

Upstream: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill

Install from the project worktree after reviewing the npm package, its version and upstream source. Do not run as administrator or expose production credentials. Use the documented project-scoped initialization:

```powershell
npm install -g ui-ux-pro-max-cli
uipro init --ai codex
```

Inspect generated files and git diff before committing; restart Codex and verify the skill is discovered. Installation has not yet been executed.

## Awaed design constraints
- Preserve approved logo, palette, Arabic RTL and English LTR, map geometry, inventory and prices.
- Audit public pages at 320, 390, 768, 1024, 1366, 1920, 2560, 3440 and 3840 CSS pixels.
- Review typography, header, footer, navigation, image cropping, focus, contrast and reduced motion.
- Run npm run typecheck and npm run test:e2e; inspect responsive screenshots.
- Keep Cloudflare hosting; preview only until explicit production approval.
- Do not treat third-party skill suggestions as authorization to change data, secrets, or deployment.
