import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

import { useAuth } from "@/contexts/AuthContext";

export default function LoginScreen() {
  const router = useRouter();
  const { session, loading, signIn, signUp } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && session) router.replace("/");
  }, [loading, session, router]);

  const submit = async () => {
    setAuthError(null);
    if (!email.trim() || password.length < 6) {
      setAuthError("Masukkan email dan password minimal 6 karakter.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "login") await signIn(email.trim(), password);
      else await signUp(email.trim(), password);
      router.replace("/");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Silakan coba lagi.";
      if (message.toLowerCase().includes("email not confirmed")) {
        setAuthError("Email belum dikonfirmasi. Buka tautan verifikasi yang dikirim ke email Anda.");
      } else if (message.toLowerCase().includes("invalid login credentials")) {
        setAuthError("Email atau password salah. Periksa kembali, atau gunakan Daftar jika akun dibuat di proyek Supabase yang berbeda.");
      } else {
        setAuthError(message);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#F8F9FA", justifyContent: "center", padding: 24 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={{ backgroundColor: "#FFFFFF", borderRadius: 16, padding: 20, gap: 12 }}>
        <Text style={{ fontSize: 24, fontWeight: "800", color: "#00B14F" }}>Kantin Pintar UMM</Text>
        <Text style={{ color: "#6B7280", marginBottom: 8 }}>
          {mode === "login" ? "Masuk untuk mengelola pesanan." : "Buat akun mahasiswa baru."}
        </Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          style={{ borderWidth: 1, borderColor: "#E5E7EB", borderRadius: 10, padding: 14 }}
        />
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          secureTextEntry
          style={{ borderWidth: 1, borderColor: "#E5E7EB", borderRadius: 10, padding: 14 }}
        />
        {authError ? (
          <Text accessibilityRole="alert" style={{ color: "#B91C1C" }}>
            {authError}
          </Text>
        ) : null}
        <Pressable
          onPress={submit}
          disabled={busy}
          style={{ backgroundColor: "#00B14F", borderRadius: 10, padding: 14, alignItems: "center" }}>
          {busy ? <ActivityIndicator color="#FFFFFF" /> : (
            <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>
              {mode === "login" ? "Masuk" : "Daftar"}
            </Text>
          )}
        </Pressable>
        <Pressable onPress={() => setMode(mode === "login" ? "register" : "login")} disabled={busy}>
          <Text style={{ textAlign: "center", color: "#00B14F", fontWeight: "600" }}>
            {mode === "login" ? "Belum punya akun? Daftar" : "Sudah punya akun? Masuk"}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
