import js from "@eslint/js";
import nextPlugin from "@next/eslint-plugin-next";
import hooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores:[".next/**", "node_modules/**", "outputs/**", "work/**"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files:["**/*.{ts,tsx}"],
    plugins:{ "@next/next":nextPlugin, "react-hooks":hooks },
    languageOptions:{ globals:{ ...globals.browser, ...globals.node } },
    rules:{ ...nextPlugin.configs.recommended.rules, ...hooks.configs.recommended.rules },
  },
);
