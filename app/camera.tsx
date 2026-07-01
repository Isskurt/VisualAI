// app/camera.tsx
//
// Live camera with a capture button. Capturing navigates to the preview screen.
// Phase 2 checkpoints:
//   [x] Opening this screen prompts for camera permission the first time
//   [x] After granting permission, a live camera feed fills the screen
//   [x] Tapping Capture navigates to the preview screen with the photo URI
// Phase 7 checkpoints:
//   [x] Permission explanation text differs on iOS vs. Android (Platform.OS)
//   [x] Capture button respects the safe-area inset (home indicator / gesture bar)

import { useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function CameraScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraView>(null);

  if (!permission) {
    // Permission status is still loading
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>
          {Platform.OS === "ios"
            ? 'VisionAI needs camera access. Tap below, then choose "Allow" in the dialog.'
            : "VisionAI needs camera access. Tap below to grant the permission."}
        </Text>
        <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
          <Text style={styles.permissionButtonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  async function takePicture() {
    if (!cameraRef.current) return;
    const result = await cameraRef.current.takePictureAsync({ quality: 0.7 });
    if (!result?.uri) return;
    // Phase 2: hand the captured photo to the preview screen via route params.
    router.push({ pathname: "/preview", params: { photoUri: result.uri } });
  }

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing="back" />
      <TouchableOpacity
        style={[styles.captureButton, { bottom: insets.bottom + 24 }]}
        onPress={takePicture}
      >
        <Text style={styles.captureButtonText}>Capture</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  camera: { flex: 1 },
  captureButton: {
    // No fixed `bottom` here on purpose — Phase 7 sets it from safe-area insets
    // via the inline style array above, which would otherwise conflict silently.
    position: "absolute",
    alignSelf: "center",
    backgroundColor: "#2E5BBA",
    paddingVertical: 14,
    paddingHorizontal: 36,
    borderRadius: 30,
  },
  captureButtonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  permissionContainer: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  permissionText: { textAlign: "center", marginBottom: 16, fontSize: 16 },
  permissionButton: { backgroundColor: "#2E5BBA", padding: 12, borderRadius: 8 },
  permissionButtonText: { color: "#fff", fontWeight: "bold" },
});
