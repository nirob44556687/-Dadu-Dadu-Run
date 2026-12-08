import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Play, Volume2, VolumeX, X } from 'lucide-react';
import { WebAdRequest } from '../game/admob';

interface WebAdOverlayProps {
  request: WebAdRequest;
  onFinish: (rewarded: boolean, earlyClose: boolean) => void;
}

export const WebAdOverlay: React.FC<WebAdOverlayProps> = ({ request, onFinish }) => {
  const [secondsLeft, setSecondsLeft] = useState(request.durationSec);
  const [muted, setMuted] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const completed = secondsLeft <= 0;
  const pct = Math.min(
    100,
    Math.round(((request.durationSec - secondsLeft) / request.durationSec) * 100)
  );
  const isRewarded = request.kind === 'rewarded';

  // Countdown timer
  useEffect(() => {
    setSecondsLeft(request.durationSec);
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [request]);

  // Smooth animated 16:9 interactive video ad canvas player
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();
    const sparks = Array.from({ length: 18 }, (_, i) => ({
      x: ((i * 73) % 320),
      y: ((i * 41) % 180),
      speed: 24 + (i % 5) * 14,
      r: 3 + (i % 4) * 2,
    }));

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      const w = canvas.width;
      const h = canvas.height;

      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, isRewarded ? '#0f172a' : '#1e1b4b');
      grad.addColorStop(0.55, isRewarded ? '#1d4ed8' : '#0e7490');
      grad.addColorStop(1, '#091122');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Animated light sweep
      const sweepX = ((t * 110) % (w + 160)) - 80;
      const sweep = ctx.createLinearGradient(sweepX - 50, 0, sweepX + 50, h);
      sweep.addColorStop(0, 'rgba(255,255,255,0)');
      sweep.addColorStop(0.5, 'rgba(250,204,21,0.18)');
      sweep.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sweep;
      ctx.fillRect(0, 0, w, h);

      // Floating gold coins / stars
      for (const s of sparks) {
        const py = (s.y + t * s.speed) % (h + 20) - 10;
        const px = s.x + Math.sin(t * 2 + s.y) * 10;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(250, 204, 21, 0.72)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.9)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Animated headline card inside video frame
      ctx.save();
      const pulse = 1 + Math.sin(t * 4) * 0.03;
      ctx.translate(w / 2, h / 2 - 4);
      ctx.scale(pulse, pulse);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-118, -42, 236, 84, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fde047';
      ctx.font = '900 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isRewarded ? 'BONUS REWARD AD' : 'SPONSORED BREAK', 0, -10);

      ctx.fillStyle = '#e0f2fe';
      ctx.font = '700 12px sans-serif';
      ctx.fillText(
        isRewarded ? 'Watch full video to unlock reward!' : 'Powered by Dadu Dadi Ad Network',
        0,
        15
      );
      ctx.restore();

      // Bottom video scrubber bar inside video player
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(0, h - 6, w, 6);
      const videoProg = Math.min(1, t / Math.max(1, request.durationSec));
      ctx.fillStyle = '#facc15';
      ctx.fillRect(0, h - 6, w * videoProg, 6);

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [isRewarded, request.durationSec]);

  const handleClose = () => {
    if (isRewarded) {
      onFinish(completed, !completed);
    } else {
      onFinish(false, false);
    }
  };

  return (
    <div
      className="absolute inset-0 z-50 flex flex-col justify-between bg-slate-950/95 p-4 text-white"
      role="dialog"
      aria-modal="true"
      aria-label={isRewarded ? 'Rewarded Video Ad' : 'Interstitial Ad'}
    >
      {/* Top Ad Header Bar */}
      <div className="flex items-center justify-between gap-2 pt-[max(0.25rem,env(safe-area-inset-top))]">
        <div className="flex items-center gap-2">
          <span className="rounded bg-amber-400 px-2 py-0.5 font-cartoon text-[11px] font-black uppercase text-slate-950">
            AD
          </span>
          <span className="text-xs font-extrabold text-sky-200 tabular-nums">
            {isRewarded
              ? completed
                ? 'Reward Unlocked!'
                : `Reward in ${secondsLeft}s`
              : completed
              ? 'You can close now'
              : `Closes in ${secondsLeft}s`}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/25 bg-slate-900 text-sky-200 active:scale-95"
            aria-label={muted ? 'Unmute Ad' : 'Mute Ad'}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={handleClose}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 font-cartoon text-xs font-black uppercase active:scale-95 ${
              completed
                ? 'border-emerald-200 bg-emerald-500 text-slate-950'
                : 'border-white/30 bg-slate-800 text-slate-200'
            }`}
          >
            {completed ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                {isRewarded ? 'Claim' : 'Close'}
              </>
            ) : (
              <>
                <X className="h-3.5 w-3.5" />
                Close
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main 16:9 Animated Video Ad Player */}
      <div className="my-auto flex flex-col overflow-hidden rounded-2xl border-2 border-amber-400/80 bg-[#0b1530] shadow-2xl">
        <div className="relative w-full bg-black">
          <canvas
            ref={canvasRef}
            width={320}
            height={180}
            className="block w-full aspect-video"
          />
          <div className="absolute left-2.5 top-2.5 flex items-center gap-1 rounded bg-black/70 px-2 py-0.5 text-[10px] font-extrabold text-amber-300">
            <Play className="h-3 w-3 fill-current" />
            {completed ? 'FINISHED' : 'PLAYING AD'}
          </div>
          <div className="absolute right-2.5 top-2.5 rounded-full border border-white/30 bg-black/70 px-2 py-0.5 text-[11px] font-black text-white tabular-nums">
            {secondsLeft}s
          </div>
        </div>

        <div className="p-4 text-center">
          <div className="mx-auto mb-2.5 flex items-center justify-center gap-2">
            <img
              src="/sprites/runner_robocat.png"
              alt=""
              draggable={false}
              className="h-12 w-12 select-none object-contain"
            />
            <img
              src="/sprites/treasurebag.png"
              alt=""
              draggable={false}
              className="h-12 w-12 select-none object-contain"
            />
          </div>

          <h3 className="font-cartoon text-lg font-black uppercase text-amber-300">
            {isRewarded ? 'Rewarded Video Ad' : 'Interstitial Ad'}
          </h3>
          <p className="mt-1 text-xs font-semibold text-sky-100">
            {isRewarded
              ? 'Watch the full video countdown to claim your free reward!'
              : 'Thanks for playing Dadu Dadi Run!'}
          </p>

          <div className="mt-3 w-full">
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-[width] duration-700"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <p className="mt-2.5 text-[10px] font-medium text-slate-400">
            AdMob Unit: {request.unitId}
            {request.unityGameId && request.unityPlacementId
              ? ` • Unity Ads: ${request.unityGameId} (${request.unityPlacementId})`
              : ''}
          </p>
        </div>
      </div>

      {/* Bottom Action Footer */}
      <div className="pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {isRewarded && !completed ? (
          <div className="rounded-xl border border-amber-400/40 bg-slate-900 py-2.5 text-center text-xs font-bold text-amber-200">
            Wait {secondsLeft}s to earn reward (closing early cancels reward)
          </div>
        ) : (
          <button
            type="button"
            onClick={handleClose}
            className="w-full rounded-xl border-2 border-lime-200 bg-emerald-500 py-3 font-cartoon text-base font-black uppercase text-slate-950 shadow-lg active:scale-95"
          >
            {isRewarded ? 'Claim Reward & Continue' : 'Close Ad & Continue'}
          </button>
        )}
      </div>
    </div>
  );
};
