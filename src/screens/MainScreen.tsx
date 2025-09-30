import { Button, Text, View } from "@ant-design/react-native";
import { useNavigation } from "@react-navigation/native";
import { observer, useLocalObservable } from "mobx-react-lite";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStore } from "../store";

const MainScreen = observer(() => {
  const rootStore = useStore();
  const authStore = useLocalObservable(() => rootStore.authStore);
  const navigation = useNavigation();

  const handleSignOut = async () => {
    await authStore.signOut();
    navigation.navigate("Login" as never);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.welcomeText}>Добро пожаловать!</Text>
      {authStore.user && (
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{authStore.user.name}</Text>
          <Text style={styles.userEmail}>{authStore.user.login}</Text>
        </View>
      )}
      <Text style={styles.description}>Main app PLUG — no features yet</Text>
      <Button onPress={handleSignOut}>Выйти</Button>
    </SafeAreaView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  userInfo: {
    backgroundColor: "#f5f5f5",
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
    alignItems: "center",
  },
  userName: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: "#666",
  },
  description: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: "center",
    color: "#666",
  },
});

export default MainScreen;
