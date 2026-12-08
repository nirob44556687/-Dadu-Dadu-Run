import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Calendar,
  Home,
  Play,
  PlayCircle,
  RotateCcw,
  Settings,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CoinIcon,
  CrownSpriteIcon,
  GameLogo,
  HeartSpriteIcon,
  MedalSpriteIcon,
  ShopSpriteIcon,
} from './components/GameLogo';
import { HudOverlay } from './components/HudOverlay';
import {
  DailyRewardsModal,
  MissionsModal,
  SettingsModal,
  ShopModal,
} from './components/Modals';
import { OfflineIndicator, PWAInstallButton } from './components/PWAControls';
import { RunnerCanvas } from './components/RunnerCanvas';
import { WebAdOverlay } from './components/WebAdOverlay';
import { adMobService, RewardedAdResult, WebAdRequest } from './game/admob';
import { soundEngine } from './game/audio';
import {
  DEFAULT_SAVE_DATA,
  getTodayDateStr,
  loadSaveData,
  persistSaveData,
} from './game/storage';
import {
  CHARACTERS,
  CharacterId,
  DAILY_REWARDS,
  GamePhase,
  HudState,
  MISSIONS_LIST,
  ModalScreen,
  PowerUpType,
  RunSummary,
  SaveData,
  SHOP_UPGRADES,
  ShopItemId,
} from './game/types';

const INITIAL_HUD: HudState = {
  coins: 0,
  bags: 0,
  distance: 0,
  score: 0,
  obstaclesAvoided: 0,
  activePowerUps: [],
  dadiProximity: 0.4,
  speedKmh: 34,
};

