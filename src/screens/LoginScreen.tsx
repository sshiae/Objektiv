import {
  ActivityIndicator,
  Button,
  Input,
  Text,
  View,
} from "@ant-design/react-native";
import { FontAwesome } from "@expo/vector-icons";
import { observer, useLocalObservable } from "mobx-react-lite";
import React from "react";
import { KeyboardAvoidingView, Platform, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Colors from "../constants/Colors";
import { Stack } from "../navigation/Navigation";
import { useStore } from "../store";

const LoginScreen = observer(() => {
  const rootStore = useStore();
  const authStore = useLocalObservable(() => rootStore.authStore);
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
      >
        <View style={styles.headerRow}>
          <FontAwesome name="user-circle" size={52} color="#9aa0a6" />
        </View>

        <Text style={styles.title}>Добро пожаловать!</Text>
        <Text style={styles.subtitle}>Войдите в свой аккаунт</Text>

        <View style={styles.inputWrap}>
          <>
            <Input
              placeholder="Email адрес"
              placeholderTextColor={Colors.light.textSecondary}
              keyboardType="email-address"
              autoCapitalize="none"
              value={authStore.email}
              onChangeText={(t) => authStore.setEmail(t)}
              onBlur={() => authStore.validateEmail()}
              editable={!authStore.loading}
            />
            {authStore.emailError ? (
              <Text style={styles.errorText}>{authStore.emailError}</Text>
            ) : null}
          </>
        </View>

        <View style={styles.inputWrap}>
          <>
            <Input
              placeholder="Пароль"
              placeholderTextColor={Colors.light.textSecondary}
              secureTextEntry
              autoCapitalize="none"
              value={authStore.password}
              onChangeText={(t) => authStore.setPassword(t)}
              onBlur={() => authStore.validatePassword()}
              editable={!authStore.loading}
            />
            {authStore.passwordError ? (
              <Text style={styles.errorText}>{authStore.passwordError}</Text>
            ) : null}
          </>
        </View>
        {authStore.loading ? (
          <ActivityIndicator />
        ) : (
          <Button
            style={styles.primaryButton}
            onPress={() => authStore.signIn()}
            disabled={authStore.loading}
          >
            <Text style={styles.primaryText}>Войти</Text>
          </Button>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1, backgroundColor: Colors.light.background },
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 24 },
  headerRow: { height: 70, justifyContent: "center" },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 6,
    color: Colors.light.textPrimary,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.light.textSecondary,
    marginTop: 6,
    marginBottom: 18,
  },
  inputWrap: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.light.inputBorder,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
    backgroundColor: Colors.light.inputBg,
  },
  input: { color: Colors.light.inputText },
  primaryButton: {
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.light.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: Colors.light.primaryShadow,
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 4,
    marginTop: 6,
  },
  errorText: { color: Colors.light.error },
  primaryText: { color: Colors.light.white, fontWeight: "600", fontSize: 16 },
});

export const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
  </Stack.Navigator>
);

export default LoginScreen;
