import React, { useState } from 'react';
import { Award, CheckCircle2, Lock, Sparkles, Trophy, X, XCircle } from 'lucide-react';
import {
  FINAL_EXAM_QUESTIONS,
  MISSION_NODES,
  MISSION_ZONES,
} from '../data/curriculumMissions';
import { soundEngine } from '../audio/soundEngine';

interface TreasureEvaluationModalProps {
  open: boolean;
  treasureUnlocked: boolean;
  treasureOpened: boolean;
  completedNodeIds: string[];
  score: number;
  correctCount: number;
  onClose: () => void;
  onUnlockChest: (bonusPoints: number, finalCorrect: number) => void;
}

export const TreasureEvaluationModal: React.FC<TreasureEvaluationModalProps> = ({
  open,
  treasureUnlocked,
  treasureOpened,
  completedNodeIds,
  score,
  correctCount,
  onClose,
  onUnlockChest,
}) => {
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [finalCorrect, setFinalCorrect] = useState(0);
  const [wrongAttemptsOnCurrent, setWrongAttemptsOnCurrent] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [reflectionAction, setReflectionAction] = useState('');
  const [reflectionMessage, setReflectionMessage] = useState('');
  const [reflectionSaved, setReflectionSaved] = useState(false);

  if (!open) return null;

  const collectedArtifacts = MISSION_ZONES.filter((z) => {
    const nodes = MISSION_NODES.filter((n) => n.zoneId === z.id);
    return nodes.every((n) => completedNodeIds.includes(n.id));
  });

  const currentQ = FINAL_EXAM_QUESTIONS[qIdx];

  const handleCheckFinal = () => {
    if (selectedOpt === null || !currentQ) return;
    if (selectedOpt === currentQ.correctIndex) {
      soundEngine.playSuccess();
      const gained = wrongAttemptsOnCurrent ? 0 : 1;
      const nextCorrect = finalCorrect + gained;
      setFinalCorrect(nextCorrect);
      setFeedback({ ok: true, text: currentQ.explanation });
    } else {
      soundEngine.playError();
      setWrongAttemptsOnCurrent(true);
      setFeedback({
        ok: false,
        text: 'Belum tepat. Coba ingat kembali hubungan sebab-akibat antar isu lingkungan pada Bab 6!',
      });
    }
  };

  const handleNextQuestion = () => {
    if (qIdx < FINAL_EXAM_QUESTIONS.length - 1) {
      setQIdx((i) => i + 1);
      setSelectedOpt(null);
      setWrongAttemptsOnCurrent(false);
      setFeedback(null);
    } else {
      soundEngine.playTreasure();
      onUnlockChest(finalCorrect * 50, finalCorrect);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 sm:p-6">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-amber-500/40 bg-slate-900 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-5 py-4">
          <div>
            <div className="text-xs font-medium text-amber-300">
              Gua Bawah Laut & Bangkai Kapal Nusantara
            </div>
            <h2 className="font-display text-xl font-bold text-white">
              {treasureOpened
                ? 'Peti Harta Karun Masa Depan Indonesia Terbuka!'
                : treasureUnlocked
                  ? 'Tantangan Akhir Penyelamat Lingkungan'
                  : 'Peti Harta Karun Masih Terkunci'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Jendela Peti Harta Karun"
            className="min-h-[40px] min-w-[40px] rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scroll p-5 space-y-5">
          {/* CASE 1: LOCKED (< 4 Artifacts) */}
          {!treasureUnlocked && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 flex items-start gap-3.5">
                <Lock className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1.5 text-sm text-slate-200">
                  <p>
                    Perisai pelindung masih menjaga Peti Harta Karun. Kamu harus mengumpulkan{' '}
                    <strong className="text-white">4 Kunci Artefak Pengetahuan</strong> dari seluruh
                    zona petualangan terlebih dahulu.
                  </p>
                  <p className="text-xs text-sky-300 font-mono-tabular">
                    Artefak Terkumpul Saat Ini: {collectedArtifacts.length} / 4
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {MISSION_ZONES.map((z) => {
                  const zoneNodes = MISSION_NODES.filter((n) => n.zoneId === z.id);
                  const doneCount = zoneNodes.filter((n) => completedNodeIds.includes(n.id)).length;
                  const complete = doneCount === zoneNodes.length;
                  return (
                    <div
                      key={z.id}
                      className={`rounded-xl border p-3.5 text-sm ${
                        complete
                          ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-100'
                          : 'border-slate-800 bg-slate-950/60 text-slate-300'
                      }`}
                    >
                      <div className="font-semibold">{z.artifactName}</div>
                      <div className="text-xs font-mono-tabular mt-1">
                        Progres: {doneCount}/{zoneNodes.length} titik selesai
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* CASE 2: UNLOCKED & FINAL 5-QUESTION EXAM */}
          {treasureUnlocked && !treasureOpened && currentQ && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-mono-tabular text-amber-300">
                <span>
                  Soal Tantangan Akhir {qIdx + 1} dari {FINAL_EXAM_QUESTIONS.length}
                </span>
                <span>Skor Sementara: {score}</span>
              </div>

              <h3 className="font-display text-base font-semibold text-white leading-snug">
                {currentQ.question}
              </h3>

              <div className="space-y-2.5">
                {currentQ.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedOpt(idx)}
                    disabled={Boolean(feedback?.ok)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors cursor-pointer ${
                      selectedOpt === idx
                        ? 'border-amber-400 bg-amber-500/15 text-white font-medium'
                        : 'border-slate-700/80 bg-slate-800/60 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <span className="font-mono-tabular text-amber-300 mr-2 font-semibold">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    {opt}
                  </button>
                ))}
              </div>

              {!feedback?.ok && (
                <button
                  type="button"
                  onClick={handleCheckFinal}
                  disabled={selectedOpt === null}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-45 text-slate-950 font-bold text-sm cursor-pointer"
                >
                  Kunci Jawaban
                </button>
              )}

              {feedback && (
                <div
                  className={`rounded-xl border p-4 flex items-start gap-3 ${
                    feedback.ok
                      ? 'border-emerald-500/50 bg-emerald-950/45 text-emerald-100'
                      : 'border-amber-500/50 bg-amber-950/45 text-amber-100'
                  }`}
                >
                  {feedback.ok ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-2.5 text-sm">
                    <p>{feedback.text}</p>
                    {feedback.ok && (
                      <button
                        type="button"
                        onClick={handleNextQuestion}
                        className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
                      >
                        {qIdx < FINAL_EXAM_QUESTIONS.length - 1
                          ? 'Lanjut Soal Berikutnya'
                          : 'Buka Peti Harta Karun!'}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* CASE 3: CHEST OPENED — FINAL REPORT & REFLECTION (HAL. 215) */}
          {treasureOpened && (
            <div className="space-y-5">
              <div className="rounded-xl border border-amber-400/50 bg-amber-950/30 p-4 flex items-start gap-4">
                <Trophy className="w-10 h-10 text-amber-400 shrink-0" />
                <div className="space-y-1">
                  <div className="font-display text-lg font-bold text-amber-200">
                    Selamat, Duta Penyelamat Masa Depan Indonesia!
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    Kamu telah membuktikan bahwa lingkungan bersih, pengendalian iklim, energi terbarukan, dan
                    ketahanan pangan saling terkait dalam menjaga masa depan bumi.
                  </p>
                </div>
              </div>

              {/* Evaluation Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
                  <div className="text-xs text-slate-400">Skor Total</div>
                  <div className="font-mono-tabular text-2xl font-bold text-amber-400 mt-1">
                    {score}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
                  <div className="text-xs text-slate-400">Misi Selesai</div>
                  <div className="font-mono-tabular text-2xl font-bold text-emerald-400 mt-1">
                    4 / 4
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
                  <div className="text-xs text-slate-400">Tepat Percobaan 1</div>
                  <div className="font-mono-tabular text-2xl font-bold text-sky-400 mt-1">
                    {correctCount}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
                  <div className="text-xs text-slate-400">Artefak</div>
                  <div className="font-mono-tabular text-2xl font-bold text-teal-400 mt-1">
                    {collectedArtifacts.length} / 4
                  </div>
                </div>
              </div>

              {/* Collected Artifacts */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-teal-400 flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  <span>Artefak Pengetahuan yang Berhasil Dikumpulkan</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {collectedArtifacts.map((z) => (
                    <div
                      key={z.id}
                      className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs space-y-1"
                    >
                      <div className="font-semibold text-white">{z.artifactName}</div>
                      <div className="text-slate-400">{z.artifactDescription}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Refleksi Akhir Bab (Hal. 215) */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-3">
                <div className="font-display text-sm font-bold text-white">
                  Refleksi Akhir Bab 6 (Hal. 215)
                </div>
                <div className="space-y-2">
                  <label className="block text-xs text-slate-300">
                    1. Apa satu perubahan kecil yang akan kamu mulai hari ini untuk membuat lingkunganmu lebih baik?
                  </label>
                  <input
                    type="text"
                    value={reflectionAction}
                    onChange={(e) => {
                      setReflectionAction(e.target.value);
                      setReflectionSaved(false);
                    }}
                    placeholder="Contoh: Membawa botol minum sendiri & menghabiskan makanan tanpa sisa..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-400"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs text-slate-300">
                    2. Apa pesan penting yang ingin kamu sampaikan kepada teman seusiamu setelah petualangan ini?
                  </label>
                  <input
                    type="text"
                    value={reflectionMessage}
                    onChange={(e) => {
                      setReflectionMessage(e.target.value);
                      setReflectionSaved(false);
                    }}
                    placeholder="Contoh: Langkah kecil setiap hari menyelamatkan masa depan bumi kita..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-400"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setReflectionSaved(true)}
                    disabled={!reflectionAction.trim() && !reflectionMessage.trim()}
                    className="px-4 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 disabled:opacity-45 text-slate-950 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Simpan Komitmen Refleksi</span>
                  </button>
                  {reflectionSaved && (
                    <span className="text-xs text-emerald-400 font-medium">
                      Komitmen tercatat! Diskusikan dengan guru dan teman sekelasmu.
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
