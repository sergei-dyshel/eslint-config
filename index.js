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
      "@typescript-eslint/consistent-type-imports": [warn, { fixStyle: "inline-type-imports" }],
      "@typescript-eslint/no-import-type-side-effects": warn,
      "@typescript-eslint/no-unused-vars": [
        warn,
        { varsIgnorePattern: "^_.*", argsIgnorePattern: "^_.*" },
      ],
      "@typescript-eslint/no-non-null-assertion": off,

      // TODO: consider enforcing common style for Array<T> vs T[]
      "@typescript-eslint/array-type": [off],

      // which types are allowed in template expressions
      "@typescript-eslint/restrict-template-expressions": [
        warn,
        { allowAny: true, allowNumber: true, allowArray: true },
      ],

      // do not complaint about unbound static methods
      "@typescript-eslint/unbound-method": [warn, { ignoreStatic: true }],

      // allow arrow functions returning void expression
      "@typescript-eslint/no-confusing-void-expression": [warn, { ignoreArrowShorthand: true }],

      // Require .toString() to only be called on objects which provide useful information when stringified.
      "@typescript-eslint/no-base-to-string": warn,

      "no-mixed-spaces-and-tabs": [warn, "smart-tabs"],
      "@typescript-eslint/no-empty-function": [
        warn,
        { allow: ["private-constructors", "protected-constructors", "overrideMethods"] },
      ],
      "no-empty": [warn, { allowEmptyCatch: true }],
      "@typescript-eslint/no-explicit-any": off,
      "@typescript-eslint/ban-types": off,
      "@typescript-eslint/no-namespace": off,
      "@typescript-eslint/switch-exhaustiveness-check": warn,

      "no-inner-declarations": off,
      "arrow-body-style": [warn, "as-needed"],

      "@typescript-eslint/ban-ts-comment": [warn, { "ts-expect-error": false }],

      "jsdoc/no-undefined-types": warn,
      "jsdoc/require-returns": off,
      "jsdoc/require-param-description": off,
      "jsdoc/require-param": off,
      "jsdoc/require-jsdoc": off,
      "jsdoc/require-yields": off,
      "jsdoc/check-tag-names": [warn, { definedTags: ["scopeDefault"] }],
      "jsdoc/check-param-names": [warn, { disableMissingParamChecks: true }],
      "jsdoc/tag-lines": [warn, "never", { startLines: 1 }],

      // TODO: triggers false positives https://github.com/A-Shleifman/eslint-plugin-export-scope/issues/9
      "export-scope/no-imports-outside-export-scope": [off],
      "import-access/jsdoc": [warn],

      // TODO: turning this on causes esbuild failuer and tsc --build failures
      "no-relative-import-paths/no-relative-import-paths": [
        off,
        { allowSameFolder: true, rootDir: ".", prefix: "" },
      ],

      "@typescript-eslint/no-extraneous-class": [
        warn,
        {
          // "@Commands." decorator is used on class with static commands
          allowWithDecorator: true,
        },
      ],
    },
  },
);
