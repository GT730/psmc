const path = require("path");

// 强制 vue-markdown-loader 使用 @vue/cli-service 内置�?vue-loader@15 (Vue2 �?
// 顶层 node_modules/vue-loader �?npm 提升成了 17.x (Vue3 �?，会导致编译错误
const vueLoaderPath = path.resolve(
  __dirname,
  "node_modules/@vue/cli-service/node_modules/vue-loader"
);

module.exports = {
  lintOnSave: false,
  publicPath: "/",
  outputDir: "dist",
  assetsDir: "",
  filenameHashing: true,
  productionSourceMap: true,
  transpileDependencies: ["vuetify"],
  configureWebpack: {
    resolveLoader: {
      alias: {
        "vue-loader": vueLoaderPath,
      },
    },
    module: {
      rules: [
        {
          test: /\.md$/,
          use: [
            { loader: vueLoaderPath },
            { loader: "vue-markdown-loader/lib/markdown-compiler" },
          ],
        },
      ],
    },
    optimization: {
      splitChunks: {
        cacheGroups: {
          vuetify: {
            name: "vuetify",
            test: /[\\/]node_modules[\\/]vuetify[\\/]/,
            chunks: "all",
            priority: 20,
          },
          changelog: {
            name: "changelog",
            test: /[\\/]CHANGELOG\.md$/,
            chunks: "all",
            priority: 10,
            enforce: true,
          },
        },
      },
    },
  },
  chainWebpack: (config) => {
    config.plugin("html").tap((args) => {
      args[0].template = "public/index.html";
      args[0].minify = {
        removeComments: true,
        collapseWhitespace: true,
        removeAttributeQuotes: true,
      };
      return args;
    });
  },
  css: {
    extract: { filename: "css/[name].[contenthash:8].css" },
  },
};