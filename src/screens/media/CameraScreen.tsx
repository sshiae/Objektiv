import LocationService from "@/src/services/location/LocationService";
import { useNavigation, useRoute } from "@react-navigation/native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from "react-native-vision-camera";
import { Button, SafeAreaWrapper, Text } from "../../components/UI";
import Colors from "../../constants/Colors";
import { Spacing } from "../../constants/UI";

type RouteParams = {
  reviewId: number;
  sectionId: number;
  stepIndex: number;
  fieldId: string;
  replaceItemId?: string;
};

const CameraScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { reviewId, sectionId, stepIndex, fieldId, replaceItemId } =
    route.params as RouteParams;
  const device = useCameraDevice("back");
  const { hasPermission, requestPermission } = useCameraPermission();
  const cameraRef = useRef<any>(null);
  const [isTakingPhoto, setIsTakingPhoto] = useState(false);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [jam, setJam] = useState<boolean>(false);

  useEffect(() => {
    (async () => {
      if (!hasPermission) {
        await requestPermission();
      }
    })();
  }, [hasPermission, requestPermission]);

  useEffect(() => {
    let active = true;
    (async () => {
      await LocationService.requestPermissions();
      while (active) {
        const loc = await LocationService.getPreciseLocation();
        if (!active) break;
        setAccuracy(loc?.accuracyMeters ?? null);
        setJam(!!loc?.isJammingSuspected);
        await new Promise((r) => setTimeout(r, 1500));
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const onClose = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const onTakePhoto = useCallback(async () => {
    if (!cameraRef.current || !device || !hasPermission || isTakingPhoto)
      return;
    try {
      setIsTakingPhoto(true);
      const photo = await cameraRef.current.takePhoto({
        qualityPrioritization: "balanced",
      });
      const fileUri = `file://${photo.path}`;
      navigation.navigate("PhotoPreview", {
        reviewId,
        sectionId,
        stepIndex,
        fieldId,
        fileUri,
        ...(replaceItemId ? { replaceItemId } : {}),
      });
    } catch (e) {
      console.error(e);
    } finally {
      setIsTakingPhoto(false);
    }
  }, [
    device,
    fieldId,
    hasPermission,
    isTakingPhoto,
    navigation,
    reviewId,
    sectionId,
    stepIndex,
  ]);

  if (!device) {
    return (
      <SafeAreaWrapper>
        <View style={styles.center}>
          <Text variant="body">Камера недоступна</Text>
          <Button title="Закрыть" onPress={onClose} style={styles.actionBtn} />
        </View>
      </SafeAreaWrapper>
    );
  }

  if (!hasPermission) {
    return (
      <SafeAreaWrapper>
        <View style={styles.center}>
          <Text variant="body">Требуется доступ к камере</Text>
          <Button
            title="Разрешить"
            onPress={requestPermission}
            style={styles.actionBtn}
          />
          <Button
            title="Отмена"
            variant="secondary"
            onPress={onClose}
            style={styles.actionBtn}
          />
        </View>
      </SafeAreaWrapper>
    );
  }

  return (
    <SafeAreaWrapper>
      <View style={styles.container}>
        <Camera
          ref={cameraRef}
          style={styles.camera}
          device={device}
          isActive={true}
          photo={true}
        />
        <TouchableOpacity
          onPress={onClose}
          style={styles.closeBtn}
          activeOpacity={0.8}
        >
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>

        {!!accuracy && (
          <View style={styles.accuracyPill}>
            <Text style={styles.accuracyText}>
              ≈ {Math.round(accuracy)} м{jam ? " • возможные помехи" : ""}
            </Text>
          </View>
        )}

        <View style={styles.controls}>
          <TouchableOpacity
            onPress={onTakePhoto}
            activeOpacity={0.7}
            disabled={isTakingPhoto}
            style={[
              styles.shutterOuter,
              isTakingPhoto && styles.shutterDisabled,
            ]}
          >
            <View style={styles.shutterInner} />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaWrapper>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.black },
  camera: { flex: 1 },
  controls: {
    position: "absolute",
    bottom: Spacing.lg,
    left: 0,
    right: 0,
    paddingHorizontal: 0,
    alignItems: "center",
  },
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
  accuracyPill: {
    position: "absolute",
    top: Spacing.lg,
    right: Spacing.lg,
    paddingHorizontal: 10,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  accuracyText: { color: Colors.light.white, fontSize: 12 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl,
  },
  shutterOuter: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 4,
    borderColor: Colors.light.white,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  shutterInner: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.light.white,
  },
  shutterDisabled: {
    opacity: 0.6,
  },
  actionBtn: { marginTop: Spacing.md },
});

export default CameraScreen;
