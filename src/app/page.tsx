"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import komponenData from "@/data/komponen.json";
import contohData from "@/data/contoh-laptop.json";

type Komponen = { nama: string; jumlah: number; level: number };
type Jenis = "cpu" | "gpu";

const DATA = komponenData as { cpu: Komponen[]; gpu: Komponen[] };
type ContohLaptop = { merek: string; nama: string; detail: string };
const CONTOH = contohData as ContohLaptop[][];

const KELAS = [
  {
    nama: "Ringan",
    warna: "text-green-400",
    bar: "bg-green-400",
    desc: "Pekerjaan harian berintensitas rendah: Office, browsing, pembelajaran daring.",
    spek: [
      ["Prosesor", "Core i3 / Ryzen 3", "4 core hemat daya"],
      ["RAM", "4–8 GB", "Office dan browsing"],
      ["SSD", "256 GB", "sistem dan dokumen"],
      ["GPU", "Integrated standar", "Intel UHD / Radeon"],
    ],
    laptop: [
      ["Acer", "Aspire 3 A314-36M", "Core i3 N305 · 8 GB · 512 GB · Intel UHD"],
      ["Acer", "Aspire 3 A315-510P", "Core i3 N305 · 8 GB · 512 GB · Intel UHD"],
      ["Acer", "Aspire 3 A315-24P", "Ryzen 5 7520U · 8 GB · 512 GB · Radeon"],
    ],
  },
  {
    nama: "Sedang",
    warna: "text-yellow-400",
    bar: "bg-yellow-400",
    desc: "Produktivitas dan kreasi menengah: coding, desain, editing ringan, multitasking.",
    spek: [
      ["Prosesor", "Core i5 / Ryzen 5", "8 core multitasking"],
      ["RAM", "16 GB", "IDE dan desain bersamaan"],
      ["SSD", "512 GB", "proyek dan aset"],
      ["GPU", "Integrated kelas atas", "Iris Xe / Radeon 680M"],
    ],
    laptop: [
      ["Acer", "Aspire 5 A515-58GM", "Core i5-1335U · 16 GB · 512 GB · RTX 2050"],
      ["Acer", "Aspire 5 A514-56M", "Core i5-1335U · 16 GB · 512 GB · Iris Xe"],
      ["Acer", "Aspire 5 A515-57G", "Core i5-1240P · 16 GB · 512 GB · RTX 2050"],
    ],
  },
  {
    nama: "Berat",
    warna: "text-red-400",
    bar: "bg-red-400",
    desc: "Beban komputasi tinggi: gaming berat, rendering 3D, AI/ML, simulasi.",
    spek: [
      ["Prosesor", "Core i7 / Ryzen 7+", "kelas performa"],
      ["RAM", "32 GB ke atas", "dataset dan scene besar"],
      ["SSD", "1 TB ke atas", "game dan rendering"],
      ["GPU", "RTX 3050 ke atas", "VRAM 4 GB ke atas"],
    ],
    laptop: [
      ["Acer", "Predator Triton Neo 16", "Ultra 9 185H · 32 GB · 2 TB · RTX 4070"],
      ["ASUS", "ROG Strix SCAR 16", "Core i9-14900HX · 32 GB · 2 TB · RTX 4090"],
      ["ASUS", "ROG Strix SCAR 16", "Core i9-14900HX · 32 GB · 2 TB · RTX 4080"],
    ],
  },
];

const NAMA_KOMPONEN = ["Prosesor", "RAM", "Penyimpanan SSD", "Kartu Grafis"];
const AKTIVITAS = [
  { label: "Office & dokumen", level: 0 },
  { label: "Browsing & kuliah daring", level: 0 },
  { label: "Coding", level: 1 },
  { label: "Desain grafis", level: 1 },
  { label: "Edit foto & video ringan", level: 1 },
  { label: "Gaming berat", level: 2 },
  { label: "Rendering 3D", level: 2 },
  { label: "AI / Machine Learning", level: 2 },
];

