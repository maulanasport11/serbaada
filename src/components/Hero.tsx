import { Pressable, StyleSheet, Text, View } from "react-native";
import { warna } from "../lib/tema";

type Props = { jumlah: number; kota: number; onJual: () => void };

export default function Hero({ jumlah, kota, onJual }: Props) {
  return (
    <View style={s.kotak}>
      <Text style={s.label}>MARKETPLACE LOKAL</Text>
      <Text style={s.judul}>Jual beli barang{"\n"}mudah, cepat, dan aman</Text>
      <Text style={s.sub}>
        Temukan barang impianmu atau jual yang sudah tidak terpakai dalam satu tempat.
      </Text>
      <Pressable style={s.tombol} onPress={onJual}>
        <Text style={s.tombolTeks}>Mulai Jualan</Text>
      </Pressable>
      <View style={s.statBaris}>
        <View style={s.stat}>
          <Text style={s.angka}>{jumlah}</Text>
          <Text style={s.statLabel}>Barang</Text>
        </View>
        <View style={s.stat}>
          <Text style={s.angka}>{kota}</Text>
          <Text style={s.statLabel}>Kota</Text>
        </View>
        <View style={s.stat}>
          <Text style={s.angka}>100%</Text>
          <Text style={s.statLabel}>Gratis</Text>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  kotak: { backgroundColor: warna.gelap, borderRadius: 24, padding: 24, margin: 6, overflow: "hidden" },
  label: { color: warna.aksen, fontWeight: "800", letterSpacing: 1.5, fontSize: 12 },
  judul: { color: "#fff", fontSize: 30, fontWeight: "800", marginTop: 8, lineHeight: 38 },
  sub: { color: "#c7d2fe", marginTop: 10, fontSize: 15, maxWidth: 520 },
  tombol: {
    backgroundColor: warna.aksen, alignSelf: "flex-start", paddingVertical: 12,
    paddingHorizontal: 22, borderRadius: 999, marginTop: 16,
  },
  tombolTeks: { color: warna.gelap, fontWeight: "800" },
  statBaris: { flexDirection: "row", gap: 28, marginTop: 22 },
  stat: {},
  angka: { color: "#fff", fontSize: 22, fontWeight: "800" },
  statLabel: { color: "#a5b4fc", fontSize: 12 },
});