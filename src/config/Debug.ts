export const DEBUG_CONFIG = {
  USE_MOCK_AUTH: true,
  USE_MOCK_CHECKS: true,
  ENABLE_LOGGING: __DEV__,
  ENABLE_DEBUG_PANEL: __DEV__,
};

export const toggleMockAuth = () => {
  DEBUG_CONFIG.USE_MOCK_AUTH = !DEBUG_CONFIG.USE_MOCK_AUTH;
  console.log("Mock auth toggled:", DEBUG_CONFIG.USE_MOCK_AUTH);
};

export const toggleMockChecks = () => {
  DEBUG_CONFIG.USE_MOCK_CHECKS = !DEBUG_CONFIG.USE_MOCK_CHECKS;
  console.log("Mock checks toggled:", DEBUG_CONFIG.USE_MOCK_CHECKS);
};
