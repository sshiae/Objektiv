let impl;
function load() {
  if (!impl) {
    try {
      impl = require("react-native/src/private/devsupport/devmenu/elementinspector/getInspectorDataForViewAtPoint");
    } catch (e) {
      try {
        impl =
          require("react-native/Libraries/Renderer/implementations/ReactNativeRenderer-dev").getInspectorDataForViewAtPoint;
      } catch (_) {
        try {
          impl =
            require("react-native/Libraries/Renderer/implementations/ReactFabric-dev").getInspectorDataForViewAtPoint;
        } catch (__) {
          throw e;
        }
      }
    }
  }
  return impl && impl.default ? impl.default : impl;
}
module.exports = load();
