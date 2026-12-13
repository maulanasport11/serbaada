import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator, Alert, FlatList, Image, Linking, Platform, Pressable,
  RefreshControl, ScrollView, StyleSheet, Text, TextInput, View,
  useWindowDimensions,
} from "react-native";
import { supabase } from "../lib/supabase";
import { palet, warna } from "../lib/tema";
import { useSesi } from "../lib/useSesi";

type Produk = {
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

function rupiah(n: number) {
  return "Rp " + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// Alert.alert tidak menampilkan tombol di web, jadi dibedakan per platform
function konfirmasi(pesan: string, onYa: () => void) {
  if (Platform.OS === "web") {
    if (window.confirm(pesan)) onYa();
  } else {
    Alert.alert("Konfirmasi", pesan, [
      { text: "Batal", style: "cancel" },
      { text: "Hapus", style: "destructive", onPress: onYa },
    ]);
  }
}

export default function Index() {
  const { sesi } = useSesi();
  const { width } = useWindowDimensions();
  const [data, setData] = useState<Produk[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [pesan, setPesan] = useState("");
  const [cari, setCari] = useState("");
  const [kategori, setKategori] = useState("Semua");

  const lebar = Math.min(width, 1200);
  const kolom = lebar >= 960 ? 4 : lebar >= 700 ? 3 : lebar >= 460 ? 2 : 1;

  const muat = useCallback(async () => {
    setMemuat(true);
    setPesan("");
    const { data, error } = await supabase
      .from("produk")
      .select("*")
      .order("id", { ascending: false });
    if (error) setPesan("Gagal memuat: " + error.message);
    else setData(data as Produk[]);
    setMemuat(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      muat();
    }, [muat])
  );

  const daftarKategori = useMemo(
    () => ["Semua", ...Array.from(new Set(data.map((p) => p.kategori.trim().toLowerCase())))],
    [data]
  );

  const tampil = useMemo(() => {
    const kata = cari.trim().toLowerCase();
    return data.filter((p) => {
      const cocokKat = kategori === "Semua" || p.kategori.trim().toLowerCase() === kategori;
      const cocokCari =
        kata === "" ||
        p.nama.toLowerCase().includes(kata) ||
        p.kota.toLowerCase().includes(kata);
      return cocokKat && cocokCari;
    });
  }, [data, cari, kategori]);

  const hapus = (p: Produk) =>
    konfirmasi(`Hapus ${p.nama}?`, async () => {
      const { error } = await supabase.from("produk").delete().eq("id", p.id);
      if (error) setPesan("Gagal menghapus: " + error.message);
      else muat();
    });

  const hubungi = (p: Produk) => {
    const teks = encodeURIComponent(`Halo, saya tertarik dengan ${p.nama} di SerbaAda.`);
    Linking.openURL(`https://wa.me/${p.no_whatsapp}?text=${teks}`);
  };

  const idSaya = sesi?.user.id;
  const inisial = sesi?.user.email?.[0]?.toUpperCase() ?? "?";

  return (
    <View style={s.layar}>
      {/* BAR ATAS */}
      <View style={s.bar}>
        <View style={[s.barIsi, { maxWidth: 1200 }]}>
          <View style={s.barAtas}>
            <Text style={s.logo}>
              Serba<Text style={{ color: warna.utama }}>Ada</Text>
            </Text>
            <View style={s.baris}>
              {sesi ? (
                <>
                  <View style={s.avatar}>
                    <Text style={s.avatarTeks}>{inisial}</Text>
                  </View>
                  <Pressable style={s.tombolGaris} onPress={() => supabase.auth.signOut()}>
                    <Text style={s.tombolGarisTeks}>Keluar</Text>
                  </Pressable>
                </>
              ) : (
                <Pressable style={s.tombolGaris} onPress={() => router.push("/masuk")}>
                  <Text style={s.tombolGarisTeks}>Masuk / Daftar</Text>
                </Pressable>
              )}
              <Pressable
                style={s.tombolUtama}
                onPress={() => router.push(sesi ? "/form" : "/masuk")}
              >
                <Text style={s.tombolUtamaTeks}>+ Jual</Text>
              </Pressable>
            </View>
          </View>

          <TextInput
            style={s.cari}
            value={cari}
            onChangeText={setCari}
            placeholder="Cari barang atau kota..."
            placeholderTextColor={warna.redup}
          />

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
            {daftarKategori.map((k) => (
              <Pressable
                key={k}
                onPress={() => setKategori(k)}
                style={[s.chip, kategori === k && s.chipAktif]}
              >
                <Text style={[s.chipTeks, kategori === k && s.chipTeksAktif]}>
                  {k === "Semua" ? "Semua" : k.charAt(0).toUpperCase() + k.slice(1)}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>

      {/* DAFTAR BARANG */}
      <FlatList
        key={kolom}
        numColumns={kolom}
        data={tampil}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{
          width: "100%", maxWidth: 1200, alignSelf: "center", padding: 10,
        }}
        refreshControl={<RefreshControl refreshing={memuat} onRefresh={muat} />}
        ListHeaderComponent={
          <View style={{ paddingHorizontal: 6, paddingVertical: 10 }}>
            <Text style={s.sapa}>Jual beli barang mudah, cepat, dan aman</Text>
            <Text style={s.jumlah}>{tampil.length} barang ditemukan</Text>
            {pesan !== "" && <Text style={s.pesan}>{pesan}</Text>}
            {memuat && data.length === 0 && <ActivityIndicator style={{ marginTop: 16 }} />}
          </View>
        }
        ListEmptyComponent={
          !memuat && pesan === "" ? (
            <View style={s.kosong}>
              <Text style={{ fontSize: 40 }}>🛍️</Text>
              <Text style={s.kosongJudul}>Belum ada barang</Text>
              <Text style={s.kosongSub}>Coba kata kunci lain, atau jadi yang pertama berjualan.</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => {
          const w = palet[item.id % palet.length];
          const bekas = item.kondisi === "Bekas";
          const milikku = !!idSaya && item.user_id === idSaya;
          return (
            <View style={{ width: `${100 / kolom}%`, padding: 6 }}>
              <View style={s.kartu}>
                <View style={[s.gambar, { backgroundColor: w.bg }]}>
                  <Text style={[s.huruf, { color: w.fg }]}>
                    {item.nama.charAt(0).toUpperCase()}
                  </Text>
                  {item.foto_url ? (
                    <Image
                      source={{ uri: item.foto_url }}
                      style={StyleSheet.absoluteFill}
                      resizeMode="cover"
                    />
                  ) : null}
                  <View style={[s.badge, bekas ? s.badgeBekas : s.badgeBaru]}>
                    <Text style={[s.badgeTeks, { color: bekas ? "#b45309" : warna.hijau }]}>
                      {item.kondisi}
                    </Text>
                  </View>
                </View>

                <View style={{ padding: 14 }}>
                  <Text style={s.kat}>{item.kategori.toUpperCase()}</Text>
                  <Text style={s.nama} numberOfLines={2}>{item.nama}</Text>
                  <Text style={s.harga}>{rupiah(item.harga)}</Text>
                  {item.deskripsi ? (
                    <Text style={s.desk} numberOfLines={2}>{item.deskripsi}</Text>
                  ) : null}
                  <Text style={s.info}>📍 {item.kota}  ·  👤 {item.nama_penjual}</Text>

                  <Pressable style={s.wa} onPress={() => hubungi(item)}>
                    <Text style={s.waTeks}>Chat WhatsApp</Text>
                  </Pressable>

                  {milikku && (
                    <View style={[s.baris, { marginTop: 8 }]}>
                      <Pressable
                        style={[s.kecil, { backgroundColor: warna.utamaMuda }]}
                        onPress={() =>
                          router.push({ pathname: "/form", params: { id: String(item.id) } })
                        }
                      >
                        <Text style={{ color: warna.utama, fontWeight: "600" }}>Ubah</Text>
                      </Pressable>
                      <Pressable
                        style={[s.kecil, { backgroundColor: warna.merahMuda }]}
                        onPress={() => hapus(item)}
                      >
                        <Text style={{ color: warna.merah, fontWeight: "600" }}>Hapus</Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  layar: { flex: 1, backgroundColor: warna.latar },
  bar: {
    backgroundColor: warna.kartu, borderBottomWidth: 1, borderBottomColor: warna.garis,
    paddingVertical: 12, paddingHorizontal: 16,
  },
  barIsi: { width: "100%", alignSelf: "center" },
  barAtas: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  logo: { fontSize: 24, fontWeight: "800", color: warna.teks },
  baris: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  avatar: {
    width: 34, height: 34, borderRadius: 17, backgroundColor: warna.utamaMuda,
    alignItems: "center", justifyContent: "center",
  },
  avatarTeks: { color: warna.utama, fontWeight: "700" },
  tombolUtama: { backgroundColor: warna.utama, paddingVertical: 9, paddingHorizontal: 16, borderRadius: 999 },
  tombolUtamaTeks: { color: "#fff", fontWeight: "700" },
  tombolGaris: {
    borderWidth: 1, borderColor: warna.garis, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999,
  },
  tombolGarisTeks: { color: warna.teks, fontWeight: "600" },
  cari: {
    backgroundColor: warna.latar, borderWidth: 1, borderColor: warna.garis,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, color: warna.teks,
  },
  chip: {
    paddingVertical: 7, paddingHorizontal: 14, borderRadius: 999, marginRight: 8,
    backgroundColor: warna.latar, borderWidth: 1, borderColor: warna.garis,
  },
  chipAktif: { backgroundColor: warna.utama, borderColor: warna.utama },
  chipTeks: { color: warna.teks, fontWeight: "600" },
  chipTeksAktif: { color: "#fff" },
  sapa: { fontSize: 16, fontWeight: "700", color: warna.teks },
  jumlah: { color: warna.redup, marginTop: 2 },
  pesan: { backgroundColor: warna.merahMuda, color: warna.merah, padding: 10, borderRadius: 8, marginTop: 8 },
  kartu: {
    backgroundColor: warna.kartu, borderRadius: 16, overflow: "hidden",
    borderWidth: 1, borderColor: warna.garis,
    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.06)",
  },
  gambar: { height: 170, alignItems: "center", justifyContent: "center" },
  huruf: { fontSize: 56, fontWeight: "800" },
  badge: { position: "absolute", top: 10, left: 10, paddingVertical: 3, paddingHorizontal: 10, borderRadius: 999 },
  badgeBaru: { backgroundColor: warna.hijauMuda },
  badgeBekas: { backgroundColor: "#fef3c7" },
  badgeTeks: { fontSize: 12, fontWeight: "700" },
  kat: { fontSize: 11, fontWeight: "700", color: warna.utama, letterSpacing: 0.5 },
  nama: { fontSize: 17, fontWeight: "700", color: warna.teks, marginTop: 2 },
  harga: { fontSize: 19, fontWeight: "800", color: warna.teks, marginVertical: 4 },
  desk: { color: warna.redup, marginBottom: 6 },
  info: { color: warna.redup, fontSize: 13, marginBottom: 12 },
  wa: { backgroundColor: warna.hijau, paddingVertical: 10, borderRadius: 10, alignItems: "center" },
  waTeks: { color: "#fff", fontWeight: "700" },
  kecil: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: "center" },
  kosong: { alignItems: "center", paddingVertical: 60 },
  kosongJudul: { fontSize: 18, fontWeight: "700", color: warna.teks, marginTop: 8 },
  kosongSub: { color: warna.redup, marginTop: 4, textAlign: "center" },
});