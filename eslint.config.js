import eslint from "@eslint/js";
import importPlugin from "eslint-plugin-import";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";
import tseslint from "typescript-eslint";

const architectureZones = [
  {
    target: "./src/shared",
    from: ["./src/entities", "./src/features", "./src/widgets", "./src/pages", "./src/app"],
  },
  {
    target: "./src/entities",
    from: ["./src/features", "./src/widgets", "./src/pages", "./src/app"],
  },
  { target: "./src/features", from: ["./src/widgets", "./src/pages", "./src/app"] },
  { target: "./src/widgets", from: ["./src/pages", "./src/app"] },
  { target: "./src/pages", from: "./src/app" },
];

const publicApiPatterns = [
  {
    group: ["@/pages/*/*", "@/widgets/*/*", "@/features/*/*", "@/entities/*/*"],
    message: "Import slices through their public index.ts API.",
  },
];

export default tseslint.config(
  {
    ignores: [
      "dist",
      "storybook-static",
      "coverage",
      "playwright-report",
      "test-results",
      "public/mockServiceWorker.js",
      "eslint.config.js",
      "commitlint.config.js",
    ],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2023,
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    plugins: { import: importPlugin, "react-hooks": reactHooks, "react-refresh": reactRefresh },
    settings: {
      "import/resolver": { typescript: { project: "./tsconfig.app.json" } },
    },
    rules: {
      ...reactHooks.configs.flat.recommended.rules,
      ...reactRefresh.configs.vite.rules,
      "react-refresh/only-export-components": "off",
      "import/no-cycle": "error",
      "import/no-restricted-paths": ["error", { zones: architectureZones }],
      "no-restricted-imports": ["error", { patterns: publicApiPatterns }],
      "@typescript-eslint/consistent-type-imports": ["error", { prefer: "type-imports" }],
      "@typescript-eslint/no-floating-promises": ["error", { ignoreVoid: true }],
      "@typescript-eslint/no-misused-promises": [
        "error",
        { checksVoidReturn: { attributes: false } },
      ],
    },
  },
  ...["pages", "widgets", "features", "entities"].map((layer) => ({
    files: [`src/${layer}/**/*.{ts,tsx}`],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            ...publicApiPatterns,
            {
              group: [`@/${layer}/*`],
              message: `Slices in ${layer} cannot import other ${layer} slices.`,
            },
          ],
        },
      ],
    },
  })),
  {
    files: ["**/*.{test,spec}.{ts,tsx}", "src/test/**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-argument": "off",
    },
  },
);
