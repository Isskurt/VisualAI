// app/preview.tsx
//
// Phase 3 checkpoints:
//   [ ] The exact photo you took is visible, full-screen
//   [ ] Tapping Retake returns you to the live camera
// Phase 6 checkpoint:
//   [ ] Tapping a persona button converts to base64 without throwing, then navigates to Result

import {
  View,
  Image,
  TouchableOpacity,
  Text,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { imageToBase64 } from "../lib/gemini";

export default function PreviewScreen() {
  const router = useRouter();
  const { photoUri } = useLocalSearchParams<{ photoUri: string }>();

  // Phase 7: cap and center the preview on tablet-sized screens so a full-bleed
  // photo doesn't stretch absurdly wide. On phones the cap never engages.
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  async function goAnalyze(promptKey: string) {
    const base64Image = await imageToBase64(photoUri);
    router.push({ pathname: "/result", params: { base64Image, promptKey } });
  }

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: photoUri }}
        style={[
          styles.preview,
          isTablet && { maxWidth: 600, width: "100%", alignSelf: "center" },
        ]}
      />

      <View style={styles.personaRow}>
        <TouchableOpacity style={styles.personaButton} onPress={() => goAnalyze("academic")}>
          <Text style={styles.personaLabel}>Academic</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.personaButton} onPress={() => goAnalyze("safety")}>
          <Text style={styles.personaLabel}>Safety</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.personaButton} onPress={() => goAnalyze("inventory")}>
          <Text style={styles.personaLabel}>Inventory</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.retakeButton} onPress={() => router.back()}>
        <Text style={styles.buttonText}>Retake</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  preview: { flex: 1, resizeMode: "contain" },
  personaRow: { flexDirection: "row", justifyContent: "space-around", paddingHorizontal: 12 },
  personaButton: {
    backgroundColor: "#5B3FA3",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  personaLabel: { color: "#fff", fontWeight: "bold", fontSize: 13 },
  retakeButton: {
    backgroundColor: "#5A6472",
    padding: 14,
    margin: 20,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "bold" },
});