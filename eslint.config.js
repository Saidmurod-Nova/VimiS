import tsParser from "@typescript-eslint/parser";
import globals from "globals";
import pluginJs from "@eslint/js";
import pluginReact from "eslint-plugin-react";
import pluginReactHooks from "eslint-plugin-react-hooks";
import pluginUnusedImports from "eslint-plugin-unused-imports";

export default [
  { ignores: [".next/**", "dist/**", "node_modules/**"] },
  {
    files: [
      "src/components/**/*.{ts,tsx}",
      "src/screens/**/*.{ts,tsx}",
      "src/features/**/*.{ts,tsx}",
      "src/Layout.tsx",
    ],
    ignores: ["src/lib/**/*", "src/components/ui/**/*"],
    ...pluginJs.configs.recommended,
    ...pluginReact.configs.flat.recommended,
    languageOptions: {
      parser: tsParser,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: "module",
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    settings: {
      react: {
        version: "detect",
      },
    },
    plugins: {
      react: pluginReact,
      "react-hooks": pluginReactHooks,
      "unused-imports": pluginUnusedImports,
    },
    rules: {
      "no-undef": "off",
      "no-unused-vars": "off",
      "react/jsx-uses-vars": "error",
      "react/jsx-uses-react": "error",
      "unused-imports/no-unused-imports": "error",
      "unused-imports/no-unused-vars": [
        "warn",
        {
          vars: "all",
          varsIgnorePattern: "^_",
          args: "after-used",
          argsIgnorePattern: "^_",
        },
      ],
      "react/prop-types": "off",
      "react/react-in-jsx-scope": "off",
      "react/no-unknown-property": [
        "error",
        { ignore: ["cmdk-input-wrapper", "toast-close"] },
      ],
      "react-hooks/rules-of-hooks": "error",
    },
  },
  {
    files: ["src/screens/**/*.tsx", "src/components/{vimi,courier}/**/*.tsx"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [{ group: ["@/lib/supabase/*", "@/lib/store/*", "@/lib/api/*", "react-redux"],
          message: "Connect the feature model to Redux and pass its result to the view." }],
      }],
      "no-restricted-syntax": ["error",
        { selector: "CallExpression[callee.name=/^use(State|Effect|Reducer|Draft|ScreenFields|Dispatch|Selector)$/]",
          message: "Move state and effects to the feature model." },
        { selector: "JSXAttribute[name.name=/^on[A-Z]/] > JSXExpressionContainer > ArrowFunctionExpression",
          message: "Pass a named handler from the feature model." },
      ],
    },
  },
  {
    files: ["src/lib/store/**/*.ts", "src/features/**/*.{ts,tsx}"],
    languageOptions: { parser: tsParser },
    plugins: { "react-hooks": pluginReactHooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "no-restricted-syntax": ["error", {
        selector: "CallExpression[callee.name='useState'], CallExpression[callee.property.name='useState']",
        message: "Keep serializable feature state in Redux.",
      }],
    },
  },
];
