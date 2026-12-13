import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { supabase } from "../lib/supabase";

export default function Masuk() {
  const [daftar, setDaftar] = useState(false);
  const [email, setEmail] = useState("");
  const [sandi, setSandi] = useState("");
  const [pesan, setPesan] = useState("");
  const [proses, setProses] = useState(false);

  const kirim = async () => {
    if (!email.trim() || sandi.length < 6) {
      setPesan("Isi email dan password (minimal 6 karakter).");
      return;
    }
    setProses(true);
    setPesan("");
    if (daftar) {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: sandi,
      });
      setProses(false);
      if (error) return setPesan(error.message);
      if (!data.session) {
        return setPesan("Akun dibuat. Cek email untuk konfirmasi, lalu masuk.");
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: sandi,
      });
      setProses(false);
      if (error) return setPesan(error.message);
    }
    router.replace("/");
  };

  return (
    <View style={s.layar}>
      <Text style={s.judul}>{daftar ? "Daftar Akun" : "Masuk"}</Text>
      {pesan !== "" && <Text style={s.pesan}>{pesan}</Text>}

      <TextInput style={s.input} placeholder="Email" value={email}
        onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <TextInput style={s.input} placeholder="Password (min. 6 karakter)" value={sandi}
        onChangeText={setSandi} secureTextEntry />

      <Pressable style={s.tombol} onPress={kirim} disabled={proses}>
        <Text style={s.teksTombol}>
          {proses ? "Memproses..." : daftar ? "Daftar" : "Masuk"}
        </Text>
      </Pressable>

      <Pressable onPress={() => { setDaftar(!daftar); setPesan(""); }}>
        <Text style={s.tautan}>
          {daftar ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar"}
        </Text>
      </Pressable>
      <Pressable onPress={() => router.replace("/")}>
        <Text style={s.tautan}>Kembali ke katalog</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  layar: { flex: 1, backgroundColor: "#f3f6fb", padding: 16 },
  judul: { fontSize: 24, fontWeight: "bold", color: "#0f3d73", marginBottom: 12 },
  pesan: { backgroundColor: "#fff3cd", padding: 8, borderRadius: 6, marginBottom: 8 },
  input: {
    borderWidth: 1, borderColor: "#c5d1e0", borderRadius: 8,
    padding: 10, backgroundColor: "#fff", marginBottom: 10,
  },
  tombol: {
    backgroundColor: "#0f3d73", padding: 12, borderRadius: 8,
    alignItems: "center", marginTop: 4,
  },
  teksTombol: { color: "#fff", fontWeight: "600" },
  tautan: { color: "#0f3d73", marginTop: 14, textAlign: "center" },
});