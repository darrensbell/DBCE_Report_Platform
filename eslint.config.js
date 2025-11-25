
import globals from "globals";
import tseslint from "typescript-eslint";
import pluginReactConfig from "eslint-plugin-react/configs/recommended.js";
import prettierConfig from "eslint-config-prettier";

export default [
  { languageOptions: { globals: globals.browser } },
  ...tseslint.configs.recommended,
  pluginReactConfig,
  prettierConfig,
  {
    settings: {
      react: {
        version: "detect",
      },
    },
    rules: {
        "react/react-in-jsx-scope": "off",
        "react/prop-types": "off"
    }
  },
];