const REVIVE_COIN_COST = 150;

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadSaveData());
  const [phase, setPhase] = useState<GamePhase>('menu');
  const [modal, setModal] = useState<ModalScreen>('none');
  const [shopInitialTab, setShopInitialTab] = useState<'characters' | 'boosters'>('characters');
  const [runId, setRunId] = useState(1);
  const [reviveToken, setReviveToken] = useState(0);
  const [initialPowerUps, setInitialPowerUps] = useState<PowerUpType[]>([]);
  const [hud, setHud] = useState<HudState>(INITIAL_HUD);
  const [summary, setSummary] = useState<RunSummary | null>(null);
  const [coinsDoubledThisRun, setCoinsDoubledThisRun] = useState(false);
  const [adBusy, setAdBusy] = useState(false);
  const [adMessage, setAdMessage] = useState<string | null>(null);
  const [activeWebAd, setActiveWebAd] = useState<{
    request: WebAdRequest;
    resolve: (res: RewardedAdResult) => void;
  } | null>(null);
  const completedRunsRef = useRef(0);

  useEffect(() => {
    adMobService.registerWebAdPresenter(
      (request) =>
        new Promise<RewardedAdResult>((resolve) => {
          soundEngine.pauseMusic();
          setActiveWebAd({ request, resolve });
        })
    );
    void adMobService.initialize();
    return () => {
      adMobService.registerWebAdPresenter(null);
    };
  }, []);

  useEffect(() => {
    soundEngine.setSettings(save.settings.musicEnabled, save.settings.sfxEnabled);
  }, [save.settings.musicEnabled, save.settings.sfxEnabled]);

  // Auto-pause run & audio when phone screen locks or app goes to background
  useEffect(() => {
    const onHide = () => {
      if (document.hidden && phase === 'playing') {
        soundEngine.pauseMusic();
        setPhase('paused');
      }
    };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, [phase]);

  const updateSave = useCallback((updater: (prev: SaveData) => SaveData) => {
    setSave((prev) => {
      const next = updater(prev);
      persistSaveData(next);
      return next;
    });
  }, []);

  const startNewRun = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playButtonClick();

    // Consume any purchased headstart boosters for this run
    const startPowers: PowerUpType[] = [];
    let consumedShield = false;
    let consumedMagnet = false;

    if ((save.purchasedItems.headstart_shield ?? 0) > 0) {
      startPowers.push('shield');
      consumedShield = true;
    }
    if ((save.purchasedItems.magnet_boost ?? 0) > 0) {
      startPowers.push('magnet');
      consumedMagnet = true;
    }

    if (consumedShield || consumedMagnet) {
      updateSave((prev) => ({
        ...prev,
        purchasedItems: {
          ...prev.purchasedItems,
          headstart_shield: Math.max(
            0,
            (prev.purchasedItems.headstart_shield ?? 0) - (consumedShield ? 1 : 0)
          ),
          magnet_boost: Math.max(
            0,
            (prev.purchasedItems.magnet_boost ?? 0) - (consumedMagnet ? 1 : 0)
          ),
        },
      }));
    }

    setInitialPowerUps(startPowers);
    setSummary(null);
    setCoinsDoubledThisRun(false);
    setAdMessage(null);
    setModal('none');
    setRunId((n) => n + 1);
    setPhase('playing');
    soundEngine.startMusic();
  }, [save.purchasedItems, updateSave]);

  const handleTogglePause = useCallback(() => {
    soundEngine.playButtonClick();
    setPhase((cur) => {
      if (cur === 'playing') {
        soundEngine.pauseMusic();
        return 'paused';
      }
      if (cur === 'paused') {
        soundEngine.startMusic();
        return 'playing';
      }
      return cur;
    });
  }, []);

  const handleGoHome = useCallback(() => {
    soundEngine.playButtonClick();
    soundEngine.stopMusic();
    setAdMessage(null);
    setModal('none');
    setRunId((n) => n + 1);
    setPhase('menu');
  }, []);

  const handleGameOver = useCallback(
    (runData: RunSummary) => {
      soundEngine.stopMusic();
      completedRunsRef.current += 1;
      let isNewBestScore = false;
      let isNewBestDistance = false;

      updateSave((prev) => {
        isNewBestScore = runData.score > prev.bestScore;
        isNewBestDistance = runData.distance > prev.bestDistance;
        return {
          ...prev,
          totalCoins: prev.totalCoins + runData.coins,
          bestScore: Math.max(prev.bestScore, runData.score),
          bestDistance: Math.max(prev.bestDistance, runData.distance),
          missionProgress: {
            coins: prev.missionProgress.coins + runData.coins,
            distance: prev.missionProgress.distance + runData.distance,
            bags: prev.missionProgress.bags + runData.bags,
            obstacles: prev.missionProgress.obstacles + runData.obstaclesAvoided,
            games: prev.missionProgress.games + 1,
          },
        };
      });

      setSummary({
        ...runData,
        isNewBestScore,
        isNewBestDistance,
      });
      setCoinsDoubledThisRun(false);
      setAdMessage(null);
      setPhase('gameover');

      // Show Interstitial Ad once every 2 runs after Game Over (never before run 1, never mid-run)
      void adMobService.maybeShowInterstitialAfterRun(completedRunsRef.current);
    },
    [updateSave]
  );

  const handleRevive = useCallback(() => {
    soundEngine.unlock();
    const hasHeart = (save.purchasedItems.revive_heart ?? 0) > 0;
    if (!hasHeart && save.totalCoins < REVIVE_COIN_COST) return;

    updateSave((prev) => {
      if ((prev.purchasedItems.revive_heart ?? 0) > 0) {
        return {
          ...prev,
          purchasedItems: {
            ...prev.purchasedItems,
            revive_heart: prev.purchasedItems.revive_heart - 1,
          },
        };
      }
      return {
        ...prev,
        totalCoins: prev.totalCoins - REVIVE_COIN_COST,
      };
    });

    setSummary(null);
    setAdMessage(null);
    setReviveToken((t) => t + 1);
    setPhase('playing');
    soundEngine.startMusic();
  }, [save.purchasedItems.revive_heart, save.totalCoins, updateSave]);

  const handleWatchAdRevive = useCallback(async () => {
    if (adBusy) return;
    soundEngine.unlock();
    soundEngine.playButtonClick();
    setAdBusy(true);
    setAdMessage(null);

    const res = await adMobService.showRewardedAd();
    setAdBusy(false);

    if (res.rewarded) {
      setSummary(null);
      setAdMessage(null);
      setReviveToken((t) => t + 1);
      setPhase('playing');
      soundEngine.startMusic();
    } else {
      setAdMessage(res.error ?? 'Could not play ad. Please try again.');
    }
  }, [adBusy]);

  const handleWatchAdDoubleCoins = useCallback(async () => {
    if (adBusy || !summary || summary.coins <= 0 || coinsDoubledThisRun) return;
    soundEngine.unlock();
    soundEngine.playButtonClick();
    setAdBusy(true);
    setAdMessage(null);

    const res = await adMobService.showRewardedAd();
    setAdBusy(false);

    if (res.rewarded) {
      const bonus = summary.coins;
      soundEngine.playCoin(true);
      updateSave((prev) => ({
        ...prev,
        totalCoins: prev.totalCoins + bonus,
        missionProgress: {
          ...prev.missionProgress,
          coins: prev.missionProgress.coins + bonus,
        },
      }));
      setSummary((prev) => (prev ? { ...prev, coins: prev.coins * 2 } : prev));
      setCoinsDoubledThisRun(true);
      setAdMessage(`Doubled! +${bonus} bonus coins added!`);
    } else {
      setAdMessage(res.error ?? 'Could not play ad. Please try again.');
    }
  }, [adBusy, summary, coinsDoubledThisRun, updateSave]);

  const handleWatchAdShopCoins = useCallback(async () => {
    if (adBusy) return;
    soundEngine.unlock();
    soundEngine.playButtonClick();
    setAdBusy(true);
    setAdMessage(null);

    const res = await adMobService.showRewardedAd();
    setAdBusy(false);

    if (res.rewarded) {
      soundEngine.playCoin(true);
      updateSave((prev) => ({
        ...prev,
        totalCoins: prev.totalCoins + 100,
        missionProgress: {
          ...prev.missionProgress,
          coins: prev.missionProgress.coins + 100,
        },
      }));
      setAdMessage('+100 Free Coins claimed!');
    } else {
      setAdMessage(res.error ?? 'Could not play ad. Please try again.');
    }
  }, [adBusy, updateSave]);

  const handleSelectCharacter = useCallback(
    (id: CharacterId) => {
      soundEngine.playButtonClick();
      updateSave((prev) => ({ ...prev, selectedCharacter: id }));
    },
    [updateSave]
  );

  const handleBuyCharacter = useCallback(
    (id: CharacterId) => {
      const def = CHARACTERS.find((c) => c.id === id);
      if (!def || save.totalCoins < def.price || save.unlockedCharacters.includes(id)) return;
      soundEngine.playPowerUp();
      updateSave((prev) => ({
        ...prev,
        totalCoins: prev.totalCoins - def.price,
        unlockedCharacters: [...prev.unlockedCharacters, id],
        selectedCharacter: id,
      }));
    },
    [save.totalCoins, save.unlockedCharacters, updateSave]
  );

  const handleBuyItem = useCallback(
    (id: ShopItemId) => {
      const def = SHOP_UPGRADES.find((u) => u.id === id);
      if (!def) return;
      const owned = save.purchasedItems[id] ?? 0;
      if (owned >= def.maxStack || save.totalCoins < def.price) return;
      soundEngine.playCoin(true);
      updateSave((prev) => ({
        ...prev,
        totalCoins: prev.totalCoins - def.price,
        purchasedItems: {
          ...prev.purchasedItems,
          [id]: (prev.purchasedItems[id] ?? 0) + 1,
        },
      }));
    },
    [save.purchasedItems, save.totalCoins, updateSave]
  );

  const handleClaimMission = useCallback(
    (missionId: string) => {
      const m = MISSIONS_LIST.find((x) => x.id === missionId);
      if (!m || save.claimedMissions.includes(missionId)) return;
      soundEngine.playPowerUp();
      updateSave((prev) => ({
        ...prev,
        totalCoins: prev.totalCoins + m.rewardCoins,
        claimedMissions: [...prev.claimedMissions, missionId],
      }));
    },
    [save.claimedMissions, updateSave]
  );

  const handleClaimDaily = useCallback(() => {
    const today = getTodayDateStr();
    if (save.lastDailyClaimDate === today) return;
    const reward = DAILY_REWARDS[save.dailyStreakDay % 7];
    soundEngine.playPowerUp();
    updateSave((prev) => ({
      ...prev,
      totalCoins: prev.totalCoins + reward.coins,
      dailyStreakDay: prev.dailyStreakDay + 1,
      lastDailyClaimDate: today,
    }));
  }, [save.dailyStreakDay, save.lastDailyClaimDate, updateSave]);

  const handleToggleMusic = useCallback(() => {
    soundEngine.playButtonClick();
    updateSave((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        musicEnabled: !prev.settings.musicEnabled,
      },
    }));
  }, [updateSave]);

  const handleToggleSfx = useCallback(() => {
    updateSave((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        sfxEnabled: !prev.settings.sfxEnabled,
      },
    }));
  }, [updateSave]);

  const handleResetSave = useCallback(() => {
    const fresh = structuredClone(DEFAULT_SAVE_DATA);
    persistSaveData(fresh);
    setSave(fresh);
  }, []);

  // Keyboard Enter/Space shortcut on Menu
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase === 'menu' && modal === 'none' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startNewRun();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, modal, startNewRun]);

  const dailyReady = save.lastDailyClaimDate !== getTodayDateStr();
  const claimableMissions = MISSIONS_LIST.filter(
    (m) =>
      !save.claimedMissions.includes(m.id) &&
      (save.missionProgress[m.metric] ?? 0) >= m.target
  ).length;
  const activeCharDef =
    CHARACTERS.find((c) => c.id === save.selectedCharacter) ?? CHARACTERS[0];

  const heartsLeft = save.purchasedItems.revive_heart ?? 0;
  const canReviveWithCoins = save.totalCoins >= REVIVE_COIN_COST;

  return (
    <div className="relative flex h-[100dvh] w-screen items-center justify-center bg-[#091122] overflow-hidden">
      {/* Subtle Desktop City Road Backdrop (outside the 9:16 mobile frame) */}
      <img
        src="/sprites/road_bg.jpg"
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none absolute inset-0 hidden h-full w-full object-cover opacity-25 sm:block"
      />

      {/* Vertical Fullscreen Mobile Game Frame (edge-to-edge 20:9 on mobile, centered portrait on desktop) */}
      <div className="relative h-full w-full max-w-full sm:max-w-[calc(100dvh*9/16)] sm:aspect-[9/16] overflow-hidden bg-sky-400 shadow-[0_0_50px_rgba(0,0,0,0.7)] sm:rounded-2xl sm:border-[3px] sm:border-slate-700">
        {/* Isolated 3D WebGL Canvas */}
        <RunnerCanvas
          phase={phase}
          selectedCharacter={save.selectedCharacter}
          runId={runId}
          reviveToken={reviveToken}
          initialPowerUps={initialPowerUps}
          onHudUpdate={setHud}
          onGameOver={handleGameOver}
          onTogglePause={handleTogglePause}
        />

        {/* Offline Mode Status Badge */}
        <OfflineIndicator />

        {/* MAIN MENU OVERLAY */}
        {phase === 'menu' && (
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between px-3.5 pt-[max(0.875rem,env(safe-area-inset-top))] pb-[max(0.875rem,env(safe-area-inset-bottom))]">
            {/* Top Status & Logo */}
            <div className="flex flex-col items-center">
              <div className="flex w-full items-center justify-between gap-1.5">
                <div className="pointer-events-auto flex items-center gap-1 rounded-xl border-2 border-amber-300 bg-[#1e3a8a]/90 py-1 pl-2.5 pr-1 shadow">
                  <CoinIcon className="w-5 h-5 shrink-0" />
                  <span className="font-cartoon text-sm font-black text-amber-200 tabular-nums">
                    {save.totalCoins.toLocaleString()}
                  </span>
                  <button
                    type="button"
                    disabled={adBusy}
                    onClick={handleWatchAdShopCoins}
                    className="ml-0.5 inline-flex items-center gap-0.5 rounded-lg border border-lime-200 bg-emerald-500 px-1.5 py-0.5 font-cartoon text-[10px] font-black text-slate-950 active:scale-95 disabled:opacity-60"
                    title="Watch Video Ad for +100 Free Coins"
                  >
                    <PlayCircle className="h-3 w-3" />
                    +100
                  </button>
                </div>

                <div className="flex items-center gap-1 rounded-xl border-2 border-sky-300 bg-[#1e3a8a]/90 px-2.5 py-1 shadow">
                  <CrownSpriteIcon className="w-4 h-4 shrink-0" />
                  <span className="text-[10px] font-bold uppercase text-sky-200">Best</span>
                  <span className="font-cartoon text-sm font-black text-white tabular-nums">
                    {save.bestDistance} m
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playButtonClick();
                    setModal('settings');
                  }}
                  className="pointer-events-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-sky-200 bg-blue-600 text-white shadow active:scale-95"
                  aria-label="Settings"
                >
                  <Settings className="h-5 w-5" />
                </button>
              </div>

              {adMessage && modal === 'none' && (
                <div className="pointer-events-auto mt-1.5 rounded-lg border border-amber-300 bg-slate-950/90 px-3 py-1 text-center text-xs font-extrabold text-amber-200 shadow-lg">
                  {adMessage}
                </div>
              )}

              <div className="mt-2 flex flex-col items-center">
                <GameLogo />
                <div className="pointer-events-auto mt-1">
                  <PWAInstallButton compact />
                </div>
              </div>
            </div>

            {/* Bottom Controls Cluster (Center road stays wide open for Dadu & Dadi!) */}
            <div className="pointer-events-auto flex flex-col gap-2.5">
              {/* Active Runner Strip with Original Dadu & Dadi Sprites */}
              <div className="flex items-center justify-between gap-2 rounded-xl border-2 border-blue-400/70 bg-[#0f172a]/85 px-2.5 py-1.5">
                <div className="flex min-w-0 items-center gap-2">
                  <div className="flex shrink-0 items-center -space-x-2">
                    <img
                      src="/sprites/dadi.png"
                      alt="Dadi"
                      draggable={false}
                      className="h-11 w-11 select-none object-contain drop-shadow"
                    />
                    <img
                      src={activeCharDef.portraitSprite}
                      alt={activeCharDef.name}
                      draggable={false}
                      className="h-12 w-12 select-none object-contain drop-shadow"
                    />
                  </div>
                  <span className="truncate text-xs font-extrabold text-sky-200">
                    Runner:{' '}
                    <strong className="text-amber-300">{activeCharDef.name}</strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playButtonClick();
                    setShopInitialTab('characters');
                    setModal('shop');
                  }}
                  className="shrink-0 rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-black uppercase text-white active:scale-95"
                >
                  Change
                </button>
              </div>

              {/* Big Green PLAY CTA */}
              <button
                type="button"
                onClick={startNewRun}
                className="flex w-full items-center justify-center gap-2.5 rounded-2xl border-4 border-lime-200 bg-gradient-to-b from-lime-400 to-emerald-600 py-3.5 font-cartoon text-2xl font-black uppercase tracking-wider text-slate-950 shadow-[0_6px_0_#14532d] active:translate-y-1 active:shadow-[0_2px_0_#14532d] transition-transform"
              >
                <Play className="h-7 w-7 fill-current" />
                PLAY NOW
              </button>

              {/* 4 Bottom Feature Buttons */}
              <div className="grid grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playButtonClick();
                    setShopInitialTab('characters');
                    setModal('shop');
                  }}
                  className="flex flex-col items-center justify-center gap-1 rounded-xl border-2 border-sky-200 bg-blue-600 py-2 text-white shadow active:scale-95"
                >
                  <Users className="h-5 w-5 text-amber-300" />
                  <span className="font-cartoon text-[10px] font-black uppercase">Runners</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playButtonClick();
                    setShopInitialTab('boosters');
                    setModal('shop');
                  }}
                  className="flex flex-col items-center justify-center gap-1 rounded-xl border-2 border-sky-200 bg-indigo-600 py-2 text-white shadow active:scale-95"
                >
                  <ShopSpriteIcon className="h-6 w-6" />
                  <span className="font-cartoon text-[10px] font-black uppercase">Shop</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playButtonClick();
                    setModal('missions');
                  }}
                  className="relative flex flex-col items-center justify-center gap-1 rounded-xl border-2 border-purple-200 bg-purple-600 py-2 text-white shadow active:scale-95"
                >
                  {claimableMissions > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border border-white bg-red-600 px-1 text-[10px] font-black text-white">
                      {claimableMissions}
                    </span>
                  )}
                  <MedalSpriteIcon className="h-6 w-6" />
                  <span className="font-cartoon text-[10px] font-black uppercase">Missions</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playButtonClick();
                    setModal('daily');
                  }}
                  className="relative flex flex-col items-center justify-center gap-1 rounded-xl border-2 border-amber-200 bg-amber-600 py-2 text-white shadow active:scale-95"
                >
                  {dailyReady && (
                    <span className="absolute -right-1 -top-1 rounded-full border border-white bg-emerald-500 px-1.5 text-[9px] font-black text-slate-950">
                      NEW
                    </span>
                  )}
                  <Calendar className="h-5 w-5 text-amber-200" />
                  <span className="font-cartoon text-[10px] font-black uppercase">Daily</span>
                </button>
              </div>

              <p className="text-center text-[11px] font-bold text-white drop-shadow">
                Swipe Left/Right · Up Jump · Down Slide
              </p>
            </div>
          </div>
        )}

        {/* GAMEPLAY HUD */}
        {(phase === 'playing' || phase === 'falling') && (
          <HudOverlay hud={hud} onPause={handleTogglePause} />
        )}

        {/* PAUSE MODAL */}
        {phase === 'paused' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/70 p-5">
            <div className="w-full rounded-2xl border-4 border-amber-400 bg-[#1e3a8a] p-5 text-center shadow-2xl">
              <h2 className="font-cartoon text-2xl font-black uppercase text-amber-300">
                Game Paused
              </h2>
              <p className="mt-1 text-xs font-bold text-sky-200 tabular-nums">
                Distance: {hud.distance} m · Coins: {hud.coins}
              </p>

              <div className="mt-4 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleTogglePause}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-lime-200 bg-emerald-500 py-3 font-cartoon text-lg font-black uppercase text-slate-950 active:scale-95"
                >
                  <Play className="h-5 w-5 fill-current" /> Resume
                </button>

                <button
                  type="button"
                  onClick={startNewRun}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-amber-200 bg-amber-400 py-2.5 font-cartoon text-base font-black uppercase text-slate-950 active:scale-95"
                >
                  <RotateCcw className="h-5 w-5" /> Restart
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleToggleMusic}
                    className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-blue-400 bg-blue-900 py-2 text-xs font-black text-white"
                  >
                    {save.settings.musicEnabled ? (
                      <Volume2 className="h-4 w-4 text-emerald-300" />
                    ) : (
                      <VolumeX className="h-4 w-4 text-red-300" />
                    )}
                    Music {save.settings.musicEnabled ? 'ON' : 'OFF'}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleSfx}
                    className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-blue-400 bg-blue-900 py-2 text-xs font-black text-white"
                  >
                    {save.settings.sfxEnabled ? (
                      <Volume2 className="h-4 w-4 text-emerald-300" />
                    ) : (
                      <VolumeX className="h-4 w-4 text-red-300" />
                    )}
                    SFX {save.settings.sfxEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleGoHome}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-red-300 bg-red-600 py-2.5 font-cartoon text-base font-black uppercase text-white active:scale-95"
                >
                  <Home className="h-5 w-5" /> Home
                </button>
              </div>
            </div>
          </div>
        )}

        {/* GAME OVER MODAL */}
        {phase === 'gameover' && summary && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/75 p-4">
            <div className="no-scrollbar max-h-[92dvh] w-full overflow-y-auto rounded-2xl border-4 border-amber-400 bg-[#172554] p-4 text-center shadow-2xl">
              <div className="flex flex-col items-center">
                <div className="mb-1.5 w-full rounded-xl border-2 border-amber-300 bg-red-600 py-1.5 shadow">
                  <h2 className="font-cartoon text-xl font-black uppercase tracking-wide text-amber-200">
                    Game Over • Dadi Caught Dadu!
                  </h2>
                </div>
                <img
                  src="/sprites/caught_3d.png"
                  alt="Game Over - Dadi Caught Dadu!"
                  draggable={false}
                  className="h-36 w-auto max-w-full select-none object-contain drop-shadow-lg"
                />
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-left">
                <div className="rounded-xl border border-blue-600 bg-blue-950/80 p-2.5">
                  <span className="text-[10px] font-extrabold uppercase text-sky-300">
                    Total Distance
                  </span>
                  <p className="font-cartoon text-xl font-black text-white tabular-nums">
                    {summary.distance} m
                  </p>
                </div>

                <div className="rounded-xl border border-blue-600 bg-blue-950/80 p-2.5">
                  <span className="text-[10px] font-extrabold uppercase text-amber-300">
                    Coins Collected
                  </span>
                  <p className="flex items-center gap-1 font-cartoon text-xl font-black text-amber-300 tabular-nums">
                    <CoinIcon className="w-5 h-5" />+{summary.coins}
                  </p>
                </div>

                <div className="col-span-2 flex items-center justify-between rounded-xl border border-amber-400/60 bg-blue-900/70 px-3 py-2">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-sky-200">
                      Run Score
                    </span>
                    <p className="font-cartoon text-lg font-black text-white tabular-nums">
                      {summary.score.toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-extrabold uppercase text-amber-300">
                      Best Score
                    </span>
                    <p className="font-cartoon text-lg font-black text-amber-300 tabular-nums">
                      {save.bestScore.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2">
                {/* Watch Ad to Revive (Real AdMob Rewarded Ad) */}
                <button
                  type="button"
                  disabled={adBusy}
                  onClick={handleWatchAdRevive}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-amber-200 bg-gradient-to-r from-amber-500 to-orange-500 py-2.5 font-cartoon text-base font-black uppercase text-slate-950 shadow active:scale-95 disabled:opacity-60"
                >
                  <PlayCircle className="h-5 w-5" />
                  {adBusy ? 'Loading Ad...' : 'Watch Ad to Revive'}
                </button>

                {/* Watch Ad to Double Run Coins */}
                {summary.coins > 0 && !coinsDoubledThisRun && (
                  <button
                    type="button"
                    disabled={adBusy}
                    onClick={handleWatchAdDoubleCoins}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-yellow-200 bg-amber-600 py-2 font-cartoon text-sm font-black uppercase text-white shadow active:scale-95 disabled:opacity-60"
                  >
                    <Sparkles className="h-4 w-4 text-yellow-200" />
                    {adBusy ? 'Loading Ad...' : `Watch Ad: 2X Coins (+${summary.coins})`}
                  </button>
                )}

                {adMessage && (
                  <p className="rounded-lg border border-amber-400/60 bg-slate-900/90 px-2.5 py-1.5 text-xs font-bold text-amber-200">
                    {adMessage}
                  </p>
                )}

                {/* Existing Heart / Coins Revive Option */}
                <button
                  type="button"
                  disabled={!heartsLeft && !canReviveWithCoins}
                  onClick={handleRevive}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl border-2 py-2.5 font-cartoon text-base font-black uppercase active:scale-95 ${
                    heartsLeft || canReviveWithCoins
                      ? 'border-rose-200 bg-rose-600 text-white shadow'
                      : 'border-slate-600 bg-slate-800 text-slate-400 opacity-70'
                  }`}
                >
                  <HeartSpriteIcon className="h-5 w-5" />
                  {heartsLeft > 0
                    ? `Revive (${heartsLeft} Heart)`
                    : `Revive (${REVIVE_COIN_COST} Coins)`}
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={startNewRun}
                    className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-lime-200 bg-emerald-500 py-3 font-cartoon text-base font-black uppercase text-slate-950 active:scale-95"
                  >
                    <RotateCcw className="h-5 w-5" /> Restart
                  </button>
                  <button
                    type="button"
                    onClick={handleGoHome}
                    className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-sky-200 bg-blue-600 py-3 font-cartoon text-base font-black uppercase text-white active:scale-95"
                  >
                    <Home className="h-5 w-5" /> Home
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MENU SUB-MODALS */}
        {modal === 'shop' && (
          <ShopModal
            save={save}
            initialTab={shopInitialTab}
            adBusy={adBusy}
            adMessage={adMessage}
            onClose={() => {
              soundEngine.playButtonClick();
              setAdMessage(null);
              setModal('none');
            }}
            onSelectCharacter={handleSelectCharacter}
            onBuyCharacter={handleBuyCharacter}
            onBuyItem={handleBuyItem}
            onWatchAdCoins={handleWatchAdShopCoins}
          />
        )}

        {modal === 'missions' && (
          <MissionsModal
            save={save}
            onClose={() => {
              soundEngine.playButtonClick();
              setModal('none');
            }}
            onClaimMission={handleClaimMission}
          />
        )}

        {modal === 'daily' && (
          <DailyRewardsModal
            save={save}
            onClose={() => {
              soundEngine.playButtonClick();
              setModal('none');
            }}
            onClaimDaily={handleClaimDaily}
          />
        )}

        {modal === 'settings' && (
          <SettingsModal
            save={save}
            onClose={() => {
              soundEngine.playButtonClick();
              setModal('none');
            }}
            onToggleMusic={handleToggleMusic}
            onToggleSfx={handleToggleSfx}
            onResetSave={handleResetSave}
          />
        )}

        {/* WEB / PREVIEW FULLSCREEN AD OVERLAY */}
        {activeWebAd && (
          <WebAdOverlay
            request={activeWebAd.request}
            onFinish={(rewarded, earlyClose) => {
              const resolver = activeWebAd.resolve;
              setActiveWebAd(null);
              resolver(
                rewarded
                  ? { rewarded: true }
                  : earlyClose
                  ? {
                      rewarded: false,
                      error: 'Ad closed early — watch the full video to claim your reward.',
                    }
                  : { rewarded: false }
              );
            }}
          />
        )}
      </div>
    </div>
  );
}
