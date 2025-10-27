import MediaManager from "@/src/services/media/MediaManager";
import { useNavigation, useRoute } from "@react-navigation/native";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaWrapper, Text } from "../../components/UI";
import Colors from "../../constants/Colors";
import { Spacing } from "../../constants/UI";

type RouteParams = {
  reviewId: number;
  sectionId: number;
  stepIndex: number;
  fieldId: string;
  fileUri: string;
  replaceItemId?: string;
};

const PhotoPreview: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { reviewId, sectionId, stepIndex, fieldId, fileUri, replaceItemId } =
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
      if (replaceItemId) {
        await MediaManager.replaceEncryptedImage({
          fieldKey,
          itemId: replaceItemId,
          localFileUri: fileUri,
        });
      } else {
        await MediaManager.addEncryptedImage({
          fieldKey,
          localFileUri: fileUri,
        });
      }
      navigation.pop(2);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  }, [
    fieldId,
    fileUri,
    navigation,
    replaceItemId,
    reviewId,
    sectionId,
    stepIndex,
  ]);

  return (
    <SafeAreaWrapper>
      <View style={styles.container}>
        <Image
          source={{ uri: fileUri }}
          style={styles.image}
          resizeMode="contain"
        />

        <TouchableOpacity
          onPress={onCancel}
          style={styles.closeBtn}
          activeOpacity={0.8}
        >
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>

        <View style={styles.controls}>
          <TouchableOpacity
            onPress={onRetake}
            style={[styles.circleBtn, styles.secondaryBtn]}
            activeOpacity={0.7}
            accessibilityLabel="Переснять"
            disabled={isSaving}
          >
            <Text style={styles.iconText}>↺</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onSave}
            style={[
              styles.circleBtn,
              styles.primaryBtn,
              isSaving && styles.disabled,
            ]}
            activeOpacity={0.7}
            accessibilityLabel="Сохранить"
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator size="small" color={Colors.light.black} />
            ) : (
              <Text style={styles.iconText}>✓</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaWrapper>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.black },
  image: { flex: 1, width: "100%" },
  closeBtn: {
    position: "absolute",
    top: Spacing.lg,
    left: Spacing.lg,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: { color: Colors.light.white, fontSize: 14 },
  controls: {
    position: "absolute",
    bottom: Spacing.lg,
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.lg,
    flexDirection: "row",
  },
  circleBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtn: {
    backgroundColor: Colors.light.white,
  },
  secondaryBtn: {
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 2,
    borderColor: Colors.light.white,
  },
  iconText: { color: Colors.light.black, fontSize: 22, fontWeight: "600" },
  disabled: { opacity: 0.6 },
});

export default PhotoPreview;
