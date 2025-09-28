import {
  ActivityIndicator,
  Button,
  Input,
  Text,
  View,
} from "@ant-design/react-native";
import { FontAwesome } from "@expo/vector-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import React from "react";
import { Controller, useForm } from "react-hook-form";
import { Alert, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { z } from "zod";
import { useAuth } from "../hooks/useAuth";

const schema = z.object({
  email: z.string().email({ message: "Почта неправильного формата" }),
  password: z.string().min(6, { message: "Минимум 6 символов" }),
});

type FormValues = z.infer<typeof schema>;

export default function LoginScreen() {
  const { control, handleSubmit, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
    mode: "onBlur",
  });

  const { signIn, loading } = useAuth();
  const router = useRouter();

  const onSubmit = async (data: FormValues) => {
    try {
      await signIn(data.email, data.password);
      router.replace("/");
    } catch (err: any) {
      Alert.alert("Ошибка авторизации", err?.message ?? "Неизвестная ошибка");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <FontAwesome name="user-circle" size={52} color="#9aa0a6" />
      </View>

      <Text style={styles.title}>Добро пожаловать!</Text>
      <Text style={styles.subtitle}>Войдите в свой аккаунт</Text>

      <View style={styles.inputWrap}>
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, value }, fieldState }) => (
            <>
              <Input
                placeholder="Email адрес"
                placeholderTextColor="#9aa0a6"
                keyboardType="email-address"
                autoCapitalize="none"
                onChangeText={onChange}
                value={value}
              />
              {fieldState.error && (
                <Text style={styles.errorText}>{fieldState.error.message}</Text>
              )}
            </>
          )}
        />
      </View>

      <View style={styles.inputWrap}>
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, value }, fieldState }) => (
            <>
              <Input
                placeholder="Пароль"
                placeholderTextColor="#9aa0a6"
                secureTextEntry
                onChangeText={onChange}
                value={value}
              />
              {fieldState.error && (
                <Text style={styles.errorText}>{fieldState.error.message}</Text>
              )}
            </>
          )}
        />
      </View>

      {loading ? (
        <ActivityIndicator />
      ) : (
        <Button style={styles.primaryButton} onPress={handleSubmit(onSubmit)}>
          <Text style={styles.primaryText}>Войти</Text>
        </Button>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 24 },
  headerRow: { height: 70, justifyContent: "center" },
  userIconPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#f1f3f5",
  },
  title: { fontSize: 22, fontWeight: "700", marginTop: 6, color: "#111827" },
  subtitle: { fontSize: 16, color: "#6b6f76", marginTop: 6, marginBottom: 18 },
  inputWrap: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e6e9ee",
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
    backgroundColor: "#fff",
  },
  inputWrapFocused: {
    borderColor: "#2B8CFF",
    shadowColor: "#2B8CFF",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 2,
  },
  input: { color: "#111" },
  passwordWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e6e9ee",
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: "#f6f7f8",
    marginBottom: 8,
  },
  eyeBtn: { paddingHorizontal: 8, paddingVertical: 4 },
  eyeText: { fontSize: 18 },
  forgotWrap: { alignSelf: "flex-end", marginBottom: 18 },
  forgotText: { color: "#0b76ff", fontSize: 14 },
  primaryButton: {
    height: 48,
    borderRadius: 12,
    backgroundColor: "#0b76ff",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#0b76ff",
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 4,
    marginTop: 6,
  },
  primaryText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  errorText: { color: "#d40909ff" },
});
