import MediaManager from "@/src/services/media/MediaManager";
import { useNavigation, useRoute } from "@react-navigation/native";
import React, { useCallback, useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import { Button, SafeAreaWrapper } from "../../components/UI";
import Colors from "../../constants/Colors";
import { Spacing } from "../../constants/UI";

type RouteParams = {
  reviewId: number;
  sectionId: number;
  stepIndex: number;
  fieldId: string;
  fileUri: string;
};

const PhotoPreview: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { reviewId, sectionId, stepIndex, fieldId, fileUri } =
    route.params as RouteParams;
  const [isSaving, setIsSaving] = useState(false);

  const onRetake = useCallback(() => {
    navigation.replace("Camera", { reviewId, sectionId, stepIndex, fieldId });
  }, [fieldId, navigation, reviewId, sectionId, stepIndex]);

  const onCancel = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const onSave = useCallback(async () => {
    setIsSaving(true);
    try {
      const fieldKey = MediaManager.buildFieldKey({
        reviewId,
        sectionId,
        stepIndex,
        fieldId,
      });
      await MediaManager.addEncryptedImage({ fieldKey, localFileUri: fileUri });
      navigation.pop(2);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  }, [fieldId, fileUri, navigation, reviewId, sectionId, stepIndex]);

  return (
    <SafeAreaWrapper>
      <View style={styles.container}>
        <Image
          source={{ uri: fileUri }}
          style={styles.image}
          resizeMode="contain"
        />
        <View style={styles.actions}>
          <Button title="Сохранить" onPress={onSave} disabled={isSaving} />
          <Button title="Переснять" variant="secondary" onPress={onRetake} />
          <Button title="Отмена" variant="secondary" onPress={onCancel} />
        </View>
      </View>
    </SafeAreaWrapper>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.black },
  image: { flex: 1, width: "100%" },
  actions: {
    padding: Spacing.lg,
    backgroundColor: Colors.light.white,
    gap: Spacing.sm,
  },
});

export default PhotoPreview;
