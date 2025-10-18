import React, { useEffect, useMemo, useState } from "react";
import { Modal, StyleSheet, TouchableOpacity, View } from "react-native";
import Colors from "../../constants/Colors";
import { BorderRadius, Spacing } from "../../constants/UI";
import Text from "./Text";

export type AppAlertType = "info" | "success" | "warning" | "error";

export interface AppAlertButton {
  text: string;
  onPress?: () => void;
  variant?: "primary" | "secondary";
}

export interface AppAlertParams {
  title?: string;
  message: string;
  type?: AppAlertType;
  buttons?: AppAlertButton[];
}

type ShowFn = (params: AppAlertParams) => void;
type HideFn = () => void;

let showRef: ShowFn | null = null;
let hideRef: HideFn | null = null;

export const AppAlert = {
  alert(params: AppAlertParams) {
    if (showRef) showRef(params);
  },
  hide() {
    if (hideRef) hideRef();
  },
  _register(show: ShowFn, hide: HideFn) {
    showRef = show;
    hideRef = hide;
  },
};

export const AlertHost: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [params, setParams] = useState<AppAlertParams | null>(null);

  const show: ShowFn = (p) => {
    setParams(p);
    setVisible(true);
  };
  const hide: HideFn = () => {
    setVisible(false);
    setParams(null);
  };

  useEffect(() => {
    AppAlert._register(show, hide);
  }, []);

  const type = params?.type || "info";
  const title = params?.title;
  const message = params?.message || "";
  const buttons: AppAlertButton[] =
    params?.buttons && params.buttons.length > 0
      ? params.buttons
      : [{ text: "OK", variant: "primary" }];

  const containerStyle = useMemo(() => {
    switch (type) {
      case "error":
        return styles.error;
      case "warning":
        return styles.warning;
      case "success":
        return styles.success;
      default:
        return styles.info;
    }
  }, [type]);

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={hide}
    >
      <View style={styles.overlay}>
        <View style={[styles.card, containerStyle]}>
          {title ? (
            <Text variant="subtitle" style={styles.title}>
              {title}
            </Text>
          ) : null}
          <Text variant="body" style={styles.message}>
            {message}
          </Text>
          <View style={styles.buttonsRow}>
            {buttons.map((b, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => {
                  hide();
                  if (b.onPress) b.onPress();
                }}
                style={[
                  styles.button,
                  b.variant === "primary"
                    ? styles.buttonPrimary
                    : styles.buttonSecondary,
                ]}
              >
                <Text variant="body" style={styles.buttonText}>
                  {b.text}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.lg,
  },
  card: {
    width: "100%",
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    backgroundColor: Colors.light.white,
  },
  title: {
    fontWeight: "600",
    marginBottom: Spacing.sm,
  },
  message: {
    marginBottom: Spacing.lg,
  },
  buttonsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: Spacing.sm,
  },
  button: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  buttonPrimary: {
    backgroundColor: Colors.light.primary,
  },
  buttonSecondary: {
    backgroundColor: Colors.light.muted,
  },
  buttonText: {
    color: Colors.light.white,
    fontWeight: "500",
  },
  info: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.primary,
  },
  success: {
    borderLeftWidth: 4,
    borderLeftColor: "#10b981",
  },
  warning: {
    borderLeftWidth: 4,
    borderLeftColor: "#f59e0b",
  },
  error: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.error,
  },
});

export default AppAlert;
