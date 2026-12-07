import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Home,
  Map as MapIcon,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  MISSION_NODES,
  MISSION_ZONES,
  MissionNodeData,
  TREASURE_LOCATION,
} from './data/curriculumMissions';
import { soundEngine } from './audio/soundEngine';
import {
  NearbyTarget,
  SceneController,
  SceneViewport,
  TelemetrySnapshot,
  VirtualInputState,
} from './components/SceneViewport';
import { TouchControls } from './components/TouchControls';
import { OpeningScreen } from './components/OpeningScreen';
import { MissionModal } from './components/MissionModal';
import { MissionMapModal } from './components/MissionMapModal';
import { TreasureEvaluationModal } from './components/TreasureEvaluationModal';

export default function App() {
  const [showOpening, setShowOpening] = useState(true);
  const [completedNodeIds, setCompletedNodeIds] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [treasureOpened, setTreasureOpened] = useState(false);

  const [activeNode, setActiveNode] = useState<MissionNodeData | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [treasureModalOpen, setTreasureModalOpen] = useState(false);

  const [nearbyTarget, setNearbyTarget] = useState<NearbyTarget>(null);
  const [telemetry, setTelemetry] = useState<TelemetrySnapshot>({
    x: -18,
    y: 1.5,
    z: -14,
    isUnderwater: false,
    speed: 0,
  });
  const [notice, setNotice] = useState<string | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [muted, setMuted] = useState(false);
  const [touchMode, setTouchMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  });

  const virtualInputRef = useRef<VirtualInputState>({
    moveX: 0,
    moveY: 0,
    sprint: false,
    up: false,
    down: false,
  });
  const sceneControllerRef = useRef<SceneController | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
    }, 3600);
  }, []);

  const completedZonesCount = useMemo(() => {
    return MISSION_ZONES.filter((z) => {
      const zoneNodes = MISSION_NODES.filter((n) => n.zoneId === z.id);
      return zoneNodes.every((n) => completedNodeIds.includes(n.id));
    }).length;
  }, [completedNodeIds]);

  const treasureUnlocked = completedZonesCount === MISSION_ZONES.length;
  const anyModalOpen = showOpening || activeNode !== null || mapOpen || treasureModalOpen;

  const handleSelectTarget = useCallback((target: NearbyTarget) => {
    if (!target) return;
    if (target.kind === 'mission') {
      setActiveNode(target.node);
    } else if (target.kind === 'treasure') {
      setTreasureModalOpen(true);
    }
  }, []);

  const handleCompleteNode = useCallback(
    (nodeId: string, earnedPoints: number, firstTry: boolean) => {
      setCompletedNodeIds((prev) => {
        if (prev.includes(nodeId)) return prev;
        const next = [...prev, nodeId];

        const nodeObj = MISSION_NODES.find((n) => n.id === nodeId);
        if (nodeObj) {
          const zoneNodes = MISSION_NODES.filter((n) => n.zoneId === nodeObj.zoneId);
          const zoneDone = zoneNodes.every((n) => next.includes(n.id));
          if (zoneDone) {
            const zInfo = MISSION_ZONES.find((z) => z.id === nodeObj.zoneId);
            soundEngine.playPickup();
            const allDone = MISSION_ZONES.every((z) =>
              MISSION_NODES.filter((n) => n.zoneId === z.id).every((n) => next.includes(n.id))
            );
            if (allDone) {
              showNotice(
                `4/4 Artefak Lengkap! Selami Gua Bawah Laut untuk membuka Peti Harta Karun!`
              );
            } else if (zInfo) {
              showNotice(`Artefak Diperoleh: ${zInfo.artifactName}!`);
            }
          }
        }
        return next;
      });
      if (earnedPoints > 0) setScore((s) => s + earnedPoints);
      if (firstTry) setCorrectCount((c) => c + 1);
    },
    [showNotice]
  );

  const handleTravelTo = useCallback(
    (x: number, y: number, z: number, label: string) => {
      sceneControllerRef.current?.teleportTo(x, y, z);
      showNotice(`Berpindah ke ${label}`);
    },
    [showNotice]
  );

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (showOpening || activeNode || treasureModalOpen) return;
      if (e.code === 'KeyM') {
        setMapOpen((prev) => !prev);
      } else if (e.code === 'KeyH') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showOpening, activeNode, treasureModalOpen]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950 select-none">
      {/* Full-Viewport 3D Nusantara World */}
      <SceneViewport
        completedNodeIds={completedNodeIds}
        treasureUnlocked={treasureUnlocked}
        treasureOpened={treasureOpened}
        modalOpen={anyModalOpen}
        virtualInputRef={virtualInputRef}
        controllerRef={sceneControllerRef}
        onNearbyChange={setNearbyTarget}
        onSelectTarget={handleSelectTarget}
        onTelemetry={setTelemetry}
        onNotice={showNotice}
      />

      {/* Minimal Top Bar (Solid rgba surface, zero backdrop-blur over WebGL) */}
      {!showOpening && (
        <header className="fixed top-0 inset-x-0 z-20 flex items-center justify-between gap-4 px-4 py-2.5 bg-slate-950/88 border-b border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-display font-bold text-sm sm:text-base text-white whitespace-nowrap shrink-0">
              Masa Depan Indonesia 3D
            </span>
            <span className="hidden md:inline text-xs text-slate-400 font-mono-tabular whitespace-nowrap truncate">
              Skor {score} · Artefak {completedZonesCount}/4 · Titik {completedNodeIds.length}/
              {MISSION_NODES.length} ·{' '}
              {telemetry.isUnderwater
                ? `Menyelam ${Math.abs(Math.round(telemetry.y))} m`
                : 'Daratan / Permukaan'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMapOpen(true)}
              className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MapIcon className="w-4 h-4" />
              <span>Peta Misi</span>
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Aktifkan Suara' : 'Matikan Suara'}
              className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 flex items-center justify-center cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-sky-400" />}
            </button>

            <button
              type="button"
              onClick={() => setShowOpening(true)}
              aria-label="Halaman Pembuka"
              className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 flex items-center justify-center cursor-pointer"
            >
              <Home className="w-4 h-4" />
            </button>
          </div>
        </header>
      )}

      {/* Compact Mobile Progress Line under Top Bar */}
      {!showOpening && (
        <div className="md:hidden fixed top-14 left-3 z-20 px-3 py-1 rounded-lg bg-slate-950/88 border border-slate-800 text-[11px] font-mono-tabular text-slate-200">
          Skor {score} · Artefak {completedZonesCount}/4 · Titik {completedNodeIds.length}/12
        </div>
      )}

      {/* Transient Notice Banner */}
      {!showOpening && notice && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-30 max-w-md px-4 py-2.5 rounded-xl bg-slate-900/95 border border-teal-500/50 text-xs sm:text-sm font-medium text-teal-100 shadow-xl text-center">
          {notice}
        </div>
      )}

      {/* Contextual Proximity Prompt */}
      {!showOpening && !anyModalOpen && nearbyTarget && (
        <div className="fixed bottom-28 sm:bottom-24 left-1/2 -translate-x-1/2 z-20">
          <button
            type="button"
            onClick={() => handleSelectTarget(nearbyTarget)}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center gap-2 shadow-xl whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>
              {nearbyTarget.kind === 'mission'
                ? `Periksa: ${nearbyTarget.node.shortLabel} [E]`
                : treasureUnlocked
                  ? 'Buka Peti Harta Karun [E]'
                  : 'Periksa Peti Terkunci [E]'}
            </span>
          </button>
        </div>
      )}

      {/* Virtual Touch Controls (Mobile or Toggled On) */}
      {!showOpening && !anyModalOpen && touchMode && (
        <TouchControls
          virtualInputRef={virtualInputRef}
          isUnderwater={telemetry.isUnderwater}
          hasNearbyTarget={Boolean(nearbyTarget)}
          onInspect={() => handleSelectTarget(nearbyTarget)}
        />
      )}

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      {!showOpening && (
        <div
          className={`fixed bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center transition-transform duration-200 ${
            dockCollapsed ? 'translate-y-[calc(100%-30px)]' : 'translate-y-0'
          }`}
          style={{ maxWidth: 'min(920px, 95vw)' }}
        >
          <button
            type="button"
            onClick={() => setDockCollapsed((c) => !c)}
            className="px-3.5 py-1 rounded-t-lg bg-slate-900/95 border border-b-0 border-slate-700 text-[11px] font-medium text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>{dockCollapsed ? 'Tampilkan Kontrol' : 'Sembunyikan Kontrol'}</span>
          </button>

          <div className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3 py-2 flex flex-wrap items-center justify-center gap-2 shadow-xl">
            {MISSION_ZONES.map((z) => {
              const zoneNodes = MISSION_NODES.filter((n) => n.zoneId === z.id);
              const done = zoneNodes.filter((n) => completedNodeIds.includes(n.id)).length;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() =>
                    handleTravelTo(z.spawnPoint[0], z.spawnPoint[1], z.spawnPoint[2], z.locationName)
                  }
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>
                    {z.number}. {z.id === 'sungai' ? 'Sungai' : z.id === 'karang' ? 'Karang' : z.id === 'energi' ? 'Energi' : 'Pangan'}
                  </span>
                  <span className="font-mono-tabular text-sky-400">
                    {done}/{zoneNodes.length}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                const [sx, sy, sz] = TREASURE_LOCATION.spawnPoint;
                handleTravelTo(sx, sy, sz, 'Gua Bawah Laut');
              }}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                treasureUnlocked
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-slate-900 text-amber-300 border-amber-500/40 hover:bg-slate-800'
              }`}
            >
              Gua Harta Karun
            </button>

            <button
              type="button"
              onClick={() => setTouchMode((t) => !t)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                touchMode
                  ? 'bg-teal-500/20 border-teal-400 text-teal-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>{touchMode ? 'Joystick: Aktif' : 'Joystick Sentuh'}</span>
            </button>

            <span className="hidden lg:inline text-[11px] text-slate-400 pl-1 whitespace-nowrap">
              WASD Gerak · Shift Lari · Spasi Lompat/Naik · C Selam · E Periksa · Drag Putar Kamera
            </span>
          </div>
        </div>
      )}

      {/* Opening Story, Controls & Curriculum Screen */}
      {showOpening && (
        <OpeningScreen
          hasProgress={completedNodeIds.length > 0}
          onStart={() => setShowOpening(false)}
        />
      )}

      {/* Active Mission Node Interaction Modal */}
      <MissionModal
        node={activeNode}
        alreadyCompleted={activeNode ? completedNodeIds.includes(activeNode.id) : false}
        onClose={() => setActiveNode(null)}
        onComplete={handleCompleteNode}
      />

      {/* Nusantara Mission Map & Zone Teleport Modal */}
      <MissionMapModal
        open={mapOpen}
        completedNodeIds={completedNodeIds}
        playerPos={{ x: telemetry.x, z: telemetry.z }}
        treasureUnlocked={treasureUnlocked}
        onClose={() => setMapOpen(false)}
        onTravelTo={handleTravelTo}
      />

      {/* Final Treasure Chest Evaluation & Reflection Modal */}
      <TreasureEvaluationModal
        open={treasureModalOpen}
        treasureUnlocked={treasureUnlocked}
        treasureOpened={treasureOpened}
        completedNodeIds={completedNodeIds}
        score={score}
        correctCount={correctCount}
        onClose={() => setTreasureModalOpen(false)}
        onUnlockChest={(bonus, finalOk) => {
          setScore((s) => s + bonus);
          setCorrectCount((c) => c + finalOk);
          setTreasureOpened(true);
        }}
      />
    </div>
  );
}
