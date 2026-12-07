import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Compass,
  Gamepad2,
  Keyboard,
  Layers,
  Play,
  Smartphone,
} from 'lucide-react';
import { MISSION_ZONES } from '../data/curriculumMissions';

interface OpeningScreenProps {
  onStart: () => void;
  hasProgress: boolean;
}

type OpeningTab = 'cerita' | 'kontrol' | 'kurikulum';

export const OpeningScreen: React.FC<OpeningScreenProps> = ({ onStart, hasProgress }) => {
  const [tab, setTab] = useState<OpeningTab>('cerita');

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto custom-scroll bg-slate-950 text-slate-100">
      {/* Subtle layered ocean gradient backdrop */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 18% 15%, rgba(14, 165, 233, 0.18), transparent 46%), radial-gradient(circle at 82% 80%, rgba(16, 185, 129, 0.16), transparent 48%), linear-gradient(180deg, #061320 0%, #091e32 55%, #040d17 100%)',
        }}
      />

      <div className="relative mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        {/* Top Metadata Line (Zero-Pill Rule) */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-sky-300/90 font-medium">
          <span>Media Pembelajaran Interaktif 3D</span>
          <span aria-hidden="true">·</span>
          <span>IPA SMP/MTs Kelas IX (Kurikulum Merdeka)</span>
          <span aria-hidden="true">·</span>
          <span>Bab 6: Isu-Isu Lingkungan</span>
        </div>

        {/* Hero Header */}
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div>
              <h1
                className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight"
                style={{ textWrap: 'balance' }}
              >
                Petualangan Menyelamatkan Masa Depan Indonesia
              </h1>
              <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                Jadilah penyelamat lingkungan Nusantara! Jelajahi pegunungan berapi, sungai, pesisir mangrove,
                terumbu karang, hingga gua bawah laut dalam dunia 3D interaktif. Selesaikan 4 misi ilmiah untuk
                membuka <strong className="text-amber-300 font-semibold">Peti Harta Karun Masa Depan Indonesia</strong>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStart}
                className="min-h-[48px] px-7 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-display font-bold text-base flex items-center gap-2.5 shadow-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>{hasProgress ? 'Lanjutkan Petualangan 3D' : 'Mulai Petualangan 3D'}</span>
              </button>

              <button
                type="button"
                onClick={() => setTab(tab === 'kontrol' ? 'cerita' : 'kontrol')}
                className="min-h-[48px] px-5 py-3 rounded-xl border border-slate-700 bg-slate-900/90 hover:bg-slate-800 text-slate-100 font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Gamepad2 className="w-4 h-4 text-sky-400" />
                <span>Panduan Kontrol</span>
              </button>
            </div>

            {/* 4-Column Mission Summary Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {MISSION_ZONES.map((z) => (
                <div
                  key={z.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 space-y-1"
                >
                  <div className="text-xs font-mono-tabular text-sky-400 font-semibold">
                    Misi 0{z.number}
                  </div>
                  <div className="text-xs font-semibold text-slate-100 leading-snug">
                    {z.title.replace(/^Misi \d+: /, '')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Authentic Classroom & Science Context Photo Card */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/85 p-4 flex flex-col justify-between gap-4">
            <div className="grid grid-cols-3 gap-2.5 h-52 sm:h-60">
              <div className="col-span-2 overflow-hidden rounded-xl border border-slate-800 bg-slate-800">
                <img
                  src="/assets/aistudio/Gemini_Generated_Image_sl6z8psl6z8psl6z_6b4ada29.jfif"
                  alt="Kegiatan praktikum rumah kaca IPA SMP"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col gap-2.5">
                <div className="flex-1 overflow-hidden rounded-xl border border-slate-800 bg-slate-800">
                  <img
                    src="/assets/aistudio/Gemini_Generated_Image_5lzex75lzex75lze_c452f1f7.jfif"
                    alt="Praktikum laboratorium IPA kelas IX"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 overflow-hidden rounded-xl border border-slate-800 bg-slate-800">
                  <img
                    src="/assets/aistudio/Gemini_Generated_Image_vyf2t3vyf2t3vyf2_ee570528.jfif"
                    alt="Diskusi IPA tentang energi dan kelistrikan"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5 px-1">
              <div className="text-xs font-medium text-teal-400">
                Belajar Aktif · Eksplorasi Nusantara 3D
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                Dirancang khusus untuk peserta didik kelas IX SMP (15–16 tahun): menghubungkan konsep sanitasi,
                perubahan iklim, energi terbarukan, dan ketahanan pangan melalui misi petualangan nyata.
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Tab Switcher: Alur Cerita | Kontrol | Kurikulum & Storyboard */}
        <div className="mt-10 border-t border-slate-800 pt-8">
          <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
            <button
              type="button"
              onClick={() => setTab('cerita')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
                tab === 'cerita' ? 'bg-teal-500 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>Alur Petualangan</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('kontrol')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
                tab === 'kontrol' ? 'bg-teal-500 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Keyboard className="w-4 h-4" />
              <span>Kontrol Laptop & HP</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('kurikulum')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
                tab === 'kurikulum' ? 'bg-teal-500 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Capaian Belajar & Peta Konsep</span>
            </button>
          </div>

          {tab === 'cerita' && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-5 space-y-2">
                <div className="flex items-center gap-2 text-sky-400 font-semibold text-sm">
                  <Layers className="w-4 h-4" />
                  <span>1. Akar Masalah Lingkungan</span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Dari sungai yang tercemar limbah tekstil, 93,2 juta sedotan plastik per hari, kenaikan suhu bumi
                  mendekati 1,5°C, ketergantungan energi fosil, hingga 23–48 juta ton food waste di Indonesia—semuanya
                  saling terhubung.
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-5 space-y-2">
                <div className="flex items-center gap-2 text-teal-400 font-semibold text-sm">
                  <Compass className="w-4 h-4" />
                  <span>2. Eksplorasi 4 Zona & 12 Titik Misi</span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Berjalanlah di daratan Nusantara dan selami laut dalamnya. Dekati atau klik objek 3D bercahaya untuk
                  menjalankan simulasi lab, perhitungan nyata, serta analisis ilmiah untuk meraih 4 Artefak Pengetahuan.
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-5 space-y-2">
                <div className="flex items-center gap-2 text-amber-400 font-semibold text-sm">
                  <Award className="w-4 h-4" />
                  <span>3. Gua Bawah Laut & Peti Harta Karun</span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Setelah mengumpulkan keempat kunci artefak, selami Bangkai Kapal di Gua Bawah Laut. Selesaikan
                  Tantangan Akhir untuk membuka peti dan merancang aksi nyata penyelamat masa depan Indonesia!
                </p>
              </div>
            </div>
          )}

          {tab === 'kontrol' && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-5 space-y-3">
                <div className="flex items-center gap-2 text-sky-400 font-semibold text-base">
                  <Keyboard className="w-5 h-5" />
                  <span>Kontrol Laptop / Komputer</span>
                </div>
                <ul className="space-y-2 text-sm text-slate-300">
                  <li className="flex justify-between border-b border-slate-800 pb-1.5">
                    <span>Jalan / Berenang</span>
                    <span className="font-mono-tabular text-white font-semibold">W A S D / Panah</span>
                  </li>
                  <li className="flex justify-between border-b border-slate-800 pb-1.5">
                    <span>Lari / Berenang Cepat</span>
                    <span className="font-mono-tabular text-white font-semibold">Shift</span>
                  </li>
                  <li className="flex justify-between border-b border-slate-800 pb-1.5">
                    <span>Lompat (Darat) / Berenang Naik (Air)</span>
                    <span className="font-mono-tabular text-white font-semibold">Spasi</span>
                  </li>
                  <li className="flex justify-between border-b border-slate-800 pb-1.5">
                    <span>Menyelam ke Bawah Laut</span>
                    <span className="font-mono-tabular text-white font-semibold">C atau Q</span>
                  </li>
                  <li className="flex justify-between border-b border-slate-800 pb-1.5">
                    <span>Putar Kamera 3D</span>
                    <span className="font-mono-tabular text-white font-semibold">Geser Mouse (Drag)</span>
                  </li>
                  <li className="flex justify-between">
                    <span>Periksa Objek / Buka Misi</span>
                    <span className="font-mono-tabular text-white font-semibold">E atau Klik Objek</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-5 space-y-3">
                <div className="flex items-center gap-2 text-teal-400 font-semibold text-base">
                  <Smartphone className="w-5 h-5" />
                  <span>Kontrol Smartphone / Layar Sentuh</span>
                </div>
                <ul className="space-y-2 text-sm text-slate-300">
                  <li className="flex justify-between border-b border-slate-800 pb-1.5">
                    <span>Gerakkan Karakter</span>
                    <span className="font-semibold text-white">Joystick Virtual (Kiri Bawah)</span>
                  </li>
                  <li className="flex justify-between border-b border-slate-800 pb-1.5">
                    <span>Putar Arah Kamera</span>
                    <span className="font-semibold text-white">Usap Layar Tengah</span>
                  </li>
                  <li className="flex justify-between border-b border-slate-800 pb-1.5">
                    <span>Lompat / Naik / Menyelam</span>
                    <span className="font-semibold text-white">Tombol Naik & Selam (Kanan)</span>
                  </li>
                  <li className="flex justify-between border-b border-slate-800 pb-1.5">
                    <span>Berinteraksi dengan Objek</span>
                    <span className="font-semibold text-white">Ketuk Objek atau "Periksa Objek"</span>
                  </li>
                  <li className="flex justify-between">
                    <span>Berpindah Zona Cepat</span>
                    <span className="font-semibold text-white">Buka "Peta Misi" di Bar Atas</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {tab === 'kurikulum' && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
              {MISSION_ZONES.map((z) => (
                <div key={z.id} className="rounded-xl border border-slate-800 bg-slate-900/75 p-5 space-y-2">
                  <div className="text-xs font-mono-tabular text-teal-400 font-semibold">
                    {z.subtitle}
                  </div>
                  <h3 className="font-display text-base font-bold text-white">{z.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{z.learningObjective}</p>
                  <div className="pt-1 text-xs text-amber-300">
                    Artefak: {z.artifactName} — {z.locationName}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
