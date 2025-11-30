import LocationService from "@/src/services/location/LocationService";
import MediaManager from "@/src/services/media/MediaManager";
import { useNavigation, useRoute } from "@react-navigation/native";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { AppAlert, SafeAreaWrapper, Text } from "../../components/UI";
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

  const onCancel = useCallback(() => {
    if (isSaving) {
      AppAlert.alert({
        type: "warning",
        title: "Сохранение...",
        message: "Идет сохранение фотографии. Подождите, пожалуйста.",
      });
      return;
    }
    navigation.goBack();
  }, [isSaving, navigation]);

  const onSave = useCallback(async () => {
    setIsSaving(true);
    try {
      const locationPromise = LocationService.getPreciseLocation();
      const fieldKey = MediaManager.buildFieldKey({
        reviewId,
        sectionId,
        stepIndex,
        fieldId,
      });
      const loc = (await locationPromise) || undefined;
      if (replaceItemId) {
        await MediaManager.replaceEncryptedImage({
          fieldKey,
          itemId: replaceItemId,
          localFileUri: fileUri,
          location: loc,
        });
      } else {
        await MediaManager.addEncryptedImage({
          fieldKey,
          localFileUri: fileUri,
          location: loc,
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

  React.useEffect(() => {
    const onBack = () => {
      if (isSaving) {
        AppAlert.alert({
          type: "warning",
          title: "Сохранение...",
          message: "Идет сохранение фотографии. Подождите, пожалуйста.",
        });
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener("hardwareBackPress", onBack);
    return () => sub.remove();
  }, [isSaving]);

  return (
    <SafeAreaWrapper backgroundColor={Colors.light.inputBgAlt}>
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

        <View style={styles.controlsBar}>
          {!replaceItemId && (
            <View style={styles.controlsContent}>
              <View style={styles.controlGroup}>
                <TouchableOpacity
                  onPress={onSave}
                  style={[
                    styles.circleBtnLg,
                    styles.primaryBtn,
                    isSaving && styles.disabled,
                  ]}
                  activeOpacity={0.7}
                  accessibilityLabel="Сохранить"
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <ActivityIndicator
                      size="small"
                      color={Colors.light.black}
                    />
                  ) : (
                    <Text style={styles.primaryIconText}>✓</Text>
                  )}
                </TouchableOpacity>
                <Text style={styles.controlLabel}>Сохранить</Text>
              </View>
            </View>
          )}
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
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: { color: Colors.light.white, fontSize: 16, fontWeight: "600" },
  controlsBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.55)",
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  controlsContent: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  controlGroup: {
    alignItems: "center",
    justifyContent: "center",
  },
  controlLabel: {
    marginTop: Spacing.sm,
    color: Colors.light.white,
    fontSize: 12,
    opacity: 0.9,
  },
  circleBtnLg: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  primaryBtn: {
    backgroundColor: Colors.light.white,
  },
  primaryIconText: {
    color: Colors.light.black,
    fontSize: 24,
    fontWeight: "700",
  },
  secondaryBtn: {
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 2,
    borderColor: Colors.light.white,
  },
  secondaryIconText: {
    color: Colors.light.white,
    fontSize: 22,
    fontWeight: "700",
  },
  disabled: { opacity: 0.6 },
});

export default PhotoPreview;