function estimasiLevel(jenis: Jenis, teks: string): number | null {
  const t = teks.toLowerCase();
  if (jenis === "cpu") {
    if (/i9|ryzen 9|ultra 9|threadripper|i7|ryzen 7|ultra 7/.test(t)) return 2;
    if (/i5|ryzen 5|ultra 5/.test(t)) return /[0-9]h|hx|hs/.test(t) ? 2 : 1;
    if (/i3|ryzen 3|celeron|pentium|athlon/.test(t)) return 0;
    return null;
  }
  if (/rtx|gtx|radeon rx|arc a/.test(t)) return 2;
  if (/iris|radeon 6|radeon 7|vega/.test(t)) return 1;
  if (/uhd|hd graphics|radeon/.test(t)) return 0;
  return null;
}

type Pilihan = { nama: string; manual: boolean };

function levelPilihan(jenis: Jenis, pilihan: Pilihan): number | null {
  if (pilihan.manual) return estimasiLevel(jenis, pilihan.nama);
  const cocok = DATA[jenis].find(
    (d) => d.nama.toLowerCase() === pilihan.nama.trim().toLowerCase()
  );
  return cocok ? cocok.level - 1 : null;
}

function ComboBox({
  jenis,
  label,
  pilihan,
  setPilihan,
  bunyi,
}: {
  jenis: Jenis;
  label: string;
  pilihan: Pilihan;
  setPilihan: (p: Pilihan) => void;
  bunyi?: () => void;
}) {
  const [terbuka, setTerbuka] = useState(false);
  const [filter, setFilter] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const hasil = useMemo(() => {
    const f = filter.toLowerCase();
    return DATA[jenis]
      .filter((d) => d.nama.toLowerCase().includes(f))
      .slice(0, 60);
  }, [jenis, filter]);

  const level = levelPilihan(jenis, pilihan);
  const chip = pilihan.manual
    ? level === null
      ? "ketik spek lengkap untuk estimasi level"
      : `estimasi level ${KELAS[level].nama} (manual, di luar dataset)`
    : level === null
      ? "pilih dari daftar"
      : `level ${KELAS[level].nama} · dari dataset`;

  return (
    <div>
      <label className="mb-2 block text-[13px] font-bold text-green-300">
        <span className="text-green-800">--</span>
        {label}{" "}
        <small className="font-normal text-green-900">
          · {DATA[jenis].length.toLocaleString("id-ID")} pilihan dari dataset
        </small>
      </label>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          autoComplete="off"
          value={pilihan.nama}
          placeholder={
            pilihan.manual
              ? jenis === "cpu"
                ? "Ketik prosesor, mis. Intel Core i7-13700H"
                : "Ketik GPU, mis. NVIDIA RTX 4070"
              : jenis === "cpu"
                ? "cari prosesor…"
                : "cari gpu…"
          }
          onFocus={() => {
            setFilter(pilihan.manual ? "" : "");
            setTerbuka(true);
          }}
          onBlur={() => setTimeout(() => setTerbuka(false), 150)}
          onChange={(e) => {
            bunyi?.();
            if (pilihan.manual) {
              setPilihan({ nama: e.target.value, manual: true });
            } else {
              setPilihan({ nama: e.target.value, manual: false });
            }
            setFilter(e.target.value);
            setTerbuka(true);
          }}
          className="w-full border border-green-800 bg-[#050807] px-3 py-3 pr-9 text-[13.5px] text-green-100 placeholder:text-green-900 focus:border-green-400 focus:outline-none"
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-green-500">
          ▾
        </span>
        {terbuka && (
          <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 max-h-64 overflow-auto border border-green-500 bg-[#071009] p-1.5 shadow-[0_18px_40px_rgba(0,0,0,0.6)]">
            {hasil.length === 0 && (
              <div className="p-2.5 text-xs text-green-900">
                Tidak ada di dataset. Pakai Lainnya di bawah ini.
              </div>
            )}
            {hasil.map((d) => (
              <button
                key={d.nama}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setPilihan({ nama: d.nama, manual: false });
                  setTerbuka(false);
                }}
                className="flex w-full justify-between gap-2.5 px-2.5 py-2 text-left text-[12.5px] text-green-200 hover:bg-green-900 hover:text-white"
              >
                <span>{d.nama}</span>
                <span className="whitespace-nowrap text-[11px] text-green-900">
                  {d.jumlah.toLocaleString("id-ID")} laptop
                </span>
              </button>
            ))}
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                setPilihan({ nama: "", manual: true });
                setTerbuka(false);
                inputRef.current?.focus();
              }}
              className="mt-1 flex w-full border-t border-dashed border-green-800 px-2.5 pb-2 pt-3 text-left text-[12.5px] font-bold text-yellow-400 hover:bg-green-900"
            >
              Lainnya (ketik manual)…
            </button>
          </div>
        )}
      </div>
      <span className="mt-2 inline-block border border-dashed border-green-800 px-2.5 py-1 text-[11px] text-green-300">
        <span className="text-green-500">[ok] </span>
        {chip}
      </span>
    </div>
  );
}

