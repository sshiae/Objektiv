const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

module.exports = (async () => {
  const config = await getDefaultConfig(__dirname);

  config.resolver = config.resolver || {};
  config.resolver.alias = {
    ...(config.resolver.alias || {}),
    "react-native/Libraries/Inspector/getInspectorDataForViewAtPoint":
      "./shims/rn-inspector/getInspectorDataForViewAtPoint",
  };

  // Hard override for Radon IDE wrapper import
  const origResolveRequest = config.resolver.resolveRequest;
  config.resolver.resolveRequest = (context, moduleName, platform) => {
    if (
      moduleName ===
      "react-native/Libraries/Inspector/getInspectorDataForViewAtPoint"
    ) {
      return {
        type: "sourceFile",
        filePath: path.join(
          __dirname,
          "shims/rn-inspector/getInspectorDataForViewAtPoint.js",
        ),
      };
    }
    return origResolveRequest
      ? origResolveRequest(context, moduleName, platform)
      : context.resolveRequest(context, moduleName, platform);
  };

  return config;
})();
