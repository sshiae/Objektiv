import { ActivityIndicator, View } from "@ant-design/react-native";
import { FontAwesome } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { observer } from "mobx-react-lite";
import React from "react";
import { KeyboardAvoidingView, Platform, StyleSheet } from "react-native";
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
  const [showPassword, setShowPassword] = React.useState(false);

  const handleSignIn = async () => {
    const isValid = authStore.validate();
    if (!isValid) {
      return;
    }

    await authStore.signIn();
    if (authStore.isAuthenticated) {
      navigation.replace("ChecksList");
    }
  };

  return (
    <SafeAreaWrapper>
      <DismissKeyboardView style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.flex}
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
            />

            <View style={styles.inlineActions}>
              <View />
              <Text
                variant="small"
                onPress={() => setShowPassword((v) => !v)}
                style={styles.link}
              >
                {showPassword ? "Скрыть пароль" : "Показать пароль"}
              </Text>
            </View>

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
                style={styles.submit}
              />
            )}
          </Card>
        </KeyboardAvoidingView>
      </DismissKeyboardView>
    </SafeAreaWrapper>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: "center",
    backgroundColor: Colors.light.inputBgAlt,
  },
  headerRow: {
    height: 70,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    marginTop: 6,
    textAlign: "center",
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 18,
    textAlign: "center",
  },
  card: {
    paddingVertical: 16,
  },
  inlineActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
    marginBottom: 8,
  },
  link: {
    color: Colors.light.accent,
  },
  submit: {
    marginTop: 8,
  },
  avatar: {
    height: 64,
    width: 64,
    borderRadius: 32,
    backgroundColor: Colors.light.primary,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default LoginScreen;
