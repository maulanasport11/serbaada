import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import { supabase } from "../lib/supabase";

const biru = "#2563eb";
const biruGelap = "#1d4ed8";
const biruMuda = "#dbe6fb";
const latar = "#eaf0fc";
const kolom = "#e3ebfb";
const garis = "#cfdbf5";
const tinta = "#0b1437";
const redup = "#64748b";

export default function Masuk() {
  const [mode, setMode] = useState<"masuk" | "daftar">("masuk");
  const [email, setEmail] = useState("");
  const [sandi, setSandi] = useState("");
  const [lihat, setLihat] = useState(false);
  const [memuat, setMemuat] = useState(false);
  const [pesan, setPesan] = useState<{ teks: string; sukses: boolean } | null>(null);
  const [fokus, setFokus] = useState<"email" | "sandi" | null>(null);

  const daftar = mode === "daftar";

  const kirim = async () => {
    setPesan(null);
    if (!email.trim() || !sandi) {
      setPesan({ teks: "Isi email dan kata sandi dulu.", sukses: false });
      return;
    }
    setMemuat(true);
    if (daftar) {
      const { data, error } = await supabase.auth.signUp({ email: email.trim(), password: sandi });
      setMemuat(false);
      if (error) return setPesan({ teks: error.message, sukses: false });
      if (!data.session) {
        return setPesan({ teks: "Akun dibuat. Cek email kamu untuk konfirmasi, lalu masuk.", sukses: true });
      }
      router.replace("/");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: sandi });
      setMemuat(false);
      if (error) return setPesan({ teks: "Email atau kata sandi salah.", sukses: false });
      router.replace("/");
    }
  };

  const lupa = async () => {
    if (!email.trim()) {
      return setPesan({ teks: "Isi email dulu, lalu tekan Lupa kata sandi.", sukses: false });
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    setPesan(
      error
        ? { teks: error.message, sukses: false }
        : { teks: "Tautan atur ulang kata sandi sudah dikirim ke email kamu.", sukses: true }
    );
  };

  const sosial = () =>
    setPesan({ teks: "Masuk dengan akun sosial belum diaktifkan. Pakai email dulu.", sukses: false });

  const tutup = () => (router.canGoBack() ? router.back() : router.replace("/"));

  return (
    <KeyboardAvoidingView style={s.layar} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      {/* Lingkaran dekoratif */}
      <View pointerEvents="none" style={[s.bulat, { width: 260, height: 260, top: -120, left: -110, backgroundColor: "#e6edfc", borderColor: "#b9ccf7", borderWidth: 14 }]} />
      <View pointerEvents="none" style={[s.bulat, { width: 150, height: 150, top: 230, right: -85, backgroundColor: "#cfdcf8" }]} />
      <View pointerEvents="none" style={[s.bulat, { width: 300, height: 300, bottom: -150, right: -110, backgroundColor: "#dfe7f8", borderColor: "#c3d3f6", borderWidth: 10 }]} />
      <View pointerEvents="none" style={[s.bulat, { width: 140, height: 140, bottom: -70, left: -60, backgroundColor: "#e6edfc", borderColor: "#c3d3f6", borderWidth: 8 }]} />

      <Pressable style={s.tutup} onPress={tutup} accessibilityLabel="Tutup">
        <Ionicons name="close-outline" size={22} color={tinta} />
      </Pressable>

      <ScrollView
        contentContainerStyle={s.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={s.isi}>
          <View style={s.logo}>
            <Ionicons name="bag-handle" size={54} color={biru} />
          </View>

          <Text style={s.judul}>{daftar ? "Buat akun baru" : "Selamat datang kembali"}</Text>
          <Text style={s.sub}>{daftar ? "Daftar untuk mulai jual beli" : "Masuk untuk melanjutkan"}</Text>

          <View style={[s.kolom, fokus === "email" && s.kolomFokus]}>
            <Ionicons name="mail-outline" size={22} color={redup} />
            <TextInput
              style={s.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
              placeholderTextColor={redup}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              onFocus={() => setFokus("email")}
              onBlur={() => setFokus(null)}
            />
          </View>

          <View style={[s.kolom, fokus === "sandi" && s.kolomFokus]}>
            <Ionicons name="lock-closed-outline" size={22} color={redup} />
            <TextInput
              style={s.input}
              value={sandi}
              onChangeText={setSandi}
              placeholder="Kata sandi"
              placeholderTextColor={redup}
              secureTextEntry={!lihat}
              autoCapitalize="none"
              onFocus={() => setFokus("sandi")}
              onBlur={() => setFokus(null)}
              onSubmitEditing={kirim}
            />
            <Pressable onPress={() => setLihat(!lihat)} hitSlop={10} accessibilityLabel="Tampilkan kata sandi">
              <Ionicons name={lihat ? "eye-outline" : "eye-off-outline"} size={22} color={redup} />
            </Pressable>
          </View>

          {!daftar && (
            <Pressable onPress={lupa} style={s.lupa}>
              <Text style={s.lupaTeks}>Lupa kata sandi?</Text>
            </Pressable>
          )}

          {pesan && (
            <Text style={[s.pesan, pesan.sukses ? s.pesanOk : s.pesanErr]}>{pesan.teks}</Text>
          )}

          <Pressable
            style={({ pressed }) => [s.tombol, pressed && { backgroundColor: biruGelap }, memuat && { opacity: 0.8 }]}
            onPress={kirim}
            disabled={memuat}
          >
            <Text style={s.tombolTeks}>{daftar ? "Daftar" : "Masuk"}</Text>
            <View style={s.panah}>
              {memuat ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Ionicons name="arrow-forward" size={20} color="#fff" />
              )}
            </View>
          </Pressable>

          <View style={s.pemisah}>
            <View style={s.garisPemisah} />
            <Text style={s.pemisahTeks}>atau lanjutkan dengan</Text>
            <View style={s.garisPemisah} />
          </View>

          <View style={s.sosial}>
            <Pressable style={s.sosialTombol} onPress={sosial} accessibilityLabel="Google">
              <Ionicons name="logo-google" size={26} color="#ea4335" />
            </Pressable>
            <Pressable style={s.sosialTombol} onPress={sosial} accessibilityLabel="Discord">
              <Ionicons name="logo-discord" size={26} color="#5865f2" />
            </Pressable>
            <Pressable style={s.sosialTombol} onPress={sosial} accessibilityLabel="Facebook">
              <Ionicons name="logo-facebook" size={26} color="#1877f2" />
            </Pressable>
          </View>

          <Pressable
            onPress={() => { setMode(daftar ? "masuk" : "daftar"); setPesan(null); }}
            style={s.ganti}
          >
            <Text style={s.gantiTeks}>
              {daftar ? "Sudah punya akun? " : "Belum punya akun? "}
              <Text style={{ color: biru, fontWeight: "700" }}>{daftar ? "Masuk" : "Daftar"}</Text>
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  layar: { flex: 1, backgroundColor: latar, overflow: "hidden" },
  bulat: { position: "absolute", borderRadius: 999 },
  tutup: {
    position: "absolute", top: 18, right: 18, zIndex: 10,
    width: 44, height: 44, borderRadius: 14, backgroundColor: "#f3f6fe",
    borderWidth: 1, borderColor: garis, alignItems: "center", justifyContent: "center",
  },
  scroll: { flexGrow: 1, justifyContent: "center", padding: 24, paddingVertical: 56 },
  isi: { width: "100%", maxWidth: 420, alignSelf: "center" },
  logo: {
    alignSelf: "center", width: 120, height: 120, borderRadius: 36,
    backgroundColor: "#f3f6fe", borderWidth: 1, borderColor: "#fff",
    alignItems: "center", justifyContent: "center", marginBottom: 28,
    boxShadow: "0 12px 30px rgba(37, 99, 235, 0.18)",
  },
  judul: { fontSize: 32, fontWeight: "800", color: tinta, textAlign: "center" },
  sub: { fontSize: 15, color: redup, textAlign: "center", marginTop: 6, marginBottom: 30 },
  kolom: {
    flexDirection: "row", alignItems: "center", gap: 14,
    backgroundColor: kolom, borderWidth: 1.5, borderColor: garis,
    borderRadius: 20, paddingHorizontal: 20, marginBottom: 14,
  },
  kolomFokus: { borderColor: biru, backgroundColor: "#f3f6fe" },
  input: { flex: 1, paddingVertical: 18, fontSize: 16, color: tinta, outlineStyle: "none" } as any,
  lupa: { alignSelf: "flex-end", paddingVertical: 4, marginBottom: 16 },
  lupaTeks: { color: biru, fontWeight: "700", fontSize: 14 },
  pesan: { padding: 12, borderRadius: 12, marginBottom: 14, fontSize: 14 },
  pesanErr: { backgroundColor: "#fee2e2", color: "#b91c1c" },
  pesanOk: { backgroundColor: "#dcfce7", color: "#15803d" },
  tombol: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    backgroundColor: biru, borderRadius: 999, paddingVertical: 18, paddingHorizontal: 12,
    boxShadow: "0 10px 24px rgba(37, 99, 235, 0.35)",
  },
  tombolTeks: { color: "#fff", fontSize: 18, fontWeight: "700" },
  panah: {
    position: "absolute", right: 10, width: 42, height: 42, borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.22)", alignItems: "center", justifyContent: "center",
  },
  pemisah: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 28, marginBottom: 20 },
  garisPemisah: { flex: 1, height: 1, backgroundColor: garis },
  pemisahTeks: { color: redup, fontSize: 13 },
  sosial: { flexDirection: "row", justifyContent: "center", gap: 16 },
  sosialTombol: {
    width: 74, height: 74, borderRadius: 22, backgroundColor: kolom,
    borderWidth: 1, borderColor: garis, alignItems: "center", justifyContent: "center",
  },
  ganti: { marginTop: 28, alignItems: "center", paddingVertical: 6 },
  gantiTeks: { color: redup, fontSize: 15 },
});