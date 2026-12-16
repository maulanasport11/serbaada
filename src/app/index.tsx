import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator, Alert, FlatList, Linking, Platform, Pressable,
  RefreshControl, ScrollView, StyleSheet, Text, View, useWindowDimensions,
} from "react-native";
import Hero from "../components/Hero";
import KartuProduk, { Produk } from "../components/KartuProduk";
import Navbar from "../components/Navbar";
import { supabase } from "../lib/supabase";
import { ikonKategori, warna } from "../lib/tema";
import { useSesi } from "../lib/useSesi";

const URUTAN = ["Terbaru", "Termurah", "Termahal"] as const;
const KONDISI = ["Semua", "Baru", "Bekas"] as const;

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

function Pil({ teks, aktif, onPress }: { teks: string; aktif: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[s.pil, aktif && s.pilAktif]}>
      <Text style={[s.pilTeks, aktif && s.pilTeksAktif]}>{teks}</Text>
    </Pressable>
  );
}

export default function Index() {
  const { sesi } = useSesi();
  const { width } = useWindowDimensions();
  const [data, setData] = useState<Produk[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [pesan, setPesan] = useState("");
  const [cari, setCari] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [kondisi, setKondisi] = useState<(typeof KONDISI)[number]>("Semua");
  const [urut, setUrut] = useState<(typeof URUTAN)[number]>("Terbaru");

  const lebar = Math.min(width, 1200);
  const kolom = lebar >= 960 ? 4 : lebar >= 700 ? 3 : lebar >= 460 ? 2 : 1;

  const muat = useCallback(async () => {
    setMemuat(true);
    setPesan("");
    const { data, error } = await supabase
      .from("produk").select("*").order("id", { ascending: false });
    if (error) setPesan("Gagal memuat: " + error.message);
    else setData(data as Produk[]);
    setMemuat(false);
  }, []);

  useFocusEffect(useCallback(() => { muat(); }, [muat]));

  const kategoriList = useMemo(
    () => Array.from(new Set(data.map((p) => p.kategori.trim().toLowerCase()))),
    [data]
  );
  const jumlahKota = useMemo(
    () => new Set(data.map((p) => p.kota.trim().toLowerCase())).size,
    [data]
  );

  const tampil = useMemo(() => {
    const kata = cari.trim().toLowerCase();
    const hasil = data.filter((p) => {
      const okKat = kategori === "Semua" || p.kategori.trim().toLowerCase() === kategori;
      const okKon = kondisi === "Semua" || p.kondisi === kondisi;
      const okCari =
        kata === "" || p.nama.toLowerCase().includes(kata) || p.kota.toLowerCase().includes(kata);
      return okKat && okKon && okCari;
    });
    if (urut === "Termurah") hasil.sort((a, b) => a.harga - b.harga);
    if (urut === "Termahal") hasil.sort((a, b) => b.harga - a.harga);
    return hasil;
  }, [data, cari, kategori, kondisi, urut]);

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

  const jual = () => router.push(sesi ? "/form" : "/masuk");
  const idSaya = sesi?.user.id;

  const kepala = (
    <View>
      <Hero jumlah={data.length} kota={jumlahKota} onJual={jual} />

      <Text style={s.judulBagian}>Kategori</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingHorizontal: 6 }}>
        <Pressable
          onPress={() => setKategori("Semua")}
          style={[s.kat, kategori === "Semua" && s.katAktif]}
        >
          <Ionicons
            name="sparkles-outline"
            size={24}
            color={kategori === "Semua" ? warna.utama : warna.redup}
          />
          <Text style={[s.katTeks, kategori === "Semua" && { color: warna.utama }]}>Semua</Text>
        </Pressable>
        {kategoriList.map((k) => (
          <Pressable
            key={k}
            onPress={() => setKategori(k)}
            style={[s.kat, kategori === k && s.katAktif]}
          >
            <Ionicons
              name={ikonKategori(k) as any}
              size={24}
              color={kategori === k ? warna.utama : warna.redup}
            />
            <Text style={[s.katTeks, kategori === k && { color: warna.utama }]}>
              {k.charAt(0).toUpperCase() + k.slice(1)}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={s.filter}>
        <Text style={s.filterLabel}>Kondisi</Text>
        <View style={s.barisPil}>
          {KONDISI.map((k) => (
            <Pil key={k} teks={k} aktif={kondisi === k} onPress={() => setKondisi(k)} />
          ))}
        </View>
        <Text style={s.filterLabel}>Urutkan</Text>
        <View style={s.barisPil}>
          {URUTAN.map((u) => (
            <Pil key={u} teks={u} aktif={urut === u} onPress={() => setUrut(u)} />
          ))}
        </View>
      </View>

      <View style={s.judulBaris}>
        <Text style={s.judulBagian}>Semua Barang</Text>
        <Text style={s.jumlah}>{tampil.length} ditemukan</Text>
      </View>
      {pesan !== "" && <Text style={s.pesan}>{pesan}</Text>}
      {memuat && data.length === 0 && <ActivityIndicator style={{ marginTop: 16 }} />}
    </View>
  );

  return (
    <View style={s.layar}>
      <Navbar
        email={sesi?.user.email}
        cari={cari}
        onCari={setCari}
        onJual={jual}
        onMasuk={() => router.push("/masuk")}
        onKeluar={() => supabase.auth.signOut()}
      />

      <FlatList
        key={kolom}
        numColumns={kolom}
        data={tampil}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ width: "100%", maxWidth: 1200, alignSelf: "center", padding: 10 }}
        refreshControl={<RefreshControl refreshing={memuat} onRefresh={muat} />}
        ListHeaderComponent={kepala}
        ListEmptyComponent={
          !memuat && pesan === "" ? (
            <View style={s.kosong}>
              <Ionicons name="bag-outline" size={40} color={warna.redup} />
              <Text style={s.kosongJudul}>Belum ada barang</Text>
              <Text style={s.kosongSub}>Coba filter lain, atau jadi yang pertama berjualan.</Text>
            </View>
          ) : undefined
        }
        ListFooterComponent={
          <View style={s.footer}>
            <Text style={s.footerLogo}>
              Serba<Text style={{ color: warna.utama }}>Ada</Text>
            </Text>
            <Text style={s.footerTeks}>
              Platform jual beli online yang mudah, cepat, dan aman.
            </Text>
            <Text style={s.footerKecil}>© 2026 SerbaAda</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={{ width: `${100 / kolom}%`, padding: 6 }}>
            <KartuProduk
              item={item}
              milikku={!!idSaya && item.user_id === idSaya}
              onHubungi={() => hubungi(item)}
              onUbah={() => router.push({ pathname: "/form", params: { id: String(item.id) } })}
              onHapus={() => hapus(item)}
            />
          </View>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  layar: { flex: 1, backgroundColor: warna.latar },
  judulBagian: { fontSize: 20, fontWeight: "800", color: warna.teks, marginTop: 22, marginBottom: 10, paddingHorizontal: 6 },
  judulBaris: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  jumlah: { color: warna.redup, paddingHorizontal: 6, marginBottom: 10 },
  kat: {
    width: 92, paddingVertical: 12, marginRight: 10, borderRadius: 16, alignItems: "center",
    backgroundColor: warna.kartu, borderWidth: 1, borderColor: warna.garis,
  },
  katAktif: { borderColor: warna.utama, backgroundColor: warna.utamaMuda },
  katTeks: { marginTop: 4, fontSize: 12, fontWeight: "700", color: warna.teks },
  filter: {
    backgroundColor: warna.kartu, borderRadius: 16, padding: 14, margin: 6,
    borderWidth: 1, borderColor: warna.garis,
  },
  filterLabel: { fontSize: 12, fontWeight: "700", color: warna.redup, marginBottom: 6, marginTop: 4 },
  barisPil: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 },
  pil: {
    paddingVertical: 7, paddingHorizontal: 14, borderRadius: 999,
    backgroundColor: warna.latar, borderWidth: 1, borderColor: warna.garis,
  },
  pilAktif: { backgroundColor: warna.utama, borderColor: warna.utama },
  pilTeks: { color: warna.teks, fontWeight: "600" },
  pilTeksAktif: { color: "#fff" },
  pesan: { backgroundColor: warna.merahMuda, color: warna.merah, padding: 10, borderRadius: 8, margin: 6 },
  kosong: { alignItems: "center", paddingVertical: 60 },
  kosongJudul: { fontSize: 18, fontWeight: "700", color: warna.teks, marginTop: 8 },
  kosongSub: { color: warna.redup, marginTop: 4, textAlign: "center" },
  footer: { alignItems: "center", paddingVertical: 36, marginTop: 20, borderTopWidth: 1, borderTopColor: warna.garis },
  footerLogo: { fontSize: 20, fontWeight: "800", color: warna.teks },
  footerTeks: { color: warna.redup, marginTop: 6, textAlign: "center" },
  footerKecil: { color: warna.redup, marginTop: 10, fontSize: 12 },
});