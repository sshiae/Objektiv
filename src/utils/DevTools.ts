import {
  DEBUG_CONFIG,
  toggleMockAuth,
  toggleMockChecks,
} from "../config/Debug";

declare global {
  interface Window {
    __DEBUG_TOOLS__: {
      toggleMockAuth: () => void;
      toggleMockChecks: () => void;
      getDebugConfig: () => typeof DEBUG_CONFIG;
      setMockAuth: (enabled: boolean) => void;
      setMockChecks: (enabled: boolean) => void;
    };
  }
}

export const initDevTools = () => {
  if (__DEV__) {
    window.__DEBUG_TOOLS__ = {
      toggleMockAuth,
      toggleMockChecks,
      getDebugConfig: () => DEBUG_CONFIG,
      setMockAuth: (enabled: boolean) => {
        DEBUG_CONFIG.USE_MOCK_AUTH = enabled;
        console.log("Mock auth set to:", enabled);
      },
      setMockChecks: (enabled: boolean) => {
        DEBUG_CONFIG.USE_MOCK_CHECKS = enabled;
        console.log("Mock checks set to:", enabled);
      },
    };

    console.log("🛠️ Debug tools initialized");
    console.log("Available commands:");
    console.log(
      "- window.__DEBUG_TOOLS__.toggleMockAuth() - toggle mock authentication"
    );
    console.log(
      "- window.__DEBUG_TOOLS__.toggleMockChecks() - toggle mock checks data"
    );
    console.log(
      "- window.__DEBUG_TOOLS__.setMockAuth(true/false) - set mock authentication mode"
    );
    console.log(
      "- window.__DEBUG_TOOLS__.setMockChecks(true/false) - set mock checks mode"
    );
    console.log(
      "- window.__DEBUG_TOOLS__.getDebugConfig() - get current configuration"
    );
  }
};
