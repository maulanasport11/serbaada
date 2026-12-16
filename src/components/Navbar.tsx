import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { warna } from "../lib/tema";

type Props = {
  email?: string | null;
  cari: string;
  onCari: (t: string) => void;
  onJual: () => void;
  onMasuk: () => void;
  onKeluar: () => void;
};

export default function Navbar({ email, cari, onCari, onJual, onMasuk, onKeluar }: Props) {
  return (
    <View style={s.bar}>
      <View style={s.isi}>
        <View style={s.atas}>
          <Text style={s.logo}>
            Serba<Text style={{ color: warna.utama }}>Ada</Text>
          </Text>
          <View style={s.baris}>
            {email ? (
              <>
                <View style={s.avatar}>
                  <Text style={s.avatarTeks}>{email[0].toUpperCase()}</Text>
                </View>
                <Pressable style={s.garis} onPress={onKeluar}>
                  <Text style={s.garisTeks}>Keluar</Text>
                </Pressable>
              </>
            ) : (
              <Pressable style={s.garis} onPress={onMasuk}>
                <Text style={s.garisTeks}>Masuk</Text>
              </Pressable>
            )}
            <Pressable style={s.utama} onPress={onJual}>
              <Text style={s.utamaTeks}>+ Jual</Text>
            </Pressable>
          </View>
        </View>
        <View style={s.cariWrap}>
          <Ionicons name="search-outline" size={18} color={warna.redup} style={s.cariIkon} />
          <TextInput
            style={s.cari}
            value={cari}
            onChangeText={onCari}
            placeholder="Cari barang atau kota..."
            placeholderTextColor={warna.redup}
          />
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  bar: {
    backgroundColor: warna.latar, borderBottomWidth: 1, borderBottomColor: warna.garis,
    paddingVertical: 12, paddingHorizontal: 16,
  },
  isi: { width: "100%", maxWidth: 1200, alignSelf: "center" },
  atas: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  logo: { fontSize: 24, fontWeight: "800", color: warna.teks },
  baris: { flexDirection: "row", alignItems: "center", gap: 8 },
  avatar: {
    width: 34, height: 34, borderRadius: 17, backgroundColor: warna.utamaMuda,
    alignItems: "center", justifyContent: "center",
  },
  avatarTeks: { color: warna.utama, fontWeight: "700" },
  garis: {
    borderWidth: 1, borderColor: warna.garis, backgroundColor: warna.kartu,
    paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999,
  },
  garisTeks: { color: warna.teks, fontWeight: "600" },
  utama: { backgroundColor: warna.utama, paddingVertical: 9, paddingHorizontal: 16, borderRadius: 999 },
  utamaTeks: { color: "#fff", fontWeight: "700" },
  cariWrap: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: warna.kartu, borderWidth: 1, borderColor: warna.garis,
    borderRadius: 12, paddingHorizontal: 14,
  },
  cariIkon: { marginRight: 8 },
  cari: { flex: 1, paddingVertical: 11, color: warna.teks },
});
