import { useAuth } from "@/features/auth/hooks/useAuth";
import { Button, Text } from "@ant-design/react-native";
import { Redirect } from "expo-router";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function MainScreen() {
  const { isAuthenticated, signOut } = useAuth();

  if (!isAuthenticated) {
    return <Redirect href="/auth/login" />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text>Main app PLUG — no features yet</Text>
      <Button onPress={() => signOut()}>Выйти</Button>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
});
