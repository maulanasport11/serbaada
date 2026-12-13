import { useSesi } from "@/lib/useSesi";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator, Pressable, ScrollView,
    StyleSheet, Text, TextInput, View,
} from "react-native";
import { supabase } from "../lib/supabase";

export default function Form() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editId = id ? Number(id) : null;
    const { sesi, siap } = useSesi();
  useEffect(() => {
    if (siap && !sesi) router.replace("/masuk");
  }, [siap, sesi]);

  const [nama, setNama] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [harga, setHarga] = useState("");
  const [kategori, setKategori] = useState("");
  const [kondisi, setKondisi] = useState<"Baru" | "Bekas">("Baru");
  const [kota, setKota] = useState("");
  const [penjual, setPenjual] = useState("");
  const [wa, setWa] = useState("");
  const [pesan, setPesan] = useState("");
  const [memuat, setMemuat] = useState(editId !== null);
  const [menyimpan, setMenyimpan] = useState(false);

  // Mode ubah: ambil data lama
  useEffect(() => {
    if (editId === null) return;
    (async () => {
      const { data, error } = await supabase
        .from("produk").select("*").eq("id", editId).single();
      if (error || !data) {
        setPesan("Gagal memuat data: " + (error?.message ?? "tidak ditemukan"));
      } else {
        setNama(data.nama);
        setDeskripsi(data.deskripsi ?? "");
        setHarga(String(data.harga));
        setKategori(data.kategori);
        setKondisi(data.kondisi === "Bekas" ? "Bekas" : "Baru");
        setKota(data.kota);
        setPenjual(data.nama_penjual);
        setWa(data.no_whatsapp);
      }
      setMemuat(false);
    })();
  }, [editId]);

  const simpan = async () => {
    const angka = Number(harga);
    if (
      !nama.trim() || !kategori.trim() || !kota.trim() ||
      !penjual.trim() || !wa.trim() || !harga.trim() ||
      Number.isNaN(angka) || angka < 0
    ) {
      setPesan("Nama, harga (angka), kategori, kota, nama penjual, dan WhatsApp wajib diisi.");
      return;
    }
    setMenyimpan(true);
    const isi = {
      nama: nama.trim(),
      deskripsi: deskripsi.trim() || null,
      harga: angka,
      kategori: kategori.trim(),
      kondisi,
      kota: kota.trim(),
      nama_penjual: penjual.trim(),
      no_whatsapp: wa.trim(),
    };
    const { error } =
      editId === null
        ? await supabase.from("produk").insert(isi)
        : await supabase.from("produk").update(isi).eq("id", editId);
    setMenyimpan(false);
    if (error) {
      setPesan("Gagal menyimpan: " + error.message);
      return;
    }
    router.replace("/");
  };

  if (memuat) return <ActivityIndicator style={{ marginTop: 40 }} />;

  return (
    <ScrollView style={s.layar} contentContainerStyle={{ padding: 16 }}>
      <Text style={s.judul}>{editId === null ? "Jual Barang" : "Ubah Barang"}</Text>
      {pesan !== "" && <Text style={s.pesan}>{pesan}</Text>}

      <Text style={s.label}>Nama barang</Text>
      <TextInput style={s.input} value={nama} onChangeText={setNama} placeholder="Contoh: Sepeda Lipat" />

      <Text style={s.label}>Deskripsi</Text>
      <TextInput style={[s.input, { height: 80 }]} value={deskripsi} onChangeText={setDeskripsi}
        placeholder="Kondisi, kelengkapan, dll." multiline />

      <Text style={s.label}>Harga (Rp)</Text>
      <TextInput style={s.input} value={harga} onChangeText={setHarga}
        placeholder="Contoh: 250000" keyboardType="numeric" />

      <Text style={s.label}>Kategori</Text>
      <TextInput style={s.input} value={kategori} onChangeText={setKategori}
        placeholder="Elektronik, Fashion, Makanan, ..." />

      <Text style={s.label}>Kondisi</Text>
      <View style={s.baris}>
        {(["Baru", "Bekas"] as const).map((k) => (
          <Pressable key={k} onPress={() => setKondisi(k)}
            style={[s.pil, kondisi === k && s.pilAktif]}>
            <Text style={kondisi === k ? s.pilTeksAktif : s.pilTeks}>{k}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={s.label}>Kota</Text>
      <TextInput style={s.input} value={kota} onChangeText={setKota} placeholder="Banda Aceh" />

      <Text style={s.label}>Nama penjual</Text>
      <TextInput style={s.input} value={penjual} onChangeText={setPenjual} placeholder="Nama kamu" />

      <Text style={s.label}>Nomor WhatsApp (awali 62)</Text>
      <TextInput style={s.input} value={wa} onChangeText={setWa}
        placeholder="628123456789" keyboardType="phone-pad" />

      <View style={s.baris}>
        <Pressable style={s.tombol} onPress={simpan} disabled={menyimpan}>
          <Text style={s.teksTombol}>{menyimpan ? "Menyimpan..." : "Simpan"}</Text>
        </Pressable>
        <Pressable style={[s.tombol, s.abu]} onPress={() => router.replace("/")}>
          <Text style={s.teksTombol}>Batal</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  layar: { flex: 1, backgroundColor: "#f3f6fb" },
  judul: { fontSize: 24, fontWeight: "bold", color: "#0f3d73", marginBottom: 8 },
  pesan: { backgroundColor: "#fde2e1", padding: 8, borderRadius: 6, marginBottom: 8 },
  label: { marginTop: 10, marginBottom: 4, color: "#3b4a5c", fontWeight: "600" },
  input: {
    borderWidth: 1, borderColor: "#c5d1e0", borderRadius: 8,
    padding: 10, backgroundColor: "#fff",
  },
  baris: { flexDirection: "row", gap: 8, marginTop: 8 },
  pil: {
    paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20,
    borderWidth: 1, borderColor: "#0f3d73", backgroundColor: "#fff",
  },
  pilAktif: { backgroundColor: "#0f3d73" },
  pilTeks: { color: "#0f3d73" },
  pilTeksAktif: { color: "#fff" },
  tombol: {
    backgroundColor: "#0f3d73", paddingVertical: 10,
    paddingHorizontal: 18, borderRadius: 8, marginTop: 16,
  },
  abu: { backgroundColor: "#7a8794" },
  teksTombol: { color: "#fff", fontWeight: "600" },
});