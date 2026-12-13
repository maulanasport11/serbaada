import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator, Alert, FlatList, Linking, Platform, Pressable,
  RefreshControl, StyleSheet, Text, View,
} from "react-native";
import { supabase } from "../lib/supabase";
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
  const [data, setData] = useState<Produk[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [pesan, setPesan] = useState("");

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

  const hapus = (p: Produk) =>
    konfirmasi(`Hapus ${p.nama}?`, async () => {
      const { error } = await supabase.from("produk").delete().eq("id", p.id);
      if (error) setPesan("Gagal menghapus: " + error.message);
      else muat();
    });

  const keluar = async () => {
    await supabase.auth.signOut();
  };

  const hubungi = (p: Produk) => {
    const teks = encodeURIComponent(`Halo, saya tertarik dengan ${p.nama} di SerbaAda.`);
    Linking.openURL(`https://wa.me/${p.no_whatsapp}?text=${teks}`);
  };

  const idSaya = sesi?.user.id;

  return (
    <FlatList
      style={s.layar}
      contentContainerStyle={{ padding: 16 }}
      data={data}
      keyExtractor={(item) => String(item.id)}
      refreshControl={<RefreshControl refreshing={memuat} onRefresh={muat} />}
      ListHeaderComponent={
        <View style={{ marginBottom: 12 }}>
          <Text style={s.judul}>🛒 SerbaAda</Text>
          <Text style={s.sub}>Jual beli barang mudah, cepat, dan aman</Text>

          {sesi ? (
            <Text style={s.akun}>Masuk sebagai {sesi.user.email}</Text>
          ) : (
            <Text style={s.akun}>Kamu belum masuk (hanya bisa melihat barang)</Text>
          )}

          <View style={s.baris}>
            <Pressable
              style={s.tombolJual}
              onPress={() => router.push(sesi ? "/form" : "/masuk")}
            >
              <Text style={s.teksTombol}>+ Jual Barang</Text>
            </Pressable>
            {sesi ? (
              <Pressable style={[s.tombol, s.abu]} onPress={keluar}>
                <Text style={s.teksTombol}>Keluar</Text>
              </Pressable>
            ) : (
              <Pressable style={s.tombol} onPress={() => router.push("/masuk")}>
                <Text style={s.teksTombol}>Masuk / Daftar</Text>
              </Pressable>
            )}
          </View>

          {pesan !== "" && <Text style={s.pesan}>{pesan}</Text>}
          {memuat && <ActivityIndicator style={{ marginTop: 12 }} />}
        </View>
      }
      ListEmptyComponent={
        !memuat && pesan === "" ? <Text>Belum ada barang dijual.</Text> : null
      }
      renderItem={({ item }) => (
        <View style={s.kartu}>
          <Text style={s.nama}>{item.nama}</Text>
          <Text style={s.harga}>{rupiah(item.harga)}</Text>
          {item.deskripsi ? <Text style={s.desk}>{item.deskripsi}</Text> : null}
          <Text style={s.info}>
            {item.kategori} · {item.kondisi} · {item.kota}
          </Text>
          <Text style={s.info}>Penjual: {item.nama_penjual}</Text>

          <View style={s.baris}>
            <Pressable style={[s.tombol, s.hijau]} onPress={() => hubungi(item)}>
              <Text style={s.teksTombol}>Hubungi Penjual</Text>
            </Pressable>
            {idSaya && item.user_id === idSaya && (
              <>
                <Pressable
                  style={s.tombol}
                  onPress={() =>
                    router.push({ pathname: "/form", params: { id: String(item.id) } })
                  }
                >
                  <Text style={s.teksTombol}>Ubah</Text>
                </Pressable>
                <Pressable style={[s.tombol, s.merah]} onPress={() => hapus(item)}>
                  <Text style={s.teksTombol}>Hapus</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      )}
    />
  );
}

const s = StyleSheet.create({
  layar: { flex: 1, backgroundColor: "#f3f6fb" },
  judul: { fontSize: 26, fontWeight: "bold", color: "#0f3d73" },
  sub: { color: "#5b6b80", marginBottom: 6 },
  akun: { color: "#3b4a5c", marginBottom: 6 },
  pesan: { backgroundColor: "#fde2e1", padding: 8, borderRadius: 6, marginTop: 8 },
  kartu: {
    backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: "#dde5f0",
  },
  nama: { fontSize: 18, fontWeight: "bold", color: "#0f3d73" },
  harga: { fontSize: 16, fontWeight: "bold", color: "#1a8f4c", marginVertical: 4 },
  desk: { color: "#3b4a5c", marginBottom: 4 },
  info: { color: "#6b7a8d", fontSize: 13 },
  baris: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  tombol: {
    backgroundColor: "#0f3d73", paddingVertical: 8,
    paddingHorizontal: 14, borderRadius: 8,
  },
  tombolJual: {
    backgroundColor: "#1a8f4c", paddingVertical: 8,
    paddingHorizontal: 14, borderRadius: 8,
  },
  hijau: { backgroundColor: "#1a8f4c" },
  abu: { backgroundColor: "#7a8794" },
  merah: { backgroundColor: "#b3261e" },
  teksTombol: { color: "#fff", fontWeight: "600" },
});