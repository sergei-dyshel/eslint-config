// @ts-check

import eslint from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import eslintImportPlugin from "eslint-plugin-import";
import eslintPluginImportAccess from "eslint-plugin-import-access/flat-config";
import jsdoc from "eslint-plugin-jsdoc";
import "eslint-plugin-only-warn";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

const off = "off";
const warn = "warn";

export default defineConfig([
  globalIgnores([
    "index.js",
    "out/",
    "dist/",
    ".ts-node/",
    "prettier.config.mjs",
    "eslint.config.mjs",
    "vscode.proposed.*.d.ts",
  ]),
  {
    extends: [
      eslint.configs.recommended,
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      // @ts-ignore
      jsdoc.configs["flat/recommended-typescript"],
      // @ts-ignore
      // eslintPluginExportScope.configs.flatConfigRecommended,
      eslintImportPlugin.flatConfigs.recommended,

      // prettier must be last one because it disables conflicting rules from other plugins
      eslintConfigPrettier,
    ],
    plugins: {
      "@typescript-eslint": tseslint.plugin,
      // @ts-ignore
      jsdoc,
      // TODO: remove ts-ignore after https://github.com/uhyo/eslint-plugin-import-access/issues/49
      // @ts-ignore
      "import-access": eslintPluginImportAccess,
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

      // methods whose signature a base class or an interface fixes cannot drop `this`
      "class-methods-use-this": [
        warn,
        {
          enforceForClassFields: false,
          ignoreClassesWithImplements: "all",
          ignoreOverrideMethods: true,
        },
      ],
      "no-inner-declarations": off,

      // ──────────────────────────────────────────────────────────
      // @typescript-eslint
      // ──────────────────────────────────────────────────────────

      // TODO: consider enforcing common style for Array<T> vs T[]
      "@typescript-eslint/array-type": [off],
      "@typescript-eslint/ban-ts-comment": [warn, { "ts-expect-error": false }],
      "@typescript-eslint/ban-types": off,
      // detect imports that can be converted to type imports
      "@typescript-eslint/consistent-type-imports": warn,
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
      // enforce "import type ...""
      "@typescript-eslint/no-import-type-side-effects": warn,
      "@typescript-eslint/no-meaningless-void-operator": warn,
      "@typescript-eslint/no-namespace": off,
      "@typescript-eslint/no-non-null-assertion": off,
      "@typescript-eslint/no-unnecessary-parameter-property-assignment": warn,
      "@typescript-eslint/no-unnecessary-qualifier": warn,
      "@typescript-eslint/prefer-literal-enum-member": [warn, { allowBitwiseExpressions: true }],
      "@typescript-eslint/prefer-readonly": warn,
      // this rule prohibits use of Function as type
      "@typescript-eslint/no-unsafe-function-type": off,
      "@typescript-eslint/no-unused-vars": [
        warn,
        { varsIgnorePattern: "^_.*", argsIgnorePattern: "^_.*" },
      ],
      // which types are allowed in template expressions
      "@typescript-eslint/restrict-template-expressions": [
        warn,
        {
          allowAny: true,
          allowNumber: true,
          allowArray: true,
          // replaces the default list, which allows `Error`, `URL` and `URLSearchParams`
          allow: [{ from: "package", name: "Uri", package: "vscode" }],
        },
      ],
      "@typescript-eslint/switch-exhaustiveness-check": [
        warn,
        /** Allow "defualt" case to make switch exhaustive */
        { considerDefaultExhaustiveForUnions: true },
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

      /**
       * TypeScript reports a missing export itself, while this rule reports type-only exports as
       * missing and checks a workspace package against its build output.
       *
       * TODO: extend `eslintImportPlugin.flatConfigs.typescript`, which turns this rule off and
       * lets the plugin resolve TypeScript files.
       */
      "import/named": off,
      "import/no-duplicates": off,
      "import/no-unresolved": off,

      // ──────────────────────────────────────────────────────────
      // import-access
      // ──────────────────────────────────────────────────────────

      "import-access/jsdoc": [warn],
    },
  },
]);
