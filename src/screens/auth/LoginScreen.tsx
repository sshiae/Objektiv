import { FontAwesome } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { observer } from "mobx-react-lite";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import DismissKeyboardView from "../../components/DismissKeyboardView";
import {
  Alert,
  Button,
  Card,
  Input,
  SafeAreaWrapper,
  Text,
} from "../../components/UI";
import Colors from "../../constants/Colors";
import { useStore } from "../../store";

const LoginScreen = observer(() => {
  const { authStore } = useStore();
  const navigation = useNavigation<any>();
  const [showPassword, setShowPassword] = useState(false);
  const insets = useSafeAreaInsets();

  const handleSignIn = async () => {
    const isValid = authStore.validate();
    if (!isValid) {
      return;
    }

    await authStore.signIn();
    if (authStore.isAuthenticated) {
      navigation.reset({
        index: 0,
        routes: [{ name: "ChecksList" }],
      });
    }
  };

  return (
    <SafeAreaWrapper backgroundColor={Colors.light.inputBgAlt}>
      <DismissKeyboardView style={styles.flex}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.flex}
          keyboardVerticalOffset={insets.top + 16}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.headerRow}>
              <View style={styles.avatar}>
                <FontAwesome name="user" size={28} color={Colors.light.white} />
              </View>
            </View>

            <Text variant="h2" style={styles.title}>
              Добро пожаловать!
            </Text>
            <Text variant="subtitle" style={styles.subtitle}>
              Войдите в свой аккаунт
            </Text>

            <Card style={styles.card}>
              <Input
                placeholder="Логин"
                keyboardType="default"
                autoCapitalize="none"
                value={authStore.login}
                onChangeText={(t: string) => authStore.setLogin(t)}
                onBlur={() => authStore.validateLogin()}
                editable={!authStore.loading}
                error={authStore.loginError}
              />

              <Input
                placeholder="Пароль"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                value={authStore.password}
                onChangeText={(t: string) => authStore.setPassword(t)}
                onBlur={() => authStore.validatePassword()}
                editable={!authStore.loading}
                error={authStore.passwordError}
                rightElement={
                  <TouchableOpacity
                    onPress={() => setShowPassword((v) => !v)}
                    accessibilityLabel={
                      showPassword ? "Скрыть пароль" : "Показать пароль"
                    }
                    style={styles.eyeButton}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <FontAwesome
                      name={showPassword ? "eye-slash" : "eye"}
                      size={18}
                      color={Colors.light.textSecondary}
                    />
                  </TouchableOpacity>
                }
              />

              {authStore.networkError && (
                <Alert type="error" message={authStore.networkError} />
              )}

              <Button
                variant="primary"
                onPress={handleSignIn}
                disabled={authStore.loading}
                style={styles.submit}
              >
                {authStore.loading ? (
                  <View style={styles.buttonLoadingRow}>
                    <ActivityIndicator size="small" />
                    <Text
                      variant="primary-button"
                      style={styles.buttonLoadingText}
                    >
                      Входим...
                    </Text>
                  </View>
                ) : (
                  <Text variant="primary-button">Войти</Text>
                )}
              </Button>
            </Card>
          </ScrollView>
        </KeyboardAvoidingView>
      </DismissKeyboardView>
    </SafeAreaWrapper>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: Colors.light.inputBgAlt,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  headerRow: {
    height: 90,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    marginTop: 8,
    textAlign: "center",
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 20,
    textAlign: "center",
  },
  card: {
    paddingVertical: 20,
  },
  inlineActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
    marginBottom: 8,
  },
  eyeButton: {
    width: 28,
    height: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  link: {
    color: Colors.light.accent,
  },
  submit: {
    marginTop: 12,
  },
  buttonLoadingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  buttonLoadingText: {
    marginLeft: 8,
  },
  avatar: {
    height: 72,
    width: 72,
    borderRadius: 36,
    backgroundColor: Colors.light.primary,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default LoginScreen;
