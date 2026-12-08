import React, { useEffect, useState } from 'react';
import { Download, Smartphone, WifiOff } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    install,
  };
}

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);

    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  return isOnline;
}

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={
          compact
            ? 'flex items-center gap-1.5 rounded-xl border-2 border-emerald-200 bg-emerald-500 px-3 py-1.5 font-cartoon text-xs font-black uppercase text-slate-950 shadow active:scale-95'
            : 'flex w-full items-center justify-center gap-2 rounded-xl border-2 border-emerald-200 bg-emerald-500 py-2.5 font-cartoon text-sm font-black uppercase text-slate-950 shadow active:scale-95'
        }
      >
        <Download className="h-4 w-4" />
        Install Offline App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className={
            compact
              ? 'flex items-center gap-1.5 rounded-xl border-2 border-sky-200 bg-blue-700 px-3 py-1.5 font-cartoon text-xs font-black uppercase text-white shadow active:scale-95'
              : 'flex w-full items-center justify-center gap-2 rounded-xl border-2 border-sky-200 bg-blue-700 py-2.5 font-cartoon text-sm font-black uppercase text-white shadow active:scale-95'
          }
        >
          <Smartphone className="h-4 w-4" />
          Install on iPhone
        </button>

        {showGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
            <div className="w-full max-w-xs rounded-2xl border-4 border-amber-400 bg-[#172554] p-4 text-center shadow-2xl">
              <h3 className="font-cartoon text-base font-black uppercase text-amber-300">
                Play Offline on iOS
              </h3>
              <p className="mt-2 text-xs font-semibold leading-relaxed text-sky-100">
                1. Tap the <strong>Share</strong> button in Safari.<br />
                2. Tap <strong>Add to Home Screen</strong> to install and play offline anytime.
              </p>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-3 w-full rounded-xl bg-amber-400 py-2 font-cartoon text-xs font-black uppercase text-slate-950"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="pointer-events-none absolute left-3 top-14 z-20 flex items-center gap-1.5 rounded-lg border border-amber-300 bg-[#0f172a]/90 px-2.5 py-1 text-[10px] font-extrabold text-amber-200 shadow">
      <WifiOff className="h-3.5 w-3.5 text-amber-300" />
      <span>Offline Mode</span>
    </div>
  );
};
