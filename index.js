// @ts-check

import eslint from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import eslintPluginImportAccess from "eslint-plugin-import-access/flat-config";
import jsdoc from "eslint-plugin-jsdoc";
import eslintPluginNoRelativeImportPaths from "eslint-plugin-no-relative-import-paths";
import "eslint-plugin-only-warn";
import tseslint from "typescript-eslint";

const off = "off";
const never = "never";
const warn = "warn";
const always = "always";

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  jsdoc.configs["flat/recommended-typescript"],
  // @ts-ignore
  // eslintPluginExportScope.configs.flatConfigRecommended,
  eslintConfigPrettier,
  {
    ignores: ["out/", "dist/", ".ts-node/", "eslint.config.mjs"],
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

      "arrow-body-style": [warn, "as-needed"],
      "no-empty": [warn, { allowEmptyCatch: true }],
      "no-inner-declarations": off,
      "no-mixed-spaces-and-tabs": [warn, "smart-tabs"],

      // ──────────────────────────────────────────────────────────
      // @typescript-eslint
      // ──────────────────────────────────────────────────────────

      // TODO: consider enforcing common style for Array<T> vs T[]
      "@typescript-eslint/array-type": [off],
      "@typescript-eslint/ban-ts-comment": [warn, { "ts-expect-error": false }],
      "@typescript-eslint/ban-types": off,
      "@typescript-eslint/consistent-type-imports": [warn, { fixStyle: "inline-type-imports" }],
      // Require .toString() to only be called on objects which provide useful information when stringified.
      "@typescript-eslint/no-base-to-string": warn,
      // allow arrow functions returning void expression
      "@typescript-eslint/no-confusing-void-expression": [warn, { ignoreArrowShorthand: true }],
      "@typescript-eslint/no-empty-function": [
        warn,
        { allow: ["private-constructors", "protected-constructors", "overrideMethods"] },
      ],
      "@typescript-eslint/no-explicit-any": off,
      "@typescript-eslint/no-extraneous-class": [
        warn,
        {
          // "@Commands." decorator is used on class with static commands
          allowWithDecorator: true,
        },
      ],
      "@typescript-eslint/no-import-type-side-effects": warn,
      "@typescript-eslint/no-namespace": off,
      "@typescript-eslint/no-non-null-assertion": off,
      "@typescript-eslint/no-unused-vars": [
        warn,
        { varsIgnorePattern: "^_.*", argsIgnorePattern: "^_.*" },
      ],
      // which types are allowed in template expressions
      "@typescript-eslint/restrict-template-expressions": [
        warn,
        { allowAny: true, allowNumber: true, allowArray: true },
      ],
      "@typescript-eslint/switch-exhaustiveness-check": warn,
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
