import React from 'react';
import { CheckCircle2, Lock, MapPin, Navigation, Unlock, X } from 'lucide-react';
import {
  MISSION_NODES,
  MISSION_ZONES,
  MissionZoneId,
  TREASURE_LOCATION,
} from '../data/curriculumMissions';

interface MissionMapModalProps {
  open: boolean;
  completedNodeIds: string[];
  playerPos: { x: number; z: number };
  treasureUnlocked: boolean;
  onClose: () => void;
  onTravelTo: (x: number, y: number, z: number, label: string) => void;
}

export const MissionMapModal: React.FC<MissionMapModalProps> = ({
  open,
  completedNodeIds,
  playerPos,
  treasureUnlocked,
  onClose,
  onTravelTo,
}) => {
  if (!open) return null;

  const isZoneComplete = (zoneId: MissionZoneId) => {
    const nodes = MISSION_NODES.filter((n) => n.zoneId === zoneId);
    return nodes.every((n) => completedNodeIds.includes(n.id));
  };

  // Convert world coords [-75..75] to 0..100% map coordinates
  const toMapPct = (x: number, z: number) => ({
    left: `${Math.min(94, Math.max(6, ((x + 75) / 150) * 100))}%`,
    top: `${Math.min(94, Math.max(6, ((z + 68) / 145) * 100))}%`,
  });

  const playerPct = toMapPct(playerPos.x, playerPos.z);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 sm:p-6">
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-5 py-4">
          <div>
            <div className="text-xs text-sky-400 font-medium">
              Navigasi Kepulauan Nusantara 3D
            </div>
            <h2 className="font-display text-xl font-bold text-white">
              Peta Perjalanan & Progres Misi
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Peta Misi"
            className="min-h-[40px] min-w-[40px] rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scroll p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Topographic Nusantara Schematic Map */}
          <div className="lg:col-span-6 flex flex-col gap-3">
            <div
              className="relative w-full aspect-square rounded-2xl border border-slate-700 overflow-hidden"
              style={{
                background:
                  'radial-gradient(circle at 50% 62%, #073352 0%, #05223a 58%, #031526 100%)',
              }}
            >
              {/* Schematic landmass contours */}
              <div
                title="Gunung Bromo"
                className="absolute rounded-full bg-amber-900/50 border border-amber-500/40"
                style={{ left: '10%', top: '8%', width: '24%', height: '22%' }}
              />
              <div
                className="absolute text-[10px] font-semibold text-amber-300"
                style={{ left: '12%', top: '12%' }}
              >
                Gunung Bromo
              </div>

              <div
                className="absolute rounded-3xl bg-emerald-800/45 border border-emerald-500/35"
                style={{ left: '24%', top: '24%', width: '26%', height: '24%' }}
              />
              <div
                className="absolute rounded-3xl bg-emerald-800/45 border border-amber-500/35"
                style={{ left: '58%', top: '22%', width: '28%', height: '24%' }}
              />
              <div
                className="absolute rounded-3xl bg-emerald-800/45 border border-teal-500/35"
                style={{ left: '16%', top: '52%', width: '22%', height: '20%' }}
              />
              <div
                className="absolute rounded-full bg-cyan-500/15 border border-cyan-400/30"
                style={{ left: '38%', top: '52%', width: '32%', height: '22%' }}
              />

              {/* Mission Node Pins */}
              {MISSION_NODES.map((n) => {
                const done = completedNodeIds.includes(n.id);
                const pos = toMapPct(n.position[0], n.position[2]);
                return (
                  <button
                    key={n.id}
                    type="button"
                    title={n.title}
                    onClick={() => {
                      onTravelTo(n.position[0] + 2.5, n.position[1] + 1.5, n.position[2] - 2.5, n.shortLabel);
                      onClose();
                    }}
                    style={{ left: pos.left, top: pos.top, transform: 'translate(-50%, -50%)' }}
                    className={`absolute w-4 h-4 rounded-full border-2 transition-transform hover:scale-125 cursor-pointer ${
                      done
                        ? 'bg-emerald-400 border-white'
                        : 'bg-sky-400 border-slate-950'
                    }`}
                  />
                );
              })}

              {/* Treasure Pin */}
              <button
                type="button"
                title={TREASURE_LOCATION.title}
                onClick={() => {
                  const [sx, sy, sz] = TREASURE_LOCATION.spawnPoint;
                  onTravelTo(sx, sy, sz, 'Gua Bawah Laut');
                  onClose();
                }}
                style={{
                  ...toMapPct(TREASURE_LOCATION.position[0], TREASURE_LOCATION.position[2]),
                  transform: 'translate(-50%, -50%)',
                }}
                className={`absolute w-6 h-6 rounded-lg border-2 flex items-center justify-center cursor-pointer ${
                  treasureUnlocked
                    ? 'bg-amber-400 border-white text-slate-950'
                    : 'bg-slate-800 border-amber-400/60 text-amber-300'
                }`}
              >
                {treasureUnlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              </button>

              {/* Player Marker */}
              <div
                style={{ left: playerPct.left, top: playerPct.top, transform: 'translate(-50%, -50%)' }}
                className="pointer-events-none absolute w-5 h-5 rounded-full bg-white border-2 border-teal-500 shadow-md flex items-center justify-center"
              >
                <div className="w-2 h-2 rounded-full bg-teal-600" />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 px-1">
              <span>Titik Putih: Posisi Penjelajah</span>
              <span>Biru: Belum · Hijau: Selesai</span>
              <span>Klik titik untuk pindah cepat</span>
            </div>
          </div>

          {/* Right: Zone List & Teleport Controls */}
          <div className="lg:col-span-6 space-y-3">
            {MISSION_ZONES.map((z) => {
              const zoneNodes = MISSION_NODES.filter((n) => n.zoneId === z.id);
              const doneCount = zoneNodes.filter((n) => completedNodeIds.includes(n.id)).length;
              const finished = isZoneComplete(z.id);
              return (
                <div
                  key={z.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 flex flex-col gap-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-mono-tabular text-sky-400">
                        <span>Misi 0{z.number}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {doneCount}/{zoneNodes.length} Titik Selesai
                        </span>
                      </div>
                      <h3 className="font-display text-sm font-bold text-white mt-0.5">
                        {z.title.replace(/^Misi \d+: /, '')}
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">{z.locationName}</p>
                    </div>
                    {finished ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                      <MapPin className="w-5 h-5 text-sky-400 shrink-0" />
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-xs text-amber-300">
                      Artefak: {finished ? z.artifactName : 'Terkunci'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onTravelTo(z.spawnPoint[0], z.spawnPoint[1], z.spawnPoint[2], z.locationName);
                        onClose();
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-teal-500 hover:text-slate-950 border border-slate-700 text-xs font-semibold text-slate-100 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Menuju Zona</span>
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Final Treasure Location Card */}
            <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-amber-300">
                  Lokasi Akhir · Laut Dalam
                </div>
                <div className="font-display text-sm font-bold text-white">
                  {TREASURE_LOCATION.title}
                </div>
                <div className="text-xs text-slate-300 mt-0.5">
                  {treasureUnlocked
                    ? '4 Artefak Lengkap! Siap menyelesaikan Tantangan Akhir.'
                    : 'Selesaikan 4 Misi terlebih dahulu untuk membuka perisai peti.'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const [sx, sy, sz] = TREASURE_LOCATION.spawnPoint;
                  onTravelTo(sx, sy, sz, 'Gua Bawah Laut');
                  onClose();
                }}
                className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Selam ke Gua</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
