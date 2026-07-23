const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const CopyWebpackPlugin = require("copy-webpack-plugin");

module.exports = {
  entry: {
    app: path.resolve(__dirname, "src/scripts/index.js"),
    // hapus sw.js dari entry
  },
  output: {
    filename: "[name].bundle.js",
    path: path.resolve(__dirname, "dist"),
  },
  module: {
    rules: [
      {
        test: /\.(png|jpe?g|gif)$/i,
        type: "asset/resource",
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: path.resolve(__dirname, "src/index.html"),
      excludeChunks: ["sw"], // tidak ada sw.js
    }),
    new CopyWebpackPlugin({
      patterns: [
        { from: "src/public", to: "" }, // salin asset publik
        // jangan salin sw.js
      ],
    }),
  ],
};
