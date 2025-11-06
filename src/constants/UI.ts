import Colors from "./Colors";

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const BorderRadius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
} as const;

export const Shadows = {
  sm: {
    shadowColor: Colors.light.primaryShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: Colors.light.primaryShadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: Colors.light.primaryShadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
} as const;

export const UIStyles = {
  text: {
    h1: {
      fontSize: 28,
      fontWeight: "700",
      color: Colors.light.textPrimary,
      lineHeight: 36,
    },
    h2: {
      fontSize: 24,
      fontWeight: "600",
      color: Colors.light.textPrimary,
      lineHeight: 32,
    },
    h3: {
      fontSize: 20,
      fontWeight: "600",
      color: Colors.light.textPrimary,
      lineHeight: 28,
    },
    title: {
      fontSize: 22,
      fontWeight: "700",
      color: Colors.light.textPrimary,
      lineHeight: 30,
    },
    subtitle: {
      fontSize: 16,
      fontWeight: "400",
      color: Colors.light.textSecondary,
      lineHeight: 24,
    },
    body: {
      fontSize: 16,
      fontWeight: "400",
      color: Colors.light.textPrimary,
      lineHeight: 24,
    },
    caption: {
      fontSize: 14,
      fontWeight: "400",
      color: Colors.light.textSecondary,
      lineHeight: 20,
    },
    small: {
      fontSize: 12,
      fontWeight: "400",
      color: Colors.light.textSecondary,
      lineHeight: 16,
    },
    error: {
      fontSize: 14,
      fontWeight: "400",
      color: Colors.light.error,
      lineHeight: 20,
    },
    "primary-button": {
      fontSize: 16,
      fontWeight: "600",
      color: Colors.light.white,
    },
    "secondary-button": {
      fontSize: 16,
      fontWeight: "600",
      color: Colors.light.inputText,
    },
  },

  button: {
    primary: {
      height: 48,
      borderRadius: BorderRadius.lg,
      backgroundColor: Colors.light.primary,
      justifyContent: "center",
      alignItems: "center",
      ...Shadows.md,
      paddingHorizontal: Spacing.lg,
    },
    secondary: {
      height: 48,
      borderRadius: BorderRadius.lg,
      backgroundColor: Colors.light.inputBg,
      borderWidth: 1,
      borderColor: Colors.light.inputBorder,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: Spacing.lg,
      color: Colors.light.textPrimary,
    },
    outline: {
      height: 48,
      borderRadius: BorderRadius.lg,
      backgroundColor: "transparent",
      borderWidth: 2,
      borderColor: Colors.light.primary,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: Spacing.lg,
    },
    small: {
      height: 36,
      borderRadius: BorderRadius.md,
      backgroundColor: Colors.light.primary,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: Spacing.md,
    },
    large: {
      height: 56,
      borderRadius: BorderRadius.lg,
      backgroundColor: Colors.light.primary,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: Spacing.xl,
    },
  },

  input: {
    container: {
      borderRadius: BorderRadius.lg,
      borderWidth: 1,
      borderColor: Colors.light.inputBorder,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.md,
      backgroundColor: Colors.light.inputBg,
      marginBottom: Spacing.md,
    },
    containerError: {
      borderRadius: BorderRadius.lg,
      borderWidth: 1,
      borderColor: Colors.light.error,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.md,
      backgroundColor: Colors.light.inputBg,
      marginBottom: Spacing.md,
    },
    text: {
      fontSize: 16,
      color: Colors.light.inputText,
      padding: 0,
    },
    placeholder: {
      color: Colors.light.textSecondary,
    },
  },

  card: {
    container: {
      backgroundColor: Colors.light.white,
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      ...Shadows.sm,
      marginBottom: Spacing.md,
    },
    containerFlat: {
      backgroundColor: Colors.light.inputBg,
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      borderWidth: 1,
      borderColor: Colors.light.inputBorder,
      marginBottom: Spacing.md,
    },
  },

  errorContainer: {
    backgroundColor: "#f8d7da",
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: "#f5c6cb",
  },

  infoContainer: {
    backgroundColor: "#d1ecf1",
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: "#bee5eb",
  },

  warningContainer: {
    backgroundColor: "#fff3cd",
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: "#ffeaa7",
  },

  successContainer: {
    backgroundColor: "#d4edda",
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: "#c3e6cb",
  },

  layout: {
    container: {
      flex: 1,
      paddingHorizontal: Spacing.xl,
      paddingTop: Spacing.xxl,
    },
    center: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
    },
    spaceBetween: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    header: {
      height: 70,
      justifyContent: "center",
      alignItems: "center",
    },
  },
} as const;

export default UIStyles;
