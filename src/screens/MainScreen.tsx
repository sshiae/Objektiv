import { Button, Text } from "@ant-design/react-native";
import { observer, useLocalObservable } from "mobx-react-lite";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack } from "../navigation/Navigation";
import { useStore } from "../store";

const MainScreen = observer(() => {
  const rootStore = useStore();
  const authStore = useLocalObservable(() => rootStore.authStore);
  return (
    <SafeAreaView style={styles.container}>
      <Text>Main app PLUG — no features yet</Text>
      <Button onPress={() => authStore.signOut()}>Выйти</Button>
    </SafeAreaView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});

export const AppStack = () => (
  <Stack.Navigator>
    <Stack.Screen
      name="Home"
      component={MainScreen}
      options={{ title: "Главная" }}
    />
  </Stack.Navigator>
);

export default MainScreen;
