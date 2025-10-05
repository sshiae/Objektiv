import { Text, View } from "@ant-design/react-native";
import { useNavigation } from "@react-navigation/native";
import { observer } from "mobx-react-lite";
import { StyleSheet } from "react-native";
import { Button, SafeAreaWrapper } from "../components/UI";
import { useStore } from "../store";

const MainScreen = observer(() => {
  const { authStore } = useStore();
  const navigation = useNavigation();

  const handleSignOut = async () => {
    await authStore.signOut();
    navigation.navigate("Login" as never);
  };

  const handleNavigateToChecks = () => {
    (navigation as any).navigate("ChecksList");
  };

  return (
    <SafeAreaWrapper>
      <View style={styles.container}>
        <Text style={styles.welcomeText}>Добро пожаловать!</Text>
        {authStore.user && (
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{authStore.user.name}</Text>
            <Text style={styles.userEmail}>{authStore.user.login}</Text>
          </View>
        )}
        <Text style={styles.description}>Система проверок Objektiv</Text>

        <View style={styles.buttonContainer}>
          <Button
            title="Перейти к проверкам"
            onPress={handleNavigateToChecks}
            style={styles.checksButton}
          />
          <Button
            title="Выйти"
            onPress={handleSignOut}
            style={styles.signOutButton}
          />
        </View>
      </View>
    </SafeAreaWrapper>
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
    marginBottom: 30,
    textAlign: "center",
    color: "#666",
  },
  buttonContainer: {
    width: "100%",
    gap: 16,
  },
  checksButton: {
    marginBottom: 8,
  },
  signOutButton: {
    marginTop: 8,
  },
});

export default MainScreen;
