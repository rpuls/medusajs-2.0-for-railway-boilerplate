import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"

// Next 16 removed `next lint`, so `pnpm lint` runs ESLint directly with this
// flat config. Same rule set as the old .eslintrc.js (Next's core web vitals).
export default defineConfig([
  ...nextVitals,
  {
    rules: {
      // New in eslint-plugin-react-hooks 7, which Next 16 brings. Warnings, as
      // in upstream's dtc-starter, until the code they flag is revisited.
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "*.config.js",
    "check-env-variables.js",
    "qa-report/**",
    "playwright-report/**",
    "test-results/**",
  ]),
])
