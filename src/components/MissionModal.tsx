import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { MissionNodeData, MISSION_ZONES } from '../data/curriculumMissions';
import { soundEngine } from '../audio/soundEngine';

interface MissionModalProps {
  node: MissionNodeData | null;
  alreadyCompleted: boolean;
  onClose: () => void;
  onComplete: (nodeId: string, earnedPoints: number, firstTry: boolean) => void;
}

export const MissionModal: React.FC<MissionModalProps> = ({
  node,
  alreadyCompleted,
  onClose,
  onComplete,
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [calcInput, setCalcInput] = useState('');
  const [simValues, setSimValues] = useState<Record<string, number>>({});
  const [simChoice, setSimChoice] = useState<string>('');
  const [jarRan, setJarRan] = useState(false);
  const [orderIds, setOrderIds] = useState<string[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    if (!node) return;
    setSelectedIdx(null);
    setCalcInput('');
    setSimChoice('');
    setJarRan(false);
    setAttempts(0);
    setFeedback(null);

    if (node.challenge.type === 'simulation' && node.challenge.parameters) {
      const init: Record<string, number> = {};
      node.challenge.parameters.forEach((p) => {
        init[p.id] = p.defaultValue;
      });
      setSimValues(init);
    }
    if (node.challenge.type === 'sequence') {
      setOrderIds(node.challenge.items.map((it) => it.id));
    }
  }, [node]);

  if (!node) return null;

  const zone = MISSION_ZONES.find((z) => z.id === node.zoneId);
  const ch = node.challenge;

  const submitSuccess = () => {
    soundEngine.playSuccess();
    const isFirstTry = attempts === 0;
    const pts = alreadyCompleted ? 0 : isFirstTry ? node.points : Math.round(node.points * 0.8);
    setFeedback({ ok: true, message: ch.successExplanation });
    onComplete(node.id, pts, isFirstTry);
  };

  const submitFailure = () => {
    soundEngine.playError();
    setAttempts((a) => a + 1);
    setFeedback({
      ok: false,
      message: `Belum tepat. Petunjuk: ${ch.hint}`,
    });
  };

  const handleCheckQuiz = () => {
    if (ch.type !== 'quiz' || selectedIdx === null) return;
    if (selectedIdx === ch.correctIndex) submitSuccess();
    else submitFailure();
  };

  const handleCheckCalc = (e: React.FormEvent) => {
    e.preventDefault();
    if (ch.type !== 'calculation') return;
    const normalized = calcInput.trim().replace(',', '.').replace(/\s+/g, '');
    const parsed = Number(normalized);
    if (Number.isNaN(parsed) || normalized === '') {
      setFeedback({ ok: false, message: 'Masukkan angka hasil perhitungan terlebih dahulu.' });
      return;
    }
    if (Math.abs(parsed - ch.expectedValue) <= ch.tolerance) {
      submitSuccess();
    } else {
      submitFailure();
    }
  };

  const handleCheckSim = () => {
    if (ch.type !== 'simulation') return;
    if (ch.simKind === 'water_safety' && ch.parameters) {
      const allPass = ch.parameters.every((p) => {
        const val = simValues[p.id] ?? p.defaultValue;
        return val >= p.targetMin && val <= p.targetMax;
      });
      if (allPass) submitSuccess();
      else submitFailure();
    } else if (ch.simKind === 'greenhouse_jar' || ch.simKind === 'biogas_reactor') {
      if (!simChoice) return;
      if (simChoice === ch.correctChoiceId) submitSuccess();
      else submitFailure();
    }
  };

  const handleCheckSequence = () => {
    if (ch.type !== 'sequence') return;
    const ok = ch.correctOrder.every((id, idx) => orderIds[idx] === id);
    if (ok) submitSuccess();
    else submitFailure();
  };

  const moveOrder = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= orderIds.length) return;
    const next = [...orderIds];
    [next[index], next[target]] = [next[target], next[index]];
    setOrderIds(next);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 sm:p-6">
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-5 py-4 bg-slate-900">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-sky-400 font-medium">
              <span>{zone?.title}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">+{node.points} Poin</span>
              {alreadyCompleted && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-400 font-semibold">Sudah Diselesaikan</span>
                </>
              )}
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-white">{node.title}</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Jendela Misi"
            className="min-h-[40px] min-w-[40px] rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scroll p-5 space-y-5">
          {/* Brief Science Material */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-400">
              <FlaskConical className="w-4 h-4" />
              <span>Fakta Ilmiah & Konsep Kunci</span>
            </div>
            {node.briefMaterial.map((para, i) => (
              <p key={i} className="text-sm text-slate-200 leading-relaxed">
                {para}
              </p>
            ))}
            <p className="text-xs text-amber-300/95 pt-1 font-medium">
              Catatan Penting: {node.factHighlight}
            </p>
          </div>

          {/* Challenge Body */}
          <div className="space-y-4">
            <h3 className="font-display text-base font-semibold text-white leading-snug">
              {ch.question}
            </h3>

            {/* 1. QUIZ */}
            {ch.type === 'quiz' && (
              <div className="space-y-2.5">
                {ch.options.map((opt, idx) => {
                  const active = selectedIdx === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors cursor-pointer ${
                        active
                          ? 'border-teal-400 bg-teal-500/15 text-white font-medium'
                          : 'border-slate-700/80 bg-slate-800/60 hover:bg-slate-800 text-slate-200'
                      }`}
                    >
                      <span className="font-mono-tabular text-sky-400 mr-2.5 font-semibold">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      {opt}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={handleCheckQuiz}
                  disabled={selectedIdx === null}
                  className="mt-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 disabled:opacity-45 text-slate-950 font-semibold text-sm cursor-pointer"
                >
                  Periksa Jawaban
                </button>
              </div>
            )}

            {/* 2. CALCULATION */}
            {ch.type === 'calculation' && (
              <form onSubmit={handleCheckCalc} className="space-y-3">
                <div className="rounded-lg border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 text-xs font-mono-tabular text-sky-300">
                  Rumus: {ch.formulaHint}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={calcInput}
                    onChange={(e) => setCalcInput(e.target.value)}
                    placeholder="Ketik hasil perhitungan..."
                    className="flex-1 min-w-[180px] min-h-[44px] rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-base font-mono-tabular text-white focus:outline-none focus:border-teal-400"
                  />
                  <span className="text-sm font-semibold text-slate-300">{ch.unit}</span>
                  <button
                    type="submit"
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm cursor-pointer"
                  >
                    Hitung & Cek
                  </button>
                </div>
              </form>
            )}

            {/* 3. SIMULATION */}
            {ch.type === 'simulation' && ch.simKind === 'water_safety' && ch.parameters && (
              <div className="space-y-4">
                {ch.parameters.map((param) => {
                  const val = simValues[param.id] ?? param.defaultValue;
                  const inTarget = val >= param.targetMin && val <= param.targetMax;
                  return (
                    <div
                      key={param.id}
                      className="rounded-xl border border-slate-800 bg-slate-950/65 p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="font-medium text-slate-200">{param.label}</span>
                        <span
                          className={`font-mono-tabular font-semibold ${
                            inTarget ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {val} {param.unit} · {inTarget ? 'Sesuai Standar' : 'Perlu Disesuaikan'}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={param.min}
                        max={param.max}
                        step={param.step}
                        value={val}
                        onChange={(e) =>
                          setSimValues((prev) => ({
                            ...prev,
                            [param.id]: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-teal-400 cursor-pointer"
                      />
                      <div className="flex justify-between text-xs font-mono-tabular text-slate-500">
                        <span>
                          Min: {param.min} {param.unit}
                        </span>
                        <span>
                          Maks: {param.max} {param.unit}
                        </span>
                      </div>
                    </div>
                  );
                })}
                <button
                  type="button"
                  onClick={handleCheckSim}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm cursor-pointer"
                >
                  Uji Sampel Air Sumur
                </button>
              </div>
            )}

            {ch.type === 'simulation' && ch.simKind === 'greenhouse_jar' && ch.choices && (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-sm font-semibold text-sky-300">
                      Panel Percobaan Aktivitas 6.5 (Stoples Kaca di Bawah Matahari)
                    </div>
                    <button
                      type="button"
                      onClick={() => setJarRan(true)}
                      className="min-h-[40px] px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs cursor-pointer"
                    >
                      {jarRan ? 'Ulangi Pengamatan 10 Menit' : 'Mulai Pengamatan 10 Menit'}
                    </button>
                  </div>

                  {jarRan ? (
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="rounded-lg border border-slate-800 bg-slate-900 p-3 space-y-1.5">
                        <div className="font-semibold text-sky-300">Stoples A (Terbuka / Kontrol)</div>
                        <div className="font-mono-tabular text-slate-300">
                          0 mnt: 28,0°C → 4 mnt: 29,5°C → 10 mnt: 31,2°C
                        </div>
                      </div>
                      <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 p-3 space-y-1.5">
                        <div className="font-semibold text-amber-300">Stoples B (Tertutup Plastik)</div>
                        <div className="font-mono-tabular text-amber-100">
                          0 mnt: 28,0°C → 4 mnt: 33,4°C → 10 mnt: 38,6°C
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">
                      Klik tombol "Mulai Pengamatan 10 Menit" untuk merekam suhu kedua stoples tiap 2 menit.
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  {ch.choices.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSimChoice(c.id)}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-sm cursor-pointer ${
                        simChoice === c.id
                          ? 'border-teal-400 bg-teal-500/15 text-white font-medium'
                          : 'border-slate-700/80 bg-slate-800/60 hover:bg-slate-800 text-slate-200'
                      }`}
                    >
                      <div>{c.label}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{c.detail}</div>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleCheckSim}
                  disabled={!simChoice}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 disabled:opacity-45 text-slate-950 font-semibold text-sm cursor-pointer"
                >
                  Simpulkan Hasil Percobaan
                </button>
              </div>
            )}

            {ch.type === 'simulation' && ch.simKind === 'biogas_reactor' && ch.choices && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 space-y-1">
                    <div className="font-semibold text-sky-300">Tabung A (Aliran Oksigen)</div>
                    <p className="text-slate-400">Starter Methanobacterium sp. terkena aliran O₂ berkala.</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 space-y-1">
                    <div className="font-semibold text-emerald-300">Tabung B (Tertutup Rapat)</div>
                    <p className="text-slate-400">Starter Methanobacterium sp. dalam ruang kedap udara (anaerob).</p>
                  </div>
                </div>
                {ch.choices.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSimChoice(c.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm cursor-pointer ${
                      simChoice === c.id
                        ? 'border-teal-400 bg-teal-500/15 text-white font-medium'
                        : 'border-slate-700/80 bg-slate-800/60 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div>{c.label}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{c.detail}</div>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleCheckSim}
                  disabled={!simChoice}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 disabled:opacity-45 text-slate-950 font-semibold text-sm cursor-pointer"
                >
                  Jalankan Reaktor Biogas
                </button>
              </div>
            )}

            {/* 4. SEQUENCE */}
            {ch.type === 'sequence' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-400">
                  Gunakan tombol panah atas/bawah untuk mengurutkan tahapan dari nomor 1 hingga 4.
                </p>
                <div className="space-y-2">
                  {orderIds.map((id, idx) => {
                    const item = ch.items.find((it) => it.id === id);
                    if (!item) return null;
                    return (
                      <div
                        key={id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-2.5"
                      >
                        <div className="flex items-center gap-3 text-sm text-slate-100">
                          <span className="font-mono-tabular font-bold text-amber-400">
                            0{idx + 1}.
                          </span>
                          <span>{item.label}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveOrder(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Naikkan urutan"
                            className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveOrder(idx, 1)}
                            disabled={idx === orderIds.length - 1}
                            aria-label="Turunkan urutan"
                            className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={handleCheckSequence}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm cursor-pointer"
                >
                  Periksa Urutan Konversi
                </button>
              </div>
            )}

            {/* FEEDBACK */}
            {feedback && (
              <div
                className={`rounded-xl border p-4 flex items-start gap-3 ${
                  feedback.ok
                    ? 'border-emerald-500/50 bg-emerald-950/50 text-emerald-100'
                    : 'border-amber-500/50 bg-amber-950/40 text-amber-100'
                }`}
              >
                {feedback.ok ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                ) : attempts > 1 ? (
                  <HelpCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-2 text-sm leading-relaxed">
                  <div className="font-semibold">
                    {feedback.ok ? 'Misi Titik Ini Berhasil!' : 'Coba Periksa Kembali'}
                  </div>
                  <p>{feedback.message}</p>
                  {feedback.ok && (
                    <button
                      type="button"
                      onClick={onClose}
                      className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Kembali ke Dunia 3D</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
