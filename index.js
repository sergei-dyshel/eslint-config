// @ts-check

import eslint from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import eslintImportPlugin from "eslint-plugin-import";
import eslintPluginImportAccess from "eslint-plugin-import-access/flat-config";
import jsdoc from "eslint-plugin-jsdoc";
import eslintPluginNoRelativeImportPaths from "eslint-plugin-no-relative-import-paths";
import "eslint-plugin-only-warn";
import tseslint from "typescript-eslint";

const off = "off";
const warn = "warn";

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  jsdoc.configs["flat/recommended-typescript"],
  // @ts-ignore
  // eslintPluginExportScope.configs.flatConfigRecommended,
  eslintImportPlugin.flatConfigs.recommended,

  // prettier must be last one because it disables conflicting rules from other plugins
  eslintConfigPrettier,
  {
    ignores: ["out/", "dist/", ".ts-node/", "eslint.config.mjs", "vscode.proposed.*.d.ts"],
  },
  {
    plugins: {
      "@typescript-eslint": tseslint.plugin,
      jsdoc: jsdoc,
      // TODO: remove ts-ignore after https://github.com/uhyo/eslint-plugin-import-access/issues/49
      // @ts-ignore
      "import-access": eslintPluginImportAccess,
      "no-relative-import-paths": eslintPluginNoRelativeImportPaths,
    },
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        project: true,
      },
    },
    linterOptions: {
      reportUnusedDisableDirectives: warn,
    },
    rules: {
      // ──────────────────────────────────────────────────────────
      // ESLint core rules
      // ──────────────────────────────────────────────────────────

      "no-inner-declarations": off,

      // ──────────────────────────────────────────────────────────
      // @typescript-eslint
      // ──────────────────────────────────────────────────────────

      // TODO: consider enforcing common style for Array<T> vs T[]
      "@typescript-eslint/array-type": [off],
      "@typescript-eslint/ban-ts-comment": [warn, { "ts-expect-error": false }],
      "@typescript-eslint/ban-types": off,
      // allow arrow functions returning void expression
      "@typescript-eslint/no-confusing-void-expression": [warn, { ignoreArrowShorthand: true }],
      "@typescript-eslint/no-empty-function": [
        warn,
        {
          allow: [
            "arrowFunctions",
            "private-constructors",
            "protected-constructors",
            "overrideMethods",
          ],
        },
      ],
      "@typescript-eslint/no-explicit-any": off,
      "@typescript-eslint/no-extraneous-class": [
        warn,
        {
          allowEmpty: true,
          // "@Commands." decorator is used on class with static commands
          allowWithDecorator: true,
        },
      ],
      "@typescript-eslint/no-namespace": off,
      "@typescript-eslint/no-non-null-assertion": off,
      "@typescript-eslint/prefer-literal-enum-member": [warn, { allowBitwiseExpressions: true }],
      "@typescript-eslint/no-unused-vars": [
        warn,
        { varsIgnorePattern: "^_.*", argsIgnorePattern: "^_.*" },
      ],
      // which types are allowed in template expressions
      "@typescript-eslint/restrict-template-expressions": [
        warn,
        { allowAny: true, allowNumber: true, allowArray: true },
      ],
      // do not complaint about unbound static methods
      "@typescript-eslint/unbound-method": [warn, { ignoreStatic: true }],

      // ──────────────────────────────────────────────────────────
      // jsdoc
      // ──────────────────────────────────────────────────────────

      "jsdoc/check-param-names": [warn, { disableMissingParamChecks: true }],
      "jsdoc/check-tag-names": [warn, { definedTags: ["scopeDefault"] }],
      "jsdoc/no-undefined-types": warn,
      "jsdoc/require-jsdoc": off,
      "jsdoc/require-param": off,
      "jsdoc/require-param-description": off,
      "jsdoc/require-returns": off,
      "jsdoc/require-yields": off,
      "jsdoc/tag-lines": [warn, "never", { startLines: 1 }],

      // ──────────────────────────────────────────────────────────
      // import
      // ──────────────────────────────────────────────────────────

      // we are re-exporting a lot in qcfg-js-node
      "import/export": off,
      "import/no-duplicates": off,
      "import/no-unresolved": off,

      // ──────────────────────────────────────────────────────────
      // export-scope
      // ──────────────────────────────────────────────────────────

      // TODO: triggers false positives https://github.com/A-Shleifman/eslint-plugin-export-scope/issues/9
      "export-scope/no-imports-outside-export-scope": [off],

      // ──────────────────────────────────────────────────────────
      // import-access
      // ──────────────────────────────────────────────────────────

      "import-access/jsdoc": [warn],

      // ──────────────────────────────────────────────────────────
      // no-relative-import-paths
      // ──────────────────────────────────────────────────────────

      // TODO: turning this on causes esbuild failuer and tsc --build failures
      "no-relative-import-paths/no-relative-import-paths": [
        off,
        { allowSameFolder: true, rootDir: ".", prefix: "" },
      ],
    },
  },
);
