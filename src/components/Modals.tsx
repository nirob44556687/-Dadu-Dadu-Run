import React, { useState } from 'react';
import {
  Check,
  Lock,
  Music,
  PlayCircle,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import {
  CHARACTERS,
  CharacterId,
  DAILY_REWARDS,
  MISSIONS_LIST,
  SaveData,
  SHOP_UPGRADES,
  ShopItemId,
} from '../game/types';
import { getTodayDateStr } from '../game/storage';
import {
  CoinIcon,
  HeartSpriteIcon,
  MedalSpriteIcon,
  MoneyBagIcon,
  ShopSpriteIcon,
  TreasureBagIcon,
} from './GameLogo';
import { PWAInstallButton } from './PWAControls';

interface ModalShellProps {
  title: string;
  coins: number;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalShell: React.FC<ModalShellProps> = ({ title, coins, onClose, children }) => (
  <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/75 p-3">
    <div className="flex max-h-[90%] w-full flex-col overflow-hidden rounded-2xl border-4 border-amber-400 bg-[#172554] shadow-2xl">
      <div className="flex items-center justify-between border-b-2 border-blue-700 bg-[#1e3a8a] px-4 py-3">
        <h2 className="font-cartoon text-lg font-black uppercase tracking-wide text-amber-300">
          {title}
        </h2>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-amber-300 bg-slate-900/90 px-2.5 py-1">
            <CoinIcon className="w-4 h-4" />
            <span className="font-cartoon text-sm font-black text-amber-200 tabular-nums">
              {coins.toLocaleString()}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-red-300 bg-red-600 text-white active:scale-95"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>
      <div className="no-scrollbar flex-1 overflow-y-auto p-3">{children}</div>
    </div>
  </div>
);

interface ShopModalProps {
  save: SaveData;
  initialTab?: 'characters' | 'boosters';
  adBusy: boolean;
  adMessage: string | null;
  onClose: () => void;
  onSelectCharacter: (id: CharacterId) => void;
  onBuyCharacter: (id: CharacterId) => void;
  onBuyItem: (id: ShopItemId) => void;
  onWatchAdCoins: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  save,
  initialTab = 'characters',
  adBusy,
  adMessage,
  onClose,
  onSelectCharacter,
  onBuyCharacter,
  onBuyItem,
  onWatchAdCoins,
}) => {
  const [tab, setTab] = useState<'characters' | 'boosters'>(initialTab);

  return (
    <ModalShell title="Dadu Shop" coins={save.totalCoins} onClose={onClose}>
      {/* Rewarded Ad: Free Coins Pack (always visible at top of Shop) */}
      <div className="mb-3 flex items-center justify-between gap-2.5 rounded-xl border-2 border-emerald-400 bg-emerald-950/75 p-2.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-amber-300">
          <TreasureBagIcon className="h-8 w-8" />
        </div>
        <div className="min-w-0 flex-1">
          <span className="font-cartoon text-sm font-black text-white">
            Watch Ad: Free Coins
          </span>
          <p className="text-[11px] text-emerald-200">
            Watch a short video ad to claim +100 Coins!
          </p>
        </div>
        <button
          type="button"
          disabled={adBusy}
          onClick={onWatchAdCoins}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl border-2 border-lime-200 bg-emerald-500 px-3 py-2 font-cartoon text-xs font-black text-slate-950 active:scale-95 disabled:opacity-60"
        >
          <PlayCircle className="h-4 w-4" />
          {adBusy ? 'LOADING...' : '+100 FREE'}
        </button>
      </div>
      {adMessage && (
        <div className="mb-3 rounded-lg border border-amber-400/60 bg-slate-900/90 px-3 py-2 text-center text-xs font-bold text-amber-200">
          {adMessage}
        </div>
      )}

      <div className="mb-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setTab('characters')}
          className={`rounded-xl border-2 py-2 font-cartoon text-sm font-black uppercase ${
            tab === 'characters'
              ? 'border-amber-300 bg-amber-500 text-slate-950'
              : 'border-blue-600 bg-blue-900/70 text-blue-200'
          }`}
        >
          Runners ({CHARACTERS.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('boosters')}
          className={`rounded-xl border-2 py-2 font-cartoon text-sm font-black uppercase ${
            tab === 'boosters'
              ? 'border-amber-300 bg-amber-500 text-slate-950'
              : 'border-blue-600 bg-blue-900/70 text-blue-200'
          }`}
        >
          Boosters
        </button>
      </div>

      {tab === 'characters' ? (
        <div className="flex flex-col gap-2.5">
          {CHARACTERS.map((ch) => {
            const unlocked = save.unlockedCharacters.includes(ch.id);
            const equipped = save.selectedCharacter === ch.id;
            const canAfford = save.totalCoins >= ch.price;

            return (
              <div
                key={ch.id}
                className={`flex items-center justify-between gap-2.5 rounded-xl border-2 p-2.5 ${
                  equipped
                    ? 'border-emerald-400 bg-emerald-950/60'
                    : 'border-blue-600 bg-blue-950/70'
                }`}
              >
                {/* 3D Runner Portrait Card */}
                <div className="flex h-16 w-14 shrink-0 items-center justify-center rounded-xl border-2 border-amber-300/50 bg-slate-900/90 relative overflow-hidden">
                  <img
                    src={ch.portraitSprite}
                    alt={ch.name}
                    draggable={false}
                    className="h-full w-full select-none object-contain"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-cartoon text-sm font-black text-white truncate">
                      {ch.name}
                    </span>
                  </div>
                  <p className="text-[11px] leading-snug text-sky-200">{ch.tagline}</p>
                  <span className="mt-1 inline-block rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-300">
                    {ch.bonusDesc}
                  </span>
                </div>

                <div className="shrink-0">
                  {equipped ? (
                    <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3 py-2 font-cartoon text-xs font-black text-slate-950">
                      <Check className="h-4 w-4" /> EQUIPPED
                    </span>
                  ) : unlocked ? (
                    <button
                      type="button"
                      onClick={() => onSelectCharacter(ch.id)}
                      className="rounded-xl border-2 border-sky-300 bg-blue-600 px-3.5 py-2 font-cartoon text-xs font-black text-white active:scale-95"
                    >
                      SELECT
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuyCharacter(ch.id)}
                      className={`inline-flex items-center gap-1 rounded-xl border-2 px-3 py-2 font-cartoon text-xs font-black active:scale-95 ${
                        canAfford
                          ? 'border-amber-200 bg-amber-400 text-slate-950'
                          : 'border-slate-600 bg-slate-800 text-slate-400 opacity-75'
                      }`}
                    >
                      {!canAfford && <Lock className="h-3.5 w-3.5" />}
                      <CoinIcon className="w-3.5 h-3.5" />
                      {ch.price}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">

          {SHOP_UPGRADES.map((item) => {
            const owned = save.purchasedItems[item.id] ?? 0;
            const maxed = owned >= item.maxStack;
            const canAfford = save.totalCoins >= item.price && !maxed;

            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border-2 border-blue-600 bg-blue-950/75 p-3"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-800 text-amber-300">
                  {item.id === 'headstart_shield' ? (
                    <img
                      src="/sprites/power_shield.png"
                      alt=""
                      draggable={false}
                      className="h-9 w-9 select-none object-contain"
                    />
                  ) : item.id === 'magnet_boost' ? (
                    <img
                      src="/sprites/power_magnet.png"
                      alt=""
                      draggable={false}
                      className="h-9 w-9 select-none object-contain"
                    />
                  ) : item.id === 'revive_heart' ? (
                    <HeartSpriteIcon className="h-9 w-9" />
                  ) : (
                    <ShopSpriteIcon className="h-8 w-8" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-cartoon text-sm font-black text-white">
                      {item.name}
                    </span>
                    <span className="rounded bg-blue-700 px-1.5 py-0.5 text-[10px] font-black text-sky-200 tabular-nums">
                      Owned: {owned}/{item.maxStack}
                    </span>
                  </div>
                  <p className="text-[11px] text-sky-200">{item.description}</p>
                </div>
                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onBuyItem(item.id)}
                  className={`inline-flex items-center gap-1 rounded-xl border-2 px-3 py-2 font-cartoon text-xs font-black active:scale-95 ${
                    maxed
                      ? 'border-emerald-400 bg-emerald-700 text-white'
                      : canAfford
                      ? 'border-amber-200 bg-amber-400 text-slate-950'
                      : 'border-slate-600 bg-slate-800 text-slate-400'
                  }`}
                >
                  {maxed ? (
                    'MAX'
                  ) : (
                    <>
                      <CoinIcon className="w-3.5 h-3.5" />
                      {item.price}
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </ModalShell>
  );
};

interface MissionsModalProps {
  save: SaveData;
  onClose: () => void;
  onClaimMission: (missionId: string) => void;
}

export const MissionsModal: React.FC<MissionsModalProps> = ({
  save,
  onClose,
  onClaimMission,
}) => {
  return (
    <ModalShell title="Missions" coins={save.totalCoins} onClose={onClose}>
      <div className="flex flex-col gap-2.5">
        {MISSIONS_LIST.map((m) => {
          const progress = save.missionProgress[m.metric] ?? 0;
          const claimed = save.claimedMissions.includes(m.id);
          const completed = progress >= m.target;
          const pct = Math.min(100, Math.round((progress / m.target) * 100));

          return (
            <div
              key={m.id}
              className={`rounded-xl border-2 p-3 ${
                claimed
                  ? 'border-emerald-600/60 bg-emerald-950/35 opacity-80'
                  : completed
                  ? 'border-amber-300 bg-blue-900/90'
                  : 'border-blue-600 bg-blue-950/70'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MedalSpriteIcon className="h-7 w-7 shrink-0" />
                  <div>
                    <p className="font-cartoon text-sm font-black text-white">{m.title}</p>
                    <p className="text-xs font-bold text-sky-200 tabular-nums">
                      {Math.min(progress, m.target).toLocaleString()} / {m.target.toLocaleString()}
                    </p>
                  </div>
                </div>

                {claimed ? (
                  <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-black text-white">
                    <Check className="h-3.5 w-3.5" /> CLAIMED
                  </span>
                ) : completed ? (
                  <button
                    type="button"
                    onClick={() => onClaimMission(m.id)}
                    className="inline-flex items-center gap-1 rounded-xl border-2 border-amber-200 bg-emerald-500 px-3 py-1.5 font-cartoon text-xs font-black text-slate-950 active:scale-95"
                  >
                    CLAIM +{m.rewardCoins}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-xl bg-slate-900/80 px-2.5 py-1.5 text-xs font-extrabold text-amber-300">
                    <CoinIcon className="w-3.5 h-3.5" />+{m.rewardCoins}
                  </span>
                )}
              </div>

              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-900">
                <div
                  className="h-full rounded-full bg-amber-400 transition-[width] duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
};

interface DailyRewardsModalProps {
  save: SaveData;
  onClose: () => void;
  onClaimDaily: () => void;
}

export const DailyRewardsModal: React.FC<DailyRewardsModalProps> = ({
  save,
  onClose,
  onClaimDaily,
}) => {
  const today = getTodayDateStr();
  const alreadyClaimedToday = save.lastDailyClaimDate === today;
  const nextDayIndex = save.dailyStreakDay % 7; // 0..6

  return (
    <ModalShell title="7-Day Daily Rewards" coins={save.totalCoins} onClose={onClose}>
      <p className="mb-3 text-center text-xs font-bold text-sky-200">
        Come back every day to claim bigger coin jackpots for Dadu!
      </p>
      <div className="grid grid-cols-2 gap-2.5">
        {DAILY_REWARDS.map((rew, idx) => {
          const isClaimed = idx < save.dailyStreakDay % 7 || (save.dailyStreakDay >= 7 && idx < 7 && alreadyClaimedToday);
          const isTodayTarget = idx === nextDayIndex && !alreadyClaimedToday;
          const isDay7 = rew.day === 7;

          return (
            <div
              key={rew.day}
              className={`flex flex-col items-center justify-between rounded-xl border-2 p-2.5 text-center ${
                isDay7 ? 'col-span-2' : ''
              } ${
                isTodayTarget
                  ? 'border-amber-300 bg-amber-500/20'
                  : isClaimed
                  ? 'border-emerald-500/60 bg-emerald-950/40'
                  : 'border-blue-700 bg-blue-950/70'
              }`}
            >
              <span className="font-cartoon text-xs font-black uppercase text-sky-200">
                {rew.label} {rew.bonus ? `• ${rew.bonus}` : ''}
              </span>
              <div className="my-1.5 flex items-center gap-1.5">
                {isDay7 ? (
                  <TreasureBagIcon className="h-8 w-8" />
                ) : rew.day >= 4 ? (
                  <MoneyBagIcon className="h-7 w-7" />
                ) : (
                  <CoinIcon className="w-6 h-6" />
                )}
                <span className="font-cartoon text-lg font-black text-amber-300 tabular-nums">
                  +{rew.coins}
                </span>
              </div>

              {isTodayTarget ? (
                <button
                  type="button"
                  onClick={onClaimDaily}
                  className="w-full rounded-xl border-2 border-emerald-200 bg-emerald-500 py-1.5 font-cartoon text-xs font-black uppercase text-slate-950 active:scale-95"
                >
                  CLAIM NOW
                </button>
              ) : isClaimed ? (
                <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-400">
                  <Check className="h-3.5 w-3.5" /> Claimed
                </span>
              ) : (
                <span className="text-[11px] font-bold text-slate-400">Locked</span>
              )}
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
};

interface SettingsModalProps {
  save: SaveData;
  onClose: () => void;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onResetSave: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  save,
  onClose,
  onToggleMusic,
  onToggleSfx,
  onResetSave,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <ModalShell title="Settings" coins={save.totalCoins} onClose={onClose}>
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onToggleMusic}
          className="flex items-center justify-between rounded-xl border-2 border-blue-600 bg-blue-950/80 p-3.5"
        >
          <span className="flex items-center gap-2.5 font-cartoon text-sm font-black text-white">
            <Music className="h-5 w-5 text-amber-300" />
            Background Music
          </span>
          <span
            className={`rounded-lg px-3 py-1 font-cartoon text-xs font-black ${
              save.settings.musicEnabled
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-700 text-slate-300'
            }`}
          >
            {save.settings.musicEnabled ? 'ON' : 'OFF'}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleSfx}
          className="flex items-center justify-between rounded-xl border-2 border-blue-600 bg-blue-950/80 p-3.5"
        >
          <span className="flex items-center gap-2.5 font-cartoon text-sm font-black text-white">
            <Volume2 className="h-5 w-5 text-sky-300" />
            Sound Effects
          </span>
          <span
            className={`rounded-lg px-3 py-1 font-cartoon text-xs font-black ${
              save.settings.sfxEnabled
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-700 text-slate-300'
            }`}
          >
            {save.settings.sfxEnabled ? 'ON' : 'OFF'}
          </span>
        </button>

        <div className="rounded-xl border-2 border-blue-600 bg-blue-950/70 p-3">
          <h3 className="font-cartoon text-xs font-black uppercase text-amber-300">
            How To Play
          </h3>
          <ul className="mt-1.5 space-y-1 text-xs font-semibold text-sky-100">
            <li>• Swipe Left / Right (or A / D / Arrow Keys): Switch Lanes</li>
            <li>• Swipe Up (or W / Up / Space): Jump Over Barriers</li>
            <li>• Swipe Down (or S / Down): Slide Under Overhead Signs</li>
            <li>• Collect Coins, Money Bags & 7 Power-Ups!</li>
          </ul>
        </div>

        <PWAInstallButton />

        <div className="mt-1 border-t border-blue-800 pt-3">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-red-400/50 bg-red-950/60 py-2.5 font-cartoon text-xs font-black uppercase text-red-200"
            >
              <RotateCcw className="h-4 w-4" /> Reset Saved Progress
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetSave();
                  setConfirmReset(false);
                }}
                className="flex-1 rounded-xl bg-red-600 py-2.5 font-cartoon text-xs font-black text-white"
              >
                CONFIRM RESET
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 rounded-xl bg-slate-700 py-2.5 font-cartoon text-xs font-black text-white"
              >
                CANCEL
              </button>
            </div>
          )}
        </div>
      </div>
    </ModalShell>
  );
};
