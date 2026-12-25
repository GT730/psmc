module.exports = {
  root: true,
  env: {
    node: true,
    browser: true,
    es6: true,
  },
  extends: ["plugin:vue/essential", "eslint:recommended"],
  parserOptions: {
    parser: "babel-eslint",
    ecmaVersion: 2018,
    sourceType: "module",
  },
  rules: {
    // 生产构建不因 console/debugger 中断
    "no-console": "off",
    "no-debugger": "off",
    // 原项目大量使用 v-for + v-if 嵌套，禁止升级为 error
    "vue/no-use-v-if-with-v-for": "off",
    "vue/no-unused-components": "off",
    "vue/no-parsing-error": "off",
    "no-unused-vars": "warn",
    "no-empty": "off",
    "no-constant-condition": "off",
    "no-useless-escape": "off",
  },
};