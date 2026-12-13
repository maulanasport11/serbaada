import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator, Image, Pressable, ScrollView,
    StyleSheet, Text, TextInput, View,
} from "react-native";
import { supabase } from "../lib/supabase";
import { warna } from "../lib/tema";
import { useSesi } from "../lib/useSesi";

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
  const [fotoLama, setFotoLama] = useState<string | null>(null);
  const [fotoBaru, setFotoBaru] = useState<string | null>(null);
  const [tipeFoto, setTipeFoto] = useState("image/jpeg");
  const [pesan, setPesan] = useState("");
  const [memuat, setMemuat] = useState(editId !== null);
  const [menyimpan, setMenyimpan] = useState(false);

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
        setFotoLama(data.foto_url ?? null);
      }
      setMemuat(false);
    })();
  }, [editId]);

  const pilihFoto = async () => {
    const hasil = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!hasil.canceled) {
      setFotoBaru(hasil.assets[0].uri);
      setTipeFoto(hasil.assets[0].mimeType ?? "image/jpeg");
    }
  };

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
    if (!sesi) return;
    setMenyimpan(true);
    setPesan("");

    // unggah foto kalau ada pilihan baru
    let fotoUrl = fotoLama;
    if (fotoBaru) {
      const resp = await fetch(fotoBaru);
      const blob = await resp.blob();
      const ekstensi = tipeFoto.split("/")[1] ?? "jpg";
      const jalur = `${sesi.user.id}/${Date.now()}.${ekstensi}`;
      const { error: errUnggah } = await supabase.storage
        .from("foto-produk")
        .upload(jalur, blob, { contentType: tipeFoto });
      if (errUnggah) {
        setMenyimpan(false);
        setPesan("Gagal mengunggah foto: " + errUnggah.message);
        return;
      }
      fotoUrl = supabase.storage.from("foto-produk").getPublicUrl(jalur).data.publicUrl;
    }

    const isi = {
      nama: nama.trim(),
      deskripsi: deskripsi.trim() || null,
      harga: angka,
      kategori: kategori.trim(),
      kondisi,
      kota: kota.trim(),
      nama_penjual: penjual.trim(),
      no_whatsapp: wa.trim(),
      foto_url: fotoUrl,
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

  const pratinjau = fotoBaru ?? fotoLama;

  return (
    <ScrollView style={s.layar} contentContainerStyle={s.isi}>
      <Text style={s.judul}>{editId === null ? "Jual Barang" : "Ubah Barang"}</Text>
      {pesan !== "" && <Text style={s.pesan}>{pesan}</Text>}

      <Text style={s.label}>Foto barang</Text>
      <Pressable style={s.kotakFoto} onPress={pilihFoto}>
        {pratinjau ? (
          <Image source={{ uri: pratinjau }} style={s.foto} resizeMode="cover" />
        ) : (
          <View style={{ alignItems: "center" }}>
            <Text style={{ fontSize: 36 }}>📷</Text>
            <Text style={s.fotoPetunjuk}>Ketuk untuk memilih foto</Text>
          </View>
        )}
      </Pressable>
      {pratinjau && (
        <Pressable onPress={pilihFoto}>
          <Text style={s.ganti}>Ganti foto</Text>
        </Pressable>
      )}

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

      <View style={[s.baris, { marginTop: 20 }]}>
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
  layar: { flex: 1, backgroundColor: warna.latar },
  isi: { padding: 16, width: "100%", maxWidth: 640, alignSelf: "center" },
  judul: { fontSize: 26, fontWeight: "800", color: warna.teks, marginBottom: 8 },
  pesan: { backgroundColor: warna.merahMuda, color: warna.merah, padding: 10, borderRadius: 8, marginBottom: 8 },
  label: { marginTop: 14, marginBottom: 6, color: warna.teks, fontWeight: "600" },
  input: {
    borderWidth: 1, borderColor: warna.garis, borderRadius: 10,
    padding: 12, backgroundColor: warna.kartu, color: warna.teks,
  },
  kotakFoto: {
    height: 200, borderRadius: 14, borderWidth: 2, borderStyle: "dashed",
    borderColor: warna.garis, backgroundColor: warna.kartu,
    alignItems: "center", justifyContent: "center", overflow: "hidden",
  },
  foto: { width: "100%", height: "100%" },
  fotoPetunjuk: { color: warna.redup, marginTop: 6 },
  ganti: { color: warna.utama, fontWeight: "600", marginTop: 8 },
  baris: { flexDirection: "row", gap: 8 },
  pil: {
    paddingVertical: 8, paddingHorizontal: 18, borderRadius: 999,
    borderWidth: 1, borderColor: warna.utama, backgroundColor: warna.kartu,
  },
  pilAktif: { backgroundColor: warna.utama },
  pilTeks: { color: warna.utama, fontWeight: "600" },
  pilTeksAktif: { color: "#fff", fontWeight: "600" },
  tombol: { backgroundColor: warna.utama, paddingVertical: 12, paddingHorizontal: 22, borderRadius: 10 },
  abu: { backgroundColor: "#94a3b8" },
  teksTombol: { color: "#fff", fontWeight: "700" },
});