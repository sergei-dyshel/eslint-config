// @ts-check

import eslint from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import eslintPluginImportAccess from "eslint-plugin-import-access/flat-config";
import { importX } from "eslint-plugin-import-x";
import jsdoc from "eslint-plugin-jsdoc";
import "eslint-plugin-only-warn";
import eslintPluginUnicorn from "eslint-plugin-unicorn";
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
      importX.flatConfigs.recommended,
      importX.flatConfigs.typescript,
      eslintPluginUnicorn.configs.recommended,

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
      // a switch counts once, whatever its number of cases
      complexity: [warn, { max: 20, variant: "modified" }],
      "max-lines-per-function": [warn, { max: 100, skipBlankLines: true, skipComments: true }],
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
      "@typescript-eslint/require-array-sort-compare": warn,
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
      "jsdoc/require-jsdoc": [
        warn,
        {
          minLineCount: 30,
          // the fixer inserts an empty JSDoc block, which passes the rule but documents nothing
          enableFixer: false,
          // the JSDoc of the class describes what its constructor creates
          checkConstructors: false,
          // `contexts` only adds checks, so the function declarations it narrows are off here
          require: { FunctionDeclaration: false },
          contexts: [
            // entry points of commands and extensions, whose name says what they are
            "FunctionDeclaration:not([id.name=/^(main|mainImpl|runCommand|activate)$/])",
            /**
             * An override is documented by the method it overrides, and a decorated method is a
             * command handler, whose decorator gives the command its title.
             */
            "MethodDefinition:not([override=true]):not([decorators.length>0]) > FunctionExpression",
          ],
        },
      ],
      "jsdoc/require-param": off,
      "jsdoc/require-param-description": off,
      "jsdoc/require-returns": off,
      "jsdoc/require-yields": off,
      "jsdoc/tag-lines": [warn, "never", { startLines: 1 }],

      // ──────────────────────────────────────────────────────────
      // import-x
      // ──────────────────────────────────────────────────────────

      // we are re-exporting a lot in qcfg-js-node
      "import-x/export": off,

      "import-x/no-duplicates": off,
      "import-x/no-unresolved": off,

      // ──────────────────────────────────────────────────────────
      // import-access
      // ──────────────────────────────────────────────────────────

      "import-access/jsdoc": [warn],

      // ──────────────────────────────────────────────────────────
      // unicorn
      // ──────────────────────────────────────────────────────────

      "unicorn/catch-error-name": [
        warn,
        {
          name: "err",
        },
      ],
      "unicorn/consistent-boolean-name": off,
      "unicorn/consistent-class-member-order": off,
      // `&&` joins boolean conditions only and never produces a value, so spread with a ternary
      "unicorn/consistent-conditional-object-spread": [warn, "ternary"],
      // locality and a narrow scope matter more than the cost of creating the function
      "unicorn/consistent-function-scoping": off,
      "unicorn/filename-case": [warn, { case: "kebabCase" }],
      "unicorn/import-style": [
        warn,
        {
          styles: {
            // the rule strips the `node:` prefix before looking up a module
            path: { named: true, namespace: true },
          },
        },
      ],
      "unicorn/max-nested-calls": off,
      // too aggressive
      "unicorn/name-replacements": off,
      "unicorn/no-array-callback-reference": off,
      // will refactor this one day
      "unicorn/no-array-reduce": off,
      "unicorn/no-asterisk-prefix-in-documentation-comments": off,
      "unicorn/no-await-expression-member": off,
      // too strict: most such breaks read fine, and avoiding them takes complex refactoring
      "unicorn/no-break-in-nested-loop": off,
      "unicorn/no-immediate-mutation": off,
      // reports false positives, such as the escapes in tests
      "unicorn/no-magic-escape-sequences": off,
      "unicorn/no-non-function-verb-prefix": off,
      // we do use `null` with meaning different from `undefined`
      "unicorn/no-null": off,
      "unicorn/no-top-level-assignment-in-function": off,
      // flags `workspace.workspaceFolders ?? []` in loop headers
      "unicorn/no-unreadable-for-of-expression": off,
      // triggers on `return undefined;`
      "unicorn/no-useless-undefined": off,
      // do not enforce having group separators
      // (grepping for number will not work as expected)
      "unicorn/numeric-separators-style": [warn, { onlyIfContainsSeparator: true }],
      // too strict, and reports mostly false positives
      "unicorn/prefer-await": off,
      // a proxy module imports the symbols of a package and re-exports them in a separate
      // statement, so that it can also use them
      "unicorn/prefer-export-from": off,
      // rule doesn't take vscode EventEmitter into account
      "unicorn/prefer-event-target": off,
      // detection of an options parameter is unreliable
      "unicorn/prefer-options-parameter": off,
      // sometimes using \\ is shorter
      "unicorn/prefer-string-raw": off,
      // TODO: consider re-enabling, it reports many more cases since unicorn 81
      "unicorn/prefer-ternary": off,
      // the typed @typescript-eslint/require-array-sort-compare is more accurate
      "unicorn/require-array-sort-compare": off,
      "unicorn/single-line-block-comment-style": off,
      "unicorn/switch-case-braces": off,
    },
  },
  {
    files: ["**/*.test.ts"],
    rules: {
      // a suite callback holds all of its tests, so it grows with every test added
      "max-lines-per-function": off,
      // a suite or a test is described by its name
      "jsdoc/require-jsdoc": off,
    },
  },
]);
