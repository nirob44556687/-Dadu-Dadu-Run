import React from 'react';
import { Pause } from 'lucide-react';
import { HudState, POWERUP_DEFS } from '../game/types';
import { CoinIcon, PowerUpIcon } from './GameLogo';

interface HudOverlayProps {
  hud: HudState;
  onPause: () => void;
}

export const HudOverlay: React.FC<HudOverlayProps> = ({ hud, onPause }) => {
  const distText =
    hud.distance >= 1000
      ? `${(hud.distance / 1000).toFixed(2)} km`
      : `${hud.distance} m`;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      {/* Top Bar: Coins | Distance & Score | Pause */}
      <div>
        <div className="flex items-start justify-between gap-2">
          {/* Coin & Score Cluster */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 rounded-xl border-2 border-amber-300 bg-[#1e3a8a]/90 px-2.5 py-1 shadow-md">
              <CoinIcon className="w-5 h-5 shrink-0" />
              <span className="font-cartoon text-base font-extrabold text-amber-200 tabular-nums">
                {hud.coins.toLocaleString()}
              </span>
            </div>
            <div className="rounded-lg border border-blue-400/60 bg-[#0f172a]/85 px-2.5 py-0.5 shadow">
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                Score{' '}
              </span>
              <span className="font-cartoon text-xs font-extrabold text-white tabular-nums">
                {hud.score.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Center Distance Badge */}
          <div className="flex flex-col items-center rounded-xl border-2 border-sky-300 bg-[#1e3a8a]/90 px-3.5 py-1 shadow-md">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-200">
              Distance
            </span>
            <span className="font-cartoon text-lg font-black leading-tight text-white tabular-nums">
              {distText}
            </span>
          </div>

          {/* Pause Button */}
          <button
            type="button"
            onClick={onPause}
            className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-xl border-2 border-sky-200 bg-blue-600 text-white shadow-md active:scale-95 transition-transform"
            aria-label="Pause Game"
          >
            <Pause className="h-5 w-5 fill-current" />
          </button>
        </div>

        {/* Active Power-Up Timers (Top-Left stack, zero center occlusion) */}
        {hud.activePowerUps.length > 0 && (
          <div className="mt-2 flex flex-col gap-1.5 w-36">
            {hud.activePowerUps.map((p) => {
              const def = POWERUP_DEFS[p.type];
              const pct = Math.max(0, Math.min(100, (p.remaining / p.duration) * 100));
              return (
                <div
                  key={p.type}
                  className="rounded-lg border border-white/40 bg-[#0f172a]/85 px-2 py-1 shadow"
                >
                  <div className="flex items-center justify-between text-[11px] font-extrabold text-white">
                    <span className="flex items-center gap-1.5" style={{ color: def.color }}>
                      <PowerUpIcon type={p.type} className="w-5 h-5 shrink-0" />
                      {def.shortLabel}
                    </span>
                    <span className="tabular-nums text-slate-200">{Math.ceil(p.remaining)}s</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-700">
                    <div
                      className="h-full rounded-full transition-[width] duration-75"
                      style={{ width: `${pct}%`, backgroundColor: def.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Subtle Bottom Dadi Proximity Bar (tiny strip, unobstructed road) */}
      <div className="flex items-center justify-center pb-0.5">
        <div className="flex items-center gap-1.5 rounded-full border border-orange-400/70 bg-[#0f172a]/80 px-3 py-0.5 text-[11px] font-extrabold text-orange-200 shadow">
          <img
            src="/sprites/dadi.png"
            alt=""
            aria-hidden="true"
            draggable={false}
            className="h-5 w-5 select-none object-contain"
          />
          <span>Dadi is right behind you! Swipe to dodge!</span>
        </div>
      </div>
    </div>
  );
};
