// Metro config: maps the Floot-only packages to this project's own versions.
const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);

const aliases = {
  "react-router-dom": "src/shims/react-router-dom.tsx",
  "react-router": "src/shims/react-router-dom.tsx",
  "@floot/email": "src/runtime/email.ts"
};

const upstream = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (aliases[moduleName]) {
    return { type: "sourceFile", filePath: path.resolve(__dirname, aliases[moduleName]) };
  }
  return (upstream ?? context.resolveRequest)(context, moduleName, platform);
};

module.exports = config;
