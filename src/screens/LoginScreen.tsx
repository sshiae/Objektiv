import { ActivityIndicator, View } from "@ant-design/react-native";
import { FontAwesome } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { observer, useLocalObservable } from "mobx-react-lite";
import React from "react";
import { KeyboardAvoidingView, Platform, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import DismissKeyboardView from "../components/DismissKeyboardView";
import { Alert, Button, Input, Text } from "../components/UI";
import { DEBUG_CONFIG } from "../config/Debug";
import { useStore } from "../store";

const LoginScreen = observer(() => {
  const rootStore = useStore();
  const authStore = useLocalObservable(() => rootStore.authStore);
  const navigation = useNavigation();

  const handleSignIn = async () => {
    const isValid = authStore.validate();
    if (!isValid) {
      return;
    }

    await authStore.signIn();
    if (authStore.isAuthenticated) {
      navigation.navigate("Main" as never);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <DismissKeyboardView>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.flex}
        >
          <View style={styles.headerRow}>
            <FontAwesome name="user-circle" size={52} color="#9aa0a6" />
          </View>

          <Text variant="title" style={styles.title}>
            Добро пожаловать!
          </Text>
          <Text variant="subtitle" style={styles.subtitle}>
            Войдите в свой аккаунт
          </Text>

          {DEBUG_CONFIG.USE_MOCK_AUTH && (
            <Alert
              type="warning"
              title="🔧 Режим разработки"
              message="Используется моковый сервис авторизации"
            />
          )}

          {DEBUG_CONFIG.USE_MOCK_AUTH && (
            <Alert
              type="info"
              title="Тестовые аккаунты:"
              message="test@example.com / 123456\nadmin@example.com / admin123\nuser@example.com / password"
            />
          )}

          <Input
            placeholder="Email адрес"
            keyboardType="email-address"
            autoCapitalize="none"
            value={authStore.email}
            onChangeText={(t: string) => authStore.setEmail(t)}
            onBlur={() => authStore.validateEmail()}
            editable={!authStore.loading}
            error={authStore.emailError}
          />

          <Input
            placeholder="Пароль"
            secureTextEntry
            autoCapitalize="none"
            value={authStore.password}
            onChangeText={(t: string) => authStore.setPassword(t)}
            onBlur={() => authStore.validatePassword()}
            editable={!authStore.loading}
            error={authStore.passwordError}
          />

          {authStore.networkError && (
            <Alert type="error" message={authStore.networkError} />
          )}

          {authStore.loading ? (
            <ActivityIndicator />
          ) : (
            <Button
              variant="primary"
              title="Войти"
              onPress={handleSignIn}
              disabled={authStore.loading}
            />
          )}
        </KeyboardAvoidingView>
      </DismissKeyboardView>
    </SafeAreaView>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  headerRow: {
    height: 70,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    marginTop: 6,
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 18,
  },
});

export default LoginScreen;