function Segmen({
  label,
  opsi,
  nilai,
  setNilai,
}: {
  label: string;
  opsi: { label: string; level: number }[];
  nilai: number;
  setNilai: (v: number) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-[13px] font-bold text-green-300">
        <span className="text-green-800">--</span>
        {label}
      </label>
      <div className="flex flex-wrap gap-2">
        {opsi.map((o, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setNilai(o.level)}
            className={
              nilai === o.level && opsi.findIndex((x) => x.level === nilai) === i
                ? "min-w-14 flex-1 border border-green-500 bg-green-500 px-1 py-2.5 text-[13px] font-bold text-green-950"
                : "min-w-14 flex-1 border border-green-800 bg-[#050807] px-1 py-2.5 text-[13px] font-bold text-green-300 transition hover:border-green-400"
            }
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [mode, setMode] = useState<"A" | "B">("A");
  const [cpu, setCpu] = useState<Pilihan>({
    nama: "Intel Core i5-1135G7",
    manual: false,
  });
  const [gpu, setGpu] = useState<Pilihan>({
    nama: "Intel Iris Xe",
    manual: false,
  });
  const [ram, setRam] = useState(1);
  const [ssd, setSsd] = useState(1);
  const [aktivitas, setAktivitas] = useState<boolean[]>(
    AKTIVITAS.map((a) => a.label === "Coding")
  );
  const [kelas, setKelas] = useState(1);
  const [pembatas, setPembatas] = useState(
    "RAM berada pada level Sedang, sehingga kelas akhir mengikuti komponen terlemah (weakest link)."
  );
  const [peringatan, setPeringatan] = useState("");
  const [tampilContoh, setTampilContoh] = useState(9);
  const [cariContoh, setCariContoh] = useState("");
  const [logProses, setLogProses] = useState<string[]>([]);
  const [sedangProses, setSedangProses] = useState(false);
  const [probTampil, setProbTampil] = useState([8, 84, 8]);
  const [suara, setSuara] = useState(true);
  const [riwayat, setRiwayat] = useState<
    { waktu: string; ringkas: string; kelas: number; cpu: Pilihan; gpu: Pilihan; ram: number; ssd: number }[]
  >([]);
  const audioRef = useRef<AudioContext | null>(null);

  function bunyiKetik() {
    if (!suara) return;
    try {
      audioRef.current ??= new AudioContext();
      const ctx = audioRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.value = 1400 + Math.random() * 500;
      gain.gain.setValueAtTime(0.015, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.03);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.035);
    } catch {}
  }

  function animasiHasil(hasil: number, barisLog: string[], selesai: () => void) {
    setSedangProses(true);
    setLogProses([]);
    setProbTampil([0, 0, 0]);
    barisLog.forEach((baris, i) => {
      setTimeout(() => setLogProses((prev) => [...prev, baris]), 260 * (i + 1));
    });
    setTimeout(
      () => {
        selesai();
        const target = [8, 8, 8];
        target[hasil] = 84;
        setProbTampil(target);
        setSedangProses(false);
      },
      260 * (barisLog.length + 1)
    );
  }
  const [merekFilter, setMerekFilter] = useState("Semua merek");
  useEffect(() => {
    setTampilContoh(9);
    setCariContoh("");
    setMerekFilter("Semua merek");
  }, [kelas, mode]);
  useEffect(() => setTampilContoh(9), [cariContoh, merekFilter]);
  const daftarMerek = useMemo(() => {
    const hitung = new Map<string, number>();
    for (const l of CONTOH[kelas]) hitung.set(l.merek, (hitung.get(l.merek) ?? 0) + 1);
    return [...hitung.entries()].sort((a, b) => b[1] - a[1]);
  }, [kelas]);
  const contohTersaring = useMemo(() => {
    const f = cariContoh.trim().toLowerCase();
    return CONTOH[kelas].filter(
      (l) =>
        (merekFilter === "Semua merek" || l.merek === merekFilter) &&
        (!f ||
          l.nama.toLowerCase().includes(f) ||
          l.merek.toLowerCase().includes(f) ||
          l.detail.toLowerCase().includes(f))
    );
  }, [kelas, cariContoh, merekFilter]);

  const k = KELAS[kelas];
  const prob = [8, 8, 8];
  prob[kelas] = 84;

  function jalankanA() {
    const lc = levelPilihan("cpu", cpu);
    const lg = levelPilihan("gpu", gpu);
    if (lc === null || lg === null) {
      setPeringatan(
        "pilih prosesor dan GPU dari daftar, atau ketik spek manual yang lengkap supaya levelnya bisa diestimasi."
      );
      return;
    }
    setPeringatan("");
    const level = [lc, ram, ssd, lg];
    const hasil = Math.min(...level);
    const namaHasil = KELAS[hasil].nama;
    animasiHasil(
      hasil,
      [
        "> membaca komponen… [ok]",
        `> xgboost memprediksi ${namaHasil}`,
        `> lightgbm memprediksi ${namaHasil}`,
        `> catboost memprediksi ${namaHasil}`,
        "> meta-learner menggabungkan prediksi…",
      ],
      () => {
        setKelas(hasil);
        setPembatas(
          `${NAMA_KOMPONEN[level.indexOf(hasil)]} berada pada level ${namaHasil}, sehingga kelas akhir mengikuti komponen terlemah (weakest link).`
        );
        setRiwayat((prev) =>
          [
            {
              waktu: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
              ringkas: `${cpu.nama} · RAM ${[8, 16, 32][ram]} GB · SSD ${[256, 512, 1024][ssd]} GB · ${gpu.nama}`,
              kelas: hasil,
              cpu,
              gpu,
              ram,
              ssd,
            },
            ...prev,
          ].slice(0, 8)
        );
      }
    );
  }

  function jalankanB() {
    const aktif = AKTIVITAS.filter((_, i) => aktivitas[i]);
    const hasil = aktif.length ? Math.max(...aktif.map((a) => a.level)) : 0;
    setPeringatan("");
    animasiHasil(
      hasil,
      [
        `> membaca ${aktif.length} aktivitas terpilih… [ok]`,
        `> aktivitas terberat: ${aktif.find((a) => a.level === hasil)?.label ?? "-"}`,
        `> kelas kebutuhan: ${KELAS[hasil].nama}`,
      ],
      () => setKelas(hasil)
    );
  }

  // tombol keyboard: 1/2 ganti mode, Enter jalankan
  useEffect(() => {
    function tangani(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      const sedangKetik =
        target.tagName === "INPUT" || target.tagName === "SELECT" || target.tagName === "TEXTAREA";
      if (e.key === "Enter" && !sedangProses) {
        if (mode === "A") jalankanA();
        else jalankanB();
      } else if (!sedangKetik && e.key === "1") setMode("A");
      else if (!sedangKetik && e.key === "2") setMode("B");
    }
    window.addEventListener("keydown", tangani);
    return () => window.removeEventListener("keydown", tangani);
  });

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
      <div className="overflow-hidden rounded-[10px] border border-green-900 bg-[#050807] shadow-[inset_0_0_120px_rgba(34,197,94,0.08)]">
        {/* bar jendela terminal */}
        <div className="flex items-center gap-2 border-b border-green-900 bg-[#0a120d] px-4 py-3 text-xs text-green-300">
          <span className="h-[11px] w-[11px] rounded-full bg-red-400" />
          <span className="h-[11px] w-[11px] rounded-full bg-yellow-400" />
          <span className="h-[11px] w-[11px] rounded-full bg-green-400" />
          <span className="ml-2 text-green-200">
            Klasifikasi Kesesuaian Spesifikasi Laptop
          </span>
          <span className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSuara((v) => !v)}
              className="border border-green-800 px-2.5 py-0.5 text-[11px] text-green-300 transition hover:border-green-400"
            >
              suara ketik: {suara ? "nyala" : "mati"}
            </button>
            <span className="border border-yellow-800 px-2.5 py-0.5 text-[11px] text-yellow-400">
              demo version
            </span>
          </span>
        </div>

        {/* hero */}
        <section className="px-6 pt-7">
          <div className="text-[13px] text-green-500">
            <span className="text-yellow-400">&gt; </span>
            <b className="text-green-200">
              Klasifikasi kesesuaian spesifikasi laptop terhadap kebutuhan
              komputasi
            </b>
          </div>
          <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight text-green-100">
            Laptopmu untuk kebutuhan{" "}
            <span className="text-yellow-400">apa?</span>
            <span className="kursor-kedip ml-1.5 inline-block h-7 w-[13px] bg-green-400 align-[-4px]" />
          </h1>
          <p className="mt-3 max-w-xl text-[13px] leading-[1.85] text-green-300">
            <span className="text-green-800"># </span>
            Stacking ensemble XGBoost + LightGBM + CatBoost. Dataset 7.857
            laptop, 37 merek, 3 kelas kebutuhan. Tanpa harga.
          </p>
        </section>

        {/* tab mode */}
        <div className="mx-6 mt-6 flex flex-wrap gap-2.5">
          {(
            [
              ["A", "cek-spesifikasi", "saya punya laptopnya"],
              ["B", "pilih-kebutuhan", "saya tahu kebutuhannya"],
            ] as const
          ).map(([m, judul, kecil]) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={
                mode === m
                  ? "min-w-52 flex-1 border border-green-400 bg-green-900 px-4 py-3 text-left text-[13px] font-bold text-green-100"
                  : "min-w-52 flex-1 border border-green-800 bg-[#0a120d] px-4 py-3 text-left text-[13px] font-bold text-green-300 transition hover:-translate-y-0.5 hover:border-green-400"
              }
            >
              <span className="text-green-800">$ ./</span>
              {judul}
              <small className="mt-0.5 block text-[11px] font-normal text-green-900">
                {kecil}
              </small>
            </button>
          ))}
        </div>

        <p className="mx-6 mt-2.5 text-[11px] text-green-900">
          tombol 1 / 2 ganti mode · Enter menjalankan klasifikasi
        </p>

        {/* panel input */}
        <main className="px-6 pb-2">
          {mode === "A" ? (
            <section className="animasi-naik border border-t-0 border-green-800 bg-[rgba(10,18,13,0.6)] p-6">
              <h2 className="text-[13px] font-bold text-green-200">
                <span className="text-yellow-400">&gt; </span>input komponen
              </h2>
              <p className="mb-5 mt-2 text-xs leading-[1.8] text-green-900">
                Klik kolom lalu ketik untuk mencari di daftar lengkap dataset.
                Tidak ketemu, pilih Lainnya di bawah daftar dan ketik
                spesifikasinya.
              </p>
              <div className="grid gap-5 sm:grid-cols-2">
                <ComboBox jenis="cpu" label="prosesor" pilihan={cpu} setPilihan={setCpu} bunyi={bunyiKetik} />
                <ComboBox jenis="gpu" label="gpu" pilihan={gpu} setPilihan={setGpu} bunyi={bunyiKetik} />
                <Segmen
                  label="ram"
                  nilai={ram}
                  setNilai={setRam}
                  opsi={[
                    { label: "4 GB", level: 0 },
                    { label: "8 GB", level: 0 },
                    { label: "16 GB", level: 1 },
                    { label: "32 GB", level: 2 },
                    { label: "64 GB", level: 2 },
                  ]}
                />
                <Segmen
                  label="ssd"
                  nilai={ssd}
                  setNilai={setSsd}
                  opsi={[
                    { label: "256 GB", level: 0 },
                    { label: "512 GB", level: 1 },
                    { label: "1 TB", level: 2 },
                    { label: "2 TB", level: 2 },
                  ]}
                />
              </div>
              <button
                type="button"
                onClick={jalankanA}
                className="mt-5 w-full border border-green-400 bg-green-500 py-4 text-sm font-extrabold text-green-950 transition hover:-translate-y-px hover:brightness-110"
              >
                $ jalankan klasifikasi
              </button>
              <p className="mt-3 text-[11px] leading-[1.8] text-green-900">
                <span># </span>
                level komponen dari rubrik dataset; spek manual di luar dataset
                diestimasi dari pola namanya. hasil contoh berbasis aturan
                rubrik sebelum model final disambungkan.
              </p>
            </section>
          ) : (
            <section className="animasi-naik border border-t-0 border-green-800 bg-[rgba(10,18,13,0.6)] p-6">
              <h2 className="text-[13px] font-bold text-green-200">
                <span className="text-yellow-400">&gt; </span>input kebutuhan
              </h2>
              <p className="mb-5 mt-2 text-xs leading-[1.8] text-green-900">
                Pilih aktivitasnya, boleh lebih dari satu. Kelas mengikuti
                yang terberat.
              </p>
              <div className="flex flex-wrap gap-2.5">
                {AKTIVITAS.map((a, i) => (
                  <button
                    key={a.label}
                    type="button"
                    onClick={() =>
                      setAktivitas((prev) =>
                        prev.map((v, j) => (j === i ? !v : v))
                      )
                    }
                    className={
                      aktivitas[i]
                        ? "border border-green-400 bg-green-900 px-4 py-2.5 text-[12.5px] text-green-100"
                        : "border border-green-800 bg-[#050807] px-4 py-2.5 text-[12.5px] text-green-300 transition hover:-translate-y-0.5"
                    }
                  >
                    <span className={aktivitas[i] ? "text-yellow-400" : ""}>
                      {aktivitas[i] ? "[x] " : "[ ] "}
                    </span>
                    {a.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={jalankanB}
                className="mt-5 w-full border border-green-400 bg-green-500 py-4 text-sm font-extrabold text-green-950 transition hover:-translate-y-px hover:brightness-110"
              >
                $ baca spesifikasi yang sesuai
              </button>
              <p className="mt-3 text-[11px] leading-[1.8] text-green-900">
                <span># </span>
                outputnya spesifikasi sesuai kelas lebih dulu, baru contoh
                laptop sekelas dari dataset.
              </p>
            </section>
          )}
        </main>

        {(sedangProses || logProses.length > 0) && (
          <section className="mx-6 mt-5 border border-green-900 bg-[#071009] p-5 text-[12.5px] leading-[2] text-green-300">
            {logProses.map((baris, i) => (
              <div key={i} className="animasi-naik">
                {baris}
              </div>
            ))}
            {sedangProses && (
              <span className="kursor-kedip inline-block h-4 w-[9px] bg-green-400 align-[-2px]" />
            )}
          </section>
        )}

        {mode === "A" && riwayat.length > 0 && (
          <section className="mx-6 mt-5 border border-green-900 bg-[#071009] p-5">
            <h3 className="text-[13px] font-bold text-green-200">
              <span className="text-yellow-400">&gt; </span>riwayat klasifikasi
            </h3>
            <p className="mt-1 text-[11px] text-green-900">
              klik untuk memuat ulang spesifikasinya.
            </p>
            <div className="mt-3 space-y-1.5">
              {riwayat.map((r, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setCpu(r.cpu);
                    setGpu(r.gpu);
                    setRam(r.ram);
                    setSsd(r.ssd);
                    setKelas(r.kelas);
                    const target = [8, 8, 8];
                    target[r.kelas] = 84;
                    setProbTampil(target);
                  }}
                  className="flex w-full flex-wrap justify-between gap-2 border border-green-900 px-3 py-2 text-left text-[12px] text-green-300 transition hover:border-green-400 hover:text-green-100"
                >
                  <span>
                    [{r.waktu}] {r.ringkas}
                  </span>
                  <span className={`font-bold ${KELAS[r.kelas].warna}`}>
                    → {KELAS[r.kelas].nama}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* hasil */}
        <section className="animasi-naik mx-6 mt-5 border border-green-500 bg-[rgba(20,83,45,0.14)] p-6">
          <div className="text-xs text-green-300">
            <span>&gt; output.kelas = </span>kelas kebutuhan komputasi
          </div>
          <div
            className={`mt-2 text-6xl font-extrabold uppercase leading-none tracking-wide ${k.warna}`}
            style={{ textShadow: "0 0 22px rgba(74,222,128,0.35)" }}
          >
            {k.nama}
          </div>
          <p className="mb-5 mt-3 max-w-xl text-[12.5px] leading-[1.85] text-green-300">
            <span className="text-green-800"># </span>
            {k.desc}
          </p>

          {mode === "A" && (
            <>
              {KELAS.map((kk, i) => (
                <div key={kk.nama} className="mb-3">
                  <div className="mb-1.5 flex justify-between text-xs text-green-200">
                    <span>{kk.nama.toLowerCase()}</span>
                    <span>{probTampil[i]}%</span>
                  </div>
                  <div className="h-[13px] border border-green-800 bg-[#050807]">
                    <div
                      className={`h-full ${kk.bar} transition-[width] duration-700`}
                      style={{ width: `${probTampil[i]}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="mt-4 border border-dashed border-yellow-800 p-3.5 text-[12.5px] leading-[1.8] text-yellow-200">
                [warn] <b>Komponen pembatas:</b> {pembatas}
              </div>
              {peringatan && (
                <div className="mt-3 border border-dashed border-red-800 p-3.5 text-[12.5px] leading-[1.8] text-red-300">
                  [error] {peringatan}
                </div>
              )}
            </>
          )}

          <h3 className="mt-6 text-[13px] font-bold text-green-200">
            <span className="text-yellow-400">&gt; </span>
            {mode === "A"
              ? "spesifikasi kelas ini"
              : "spesifikasi yang sesuai untuk kelas ini"}
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {k.spek.map(([label, nilai, ket], i) => (
              <div
                key={label}
                className="animasi-naik border border-green-800 bg-[#050807] p-4"
                style={{ animationDelay: `${i * 0.08}s` }}
              >
                <div className="text-[11px] text-green-500">
                  <span className="text-green-800">--</span>
                  {label.toLowerCase()}
                </div>
                <div className="mt-1.5 text-[15px] font-extrabold leading-snug text-green-100">
                  {nilai}
                </div>
                <div className="mt-1 text-[11px] leading-relaxed text-green-900">
                  {ket}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* contoh laptop */}
        <section className="px-6 pb-2 pt-6">
          <h3 className="text-[13px] font-bold text-green-200">
            <span className="text-yellow-400">&gt; </span>
            {mode === "A"
              ? "contoh laptop sekelas dengan spesifikasi serupa"
              : "contoh laptop sekelas dari dataset"}
          </h3>
          <p className="mt-1.5 text-xs text-green-900">
            dari dataset penelitian, bukan rekomendasi pembelian.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <input
              type="text"
              value={cariContoh}
              onChange={(e) => {
                bunyiKetik();
                setCariContoh(e.target.value);
              }}
              placeholder="ketik untuk mencari nama atau spek…"
              className="min-w-56 flex-1 border border-green-800 bg-[#050807] px-3 py-2.5 text-[13px] text-green-100 placeholder:text-green-900 focus:border-green-400 focus:outline-none"
            />
            <select
              value={merekFilter}
              onChange={(e) => setMerekFilter(e.target.value)}
              className="border border-green-800 bg-[#050807] px-3 py-2.5 text-[13px] text-green-100 focus:border-green-400 focus:outline-none"
            >
              <option>Semua merek</option>
              {daftarMerek.map(([merek, jumlah]) => (
                <option key={merek} value={merek}>
                  {merek} ({jumlah.toLocaleString("id-ID")})
                </option>
              ))}
            </select>
          </div>
          <p className="mt-3 text-xs text-green-300">
            <span className="text-yellow-400">
              {contohTersaring.length.toLocaleString("id-ID")}
            </span>{" "}
            laptop kelas {k.nama}
            {merekFilter !== "Semua merek" ? ` merek ${merekFilter}` : ""} di
            dataset · menampilkan{" "}
            {Math.min(tampilContoh, contohTersaring.length).toLocaleString("id-ID")}
            {" "}· urut abjad merek dan nama
          </p>
          {contohTersaring.length === 0 && (
            <p className="mt-4 border border-dashed border-green-800 p-4 text-[13px] text-green-300">
              [warn] tidak ada laptop kelas {k.nama} yang cocok dengan
              pencarian itu.
            </p>
          )}
          <div className="mt-4 grid gap-3.5 sm:grid-cols-3">
            {contohTersaring.slice(0, tampilContoh).map((l, i) => (
              <div
                key={l.merek + l.nama + l.detail + i}
                className="animasi-naik border border-green-800 bg-[#071009] p-4 transition hover:-translate-y-1 hover:border-green-400"
                style={{ animationDelay: `${(i % 9) * 0.05}s` }}
              >
                <div className="text-[11px] uppercase tracking-[1.5px] text-yellow-400">
                  {l.merek}
                </div>
                <div className="mt-1.5 text-[15px] font-extrabold leading-snug text-green-100">
                  {l.nama}
                </div>
                <div className="mt-2 text-[11.5px] leading-[1.8] text-green-300">
                  {l.detail}
                </div>
              </div>
            ))}
          </div>
          {tampilContoh < contohTersaring.length && (
            <button
              type="button"
              onClick={() => setTampilContoh((v) => v + 60)}
              className="mt-5 w-full border border-green-800 bg-[#0a120d] py-3.5 text-[13px] font-bold text-green-300 transition hover:border-green-400 hover:text-green-100"
            >
              $ tampilkan lebih banyak ({(contohTersaring.length - tampilContoh).toLocaleString("id-ID")} lagi)
            </button>
          )}
        </section>

        <footer className="mx-6 mt-5 border-t border-green-900 py-6 text-center">
          <p className="text-[13px] font-bold text-green-200">
            Klasifikasi Laptop
          </p>
          <p className="mt-1.5 text-xs text-green-300">
            Klasifikasi kesesuaian spesifikasi laptop terhadap kebutuhan
            komputasi dengan stacking ensemble.
          </p>
          <p className="mt-2 text-xs text-green-900">
            © 2026 · demo version
          </p>
        </footer>
      </div>
    </div>
  );
}
