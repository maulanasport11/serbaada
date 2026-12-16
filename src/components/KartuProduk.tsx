import { Ionicons } from "@expo/vector-icons";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { rupiah } from "../lib/format";
import { palet, warna } from "../lib/tema";

export type Produk = {
  id: number;
  nama: string;
  deskripsi: string | null;
  harga: number;
  kategori: string;
  kondisi: string;
  kota: string;
  nama_penjual: string;
  no_whatsapp: string;
  foto_url: string | null;
  user_id: string | null;
};

type Props = {
  item: Produk;
  milikku: boolean;
  onHubungi: () => void;
  onUbah: () => void;
  onHapus: () => void;
};

export default function KartuProduk({ item, milikku, onHubungi, onUbah, onHapus }: Props) {
  const w = palet[item.id % palet.length];
  const bekas = item.kondisi === "Bekas";
  return (
    <View style={s.kartu}>
      <View style={[s.gambar, { backgroundColor: w.bg }]}>
        <Text style={[s.huruf, { color: w.fg }]}>{item.nama.charAt(0).toUpperCase()}</Text>
        {item.foto_url ? (
          <Image source={{ uri: item.foto_url }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        ) : null}
        <View style={[s.badge, { backgroundColor: bekas ? "#fef3c7" : warna.hijauMuda }]}>
          <Text style={[s.badgeTeks, { color: bekas ? "#b45309" : warna.hijau }]}>{item.kondisi}</Text>
        </View>
      </View>

      <View style={{ padding: 14 }}>
        <Text style={s.kat}>{item.kategori.toUpperCase()}</Text>
        <Text style={s.nama} numberOfLines={2}>{item.nama}</Text>
        <Text style={s.harga}>{rupiah(item.harga)}</Text>
        {item.deskripsi ? <Text style={s.desk} numberOfLines={2}>{item.deskripsi}</Text> : null}

        <View style={s.infoBaris}>
          <Ionicons name="location-outline" size={13} color={warna.redup} />
          <Text style={s.info}>{item.kota}</Text>
          <Ionicons name="person-outline" size={13} color={warna.redup} style={{ marginLeft: 10 }} />
          <Text style={s.info}>{item.nama_penjual}</Text>
        </View>

        <Pressable style={s.wa} onPress={onHubungi}>
          <Ionicons name="logo-whatsapp" size={16} color="#fff" style={{ marginRight: 6 }} />
          <Text style={s.waTeks}>Chat WhatsApp</Text>
        </Pressable>

        {milikku && (
          <View style={s.aksi}>
            <Pressable style={[s.kecil, { backgroundColor: warna.utamaMuda }]} onPress={onUbah}>
              <Text style={{ color: warna.utama, fontWeight: "600" }}>Ubah</Text>
            </Pressable>
            <Pressable style={[s.kecil, { backgroundColor: warna.merahMuda }]} onPress={onHapus}>
              <Text style={{ color: warna.merah, fontWeight: "600" }}>Hapus</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  kartu: {
    backgroundColor: warna.kartu, borderRadius: 16, overflow: "hidden",
    borderWidth: 1, borderColor: warna.garis,
    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.06)",
  },
  gambar: { height: 170, alignItems: "center", justifyContent: "center" },
  huruf: { fontSize: 56, fontWeight: "800" },
  badge: { position: "absolute", top: 10, left: 10, paddingVertical: 3, paddingHorizontal: 10, borderRadius: 999 },
  badgeTeks: { fontSize: 12, fontWeight: "700" },
  kat: { fontSize: 11, fontWeight: "700", color: warna.utama, letterSpacing: 0.5 },
  nama: { fontSize: 17, fontWeight: "700", color: warna.teks, marginTop: 2 },
  harga: { fontSize: 19, fontWeight: "800", color: warna.teks, marginVertical: 4 },
  desk: { color: warna.redup, marginBottom: 6 },
  infoBaris: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  info: { color: warna.redup, fontSize: 13, marginLeft: 4 },
  wa: { flexDirection: "row", backgroundColor: warna.hijau, paddingVertical: 10, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  waTeks: { color: "#fff", fontWeight: "700" },
  aksi: { flexDirection: "row", gap: 8, marginTop: 8 },
  kecil: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: "center" },
});