// Tema gelap ala KitaBuku: latar hampir hitam, kartu sedikit lebih terang, teks terang.
export const warna = {
  utama: "#6d5ef0",
  utamaGelap: "#5144d6",
  utamaMuda: "#25235a",
  gelap: "#1e1b4b",
  aksen: "#f59e0b",
  latar: "#0a0b17",
  kartu: "#14162b",
  teks: "#f1f5f9",
  redup: "#9aa3b8",
  garis: "#262a45",
  hijau: "#4ade80",
  hijauMuda: "#12331f",
  merah: "#f87171",
  merahMuda: "#3b1518",
};

export const palet = [
  { bg: "#262a5c", fg: "#a5b4fc" },
  { bg: "#4a1d3a", fg: "#f9a8d4" },
  { bg: "#14352a", fg: "#86efac" },
  { bg: "#44300f", fg: "#fcd34d" },
  { bg: "#0f3a44", fg: "#67e8f9" },
  { bg: "#33265c", fg: "#c4b5fd" },
];

// Nama ikon Ionicons untuk tiap kategori (dipakai dengan <Ionicons name={...} />)
export function ikonKategori(k: string): string {
  const x = k.toLowerCase();
  if (x.includes("elektronik")) return "phone-portrait-outline";
  if (x.includes("fashion") || x.includes("pakaian")) return "shirt-outline";
  if (x.includes("makan") || x.includes("minum")) return "fast-food-outline";
  if (x.includes("olahraga")) return "football-outline";
  if (x.includes("rumah")) return "home-outline";
  if (x.includes("buku")) return "book-outline";
  if (x.includes("kendaraan") || x.includes("motor")) return "bicycle-outline";
  return "pricetag-outline";
}