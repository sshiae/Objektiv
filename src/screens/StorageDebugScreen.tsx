import React, { useMemo, useState } from "react";
import {
  Button,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MMKV } from "react-native-mmkv";

const storage = new MMKV();

export default function StorageDebugScreen() {
  const [key, setKey] = useState("demo");
  const [value, setValue] = useState("");
  const [output, setOutput] = useState<string>("");

  const log = (msg: string) => setOutput((p) => `${msg}\n${p}`);

  const handleSet = () => {
    storage.set(key, value);
    log(`SET ${key} = ${value}`);
  };

  const handleGet = () => {
    const v = storage.getString(key);
    log(`GET ${key} -> ${String(v)}`);
  };

  const handleDelete = () => {
    storage.delete(key);
    log(`DEL ${key}`);
  };

  const handleContains = () => {
    const c = storage.contains(key);
    log(`CONTAINS ${key} -> ${String(c)}`);
  };

  const handleClear = () => {
    storage.clearAll();
    log("CLEAR ALL");
  };

  const allKeys = useMemo(() => storage.getAllKeys(), [output]);

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>MMKV Debug</Text>
      <TextInput
        style={styles.input}
        placeholder="Key"
        value={key}
        onChangeText={setKey}
      />
      <TextInput
        style={styles.input}
        placeholder="Value"
        value={value}
        onChangeText={setValue}
      />
      <View style={styles.row}>
        <Button title="Set" onPress={handleSet} />
        <Button title="Get" onPress={handleGet} />
        <Button title="Delete" onPress={handleDelete} />
      </View>
      <View style={styles.row}>
        <Button title="Contains" onPress={handleContains} />
        <Button title="Clear all" onPress={handleClear} />
      </View>
      <Text style={styles.subtitle}>All keys ({allKeys.length})</Text>
      <Text style={styles.mono}>{JSON.stringify(allKeys)}</Text>
      <Text style={styles.subtitle}>Output</Text>
      <Text style={styles.mono}>{output || "No output yet"}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 8 },
  title: { fontSize: 22, fontWeight: "700" },
  subtitle: { marginTop: 12, fontSize: 16, fontWeight: "600" },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 6, padding: 8 },
  row: { flexDirection: "row", gap: 8, marginTop: 8 },
  mono: { fontFamily: "monospace" as any, fontSize: 13 },
});
