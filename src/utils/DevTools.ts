import { DEBUG_CONFIG, toggleMockAuth } from "../config/Debug";

declare global {
  interface Window {
    __DEBUG_TOOLS__: {
      toggleMockAuth: () => void;
      getDebugConfig: () => typeof DEBUG_CONFIG;
      setMockAuth: (enabled: boolean) => void;
    };
  }
}

export const initDevTools = () => {
  if (__DEV__) {
    window.__DEBUG_TOOLS__ = {
      toggleMockAuth,
      getDebugConfig: () => DEBUG_CONFIG,
      setMockAuth: (enabled: boolean) => {
        DEBUG_CONFIG.USE_MOCK_AUTH = enabled;
        console.log("Mock auth set to:", enabled);
      },
    };

    console.log("🛠️ Debug tools initialized");
    console.log("Available commands:");
    console.log(
      "- window.__DEBUG_TOOLS__.toggleMockAuth() - переключить моковую авторизацию",
    );
    console.log(
      "- window.__DEBUG_TOOLS__.setMockAuth(true/false) - установить режим моковой авторизации",
    );
    console.log(
      "- window.__DEBUG_TOOLS__.getDebugConfig() - получить текущую конфигурацию",
    );
  }
};
