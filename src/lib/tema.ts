export const warna = {
  utama: "#4f46e5",
  utamaGelap: "#3730a3",
  utamaMuda: "#eef2ff",
  gelap: "#1e1b4b",
  aksen: "#f59e0b",
  latar: "#f8fafc",
  kartu: "#ffffff",
  teks: "#0f172a",
  redup: "#64748b",
  garis: "#e2e8f0",
  hijau: "#16a34a",
  hijauMuda: "#dcfce7",
  merah: "#dc2626",
  merahMuda: "#fee2e2",
};

export const palet = [
  { bg: "#e0e7ff", fg: "#4338ca" },
  { bg: "#fce7f3", fg: "#be185d" },
  { bg: "#dcfce7", fg: "#15803d" },
  { bg: "#fef3c7", fg: "#b45309" },
  { bg: "#cffafe", fg: "#0e7490" },
  { bg: "#ede9fe", fg: "#6d28d9" },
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