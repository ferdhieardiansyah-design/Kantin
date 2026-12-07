import { CameraView, useCameraPermissions } from "expo-camera";
import * as Device from "expo-device";
import * as DocumentPicker from "expo-document-picker";
import * as Location from "expo-location";
import { useRef, useState, type ComponentRef } from "react";
import {
  Alert,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function DeviceAccessScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [document, setDocument] =
    useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<"back" | "front">("back");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const cameraRef = useRef<ComponentRef<typeof CameraView>>(null);

  const getLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Izin lokasi ditolak", "Aktifkan izin lokasi untuk menemukan kantin terdekat.");
      return;
    }

    try {
      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation(currentLocation);
      Alert.alert("Lokasi diperbarui", "Lokasi perangkat berhasil digunakan.");
    } catch {
      Alert.alert("Lokasi gagal", "Pastikan GPS aktif lalu coba kembali.");
    }
  };

  const pickDocument = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["application/pdf", "image/*"],
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (!result.canceled) {
      setDocument(result.assets[0]);
    }
  };

  const takePhoto = async () => {
    if (!cameraRef.current) return;
    const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
    if (photo) setPhotoUri(photo.uri);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Akses Perangkat</Text>
          <Text style={styles.subtitle}>Dukung pemesanan dan verifikasi kantin UMM</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Lokasi Kantin</Text>
          <Text style={styles.description}>Ambil lokasi pengguna untuk membantu menemukan kantin terdekat.</Text>
          <Pressable style={styles.primaryButton} onPress={getLocation}>
            <Text style={styles.primaryButtonText}>Ambil Lokasi</Text>
          </Pressable>
          {location && (
            <View style={styles.resultBox}>
              <Text style={styles.resultText}>Latitude: {location.coords.latitude}</Text>
              <Text style={styles.resultText}>Longitude: {location.coords.longitude}</Text>
              <Text style={styles.resultText}>
                Akurasi: {location.coords.accuracy ? `${Math.round(location.coords.accuracy)} meter` : "-"}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Lampiran Pesanan</Text>
          <Text style={styles.description}>Pilih bukti pembayaran atau foto menu dalam format PDF/gambar.</Text>
          <Pressable style={styles.secondaryButton} onPress={pickDocument}>
            <Text style={styles.secondaryButtonText}>Pilih Dokumen</Text>
          </Pressable>
          {document ? (
            <View style={styles.resultBox}>
              <Text style={styles.resultTitle}>{document.name}</Text>
              <Text style={styles.resultText}>
                Ukuran: {document.size ? `${Math.round(document.size / 1024)} KB` : "-"}
              </Text>
              <Text style={styles.resultText}>Tipe: {document.mimeType ?? "-"}</Text>
              <Text style={styles.resultText} numberOfLines={1}>URI: {document.uri}</Text>
            </View>
          ) : (
            <Text style={styles.emptyText}>Belum ada lampiran dipilih.</Text>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Foto Menu atau Pembayaran</Text>
          <Text style={styles.description}>Gunakan kamera untuk mengambil bukti pesanan.</Text>

          {!cameraPermission ? (
            <Text style={styles.emptyText}>Memeriksa izin kamera...</Text>
          ) : !cameraPermission.granted ? (
            <Pressable style={styles.primaryButton} onPress={requestCameraPermission}>
              <Text style={styles.primaryButtonText}>Izinkan Kamera</Text>
            </Pressable>
          ) : (
            <View>
              <View style={styles.cameraWrap}>
                <CameraView ref={cameraRef} style={styles.camera} facing={facing} />
              </View>
              <View style={styles.cameraActions}>
                <Pressable
                  style={styles.secondaryButton}
                  onPress={() => setFacing((current) => (current === "back" ? "front" : "back"))}
                >
                  <Text style={styles.secondaryButtonText}>Ganti Kamera</Text>
                </Pressable>
                <Pressable style={styles.primaryButton} onPress={takePhoto}>
                  <Text style={styles.primaryButtonText}>Ambil Foto</Text>
                </Pressable>
              </View>
            </View>
          )}

          {photoUri && (
            <View style={styles.photoBox}>
              <Image source={{ uri: photoUri }} style={styles.photo} />
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Informasi Perangkat</Text>
          <Text style={styles.description}>Contoh penggunaan Expo Device Access tambahan.</Text>
          <View style={styles.resultBox}>
            <Text style={styles.resultText}>Perangkat: {Device.deviceName ?? "Tidak tersedia"}</Text>
            <Text style={styles.resultText}>Tipe: {Device.modelName ?? "-"}</Text>
            <Text style={styles.resultText}>OS: {Device.osName ?? "-"} {Device.osVersion ?? ""}</Text>
            <Text style={styles.resultText}>Brand: {Device.brand ?? "-"}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F9FA" },
  content: { padding: 16, paddingBottom: 40 },
  header: { backgroundColor: "#00B14F", borderRadius: 16, padding: 20, marginBottom: 16 },
  title: { color: "#FFFFFF", fontSize: 24, fontWeight: "800" },
  subtitle: { color: "#E8FFF1", marginTop: 4 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 14, padding: 16, marginBottom: 14, elevation: 2 },
  cardTitle: { color: "#1F2937", fontSize: 18, fontWeight: "800" },
  description: { color: "#6B7280", fontSize: 13, lineHeight: 20, marginTop: 6, marginBottom: 12 },
  primaryButton: { backgroundColor: "#00B14F", borderRadius: 9, paddingVertical: 12, alignItems: "center", flex: 1 },
  primaryButtonText: { color: "#FFFFFF", fontWeight: "800" },
  secondaryButton: { backgroundColor: "#E8FFF1", borderRadius: 9, paddingVertical: 12, alignItems: "center", flex: 1, borderWidth: 1, borderColor: "#00B14F" },
  secondaryButtonText: { color: "#008F3F", fontWeight: "800" },
  resultBox: { backgroundColor: "#F3F4F6", borderRadius: 10, padding: 12, marginTop: 12 },
  resultTitle: { color: "#1F2937", fontWeight: "800", marginBottom: 4 },
  resultText: { color: "#4B5563", marginTop: 3 },
  emptyText: { color: "#9CA3AF", textAlign: "center", marginTop: 12 },
  cameraWrap: { height: 320, borderRadius: 12, overflow: "hidden", backgroundColor: "#111827" },
  camera: { flex: 1 },
  cameraActions: { flexDirection: "row", gap: 10, marginTop: 10 },
  photoBox: { marginTop: 12, alignItems: "center" },
  photo: { width: "100%", height: 260, borderRadius: 12 },
});
