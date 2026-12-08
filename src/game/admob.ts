import { Capacitor, PluginListenerHandle, registerPlugin } from '@capacitor/core';
import {
  AdMob,
  AdmobConsentStatus,
  InterstitialAdPluginEvents,
  RewardAdPluginEvents,
} from '@capacitor-community/admob';

// REAL AdMob IDs (Android) — No test IDs, no banners
export const ADMOB_PUBLISHER_ID = 'pub-7972341451691602';
export const ADMOB_APP_ID = 'ca-app-pub-7972341451691602~2616979803';
export const ADMOB_REWARDED_UNIT_ID = 'ca-app-pub-7972341451691602/4515676998';
export const ADMOB_INTERSTITIAL_UNIT_ID = 'ca-app-pub-7972341451691602/8411077015';

// REAL Unity Ads IDs (Android) — Live values, testMode: false
export const UNITY_GAME_ID = '800496320';
export const UNITY_REWARDED_PLACEMENT_ID = 'BP_Rewarded_Android';

interface UnityAdsNativePlugin {
  isInitialized(): Promise<{ initialized: boolean }>;
  initialize(options: { gameId: string; testMode: boolean }): Promise<{
    initialized: boolean;
    gameId?: string;
  }>;
  loadRewarded(options: { placementId: string }): Promise<{
    loaded: boolean;
    placementId?: string;
  }>;
  showRewarded(options: { placementId: string }): Promise<{
    rewarded: boolean;
    skipped?: boolean;
    placementId?: string;
  }>;
}

const UnityAdsPlugin = registerPlugin<UnityAdsNativePlugin>('UnityAdsPlugin');

export interface RewardedAdResult {
  rewarded: boolean;
  error?: string;
}

export interface AdStatusSnapshot {
  isNative: boolean;
  initialized: boolean;
  rewardedReady: boolean;
  rewardedLoading: boolean;
  interstitialReady: boolean;
  unityInitialized: boolean;
  unityRewardedReady: boolean;
  unityRewardedLoading: boolean;
  lastError: string | null;
}

export interface WebAdRequest {
  kind: 'rewarded' | 'interstitial';
  unitId: string;
  unityGameId?: string;
  unityPlacementId?: string;
  durationSec: number;
}

export type WebAdPresenter = (req: WebAdRequest) => Promise<RewardedAdResult>;

type StatusListener = (snapshot: AdStatusSnapshot) => void;

type InternalShowAttempt =
  | { status: 'rewarded' }
  | { status: 'early_close'; error: string }
  | { status: 'failed'; error: string };

class AdMobService {
  private initialized = false;
  private initializingPromise: Promise<void> | null = null;
  private admobRewardedReady = false;
  private admobRewardedLoading = false;
  private admobRewardedLoadPromise: Promise<boolean> | null = null;
  private interstitialReady = false;
  private interstitialLoading = false;
  private interstitialLoadPromise: Promise<boolean> | null = null;

  private unityInitialized = false;
  private unityInitializingPromise: Promise<boolean> | null = null;
  private unityRewardedReady = false;
  private unityRewardedLoading = false;
  private unityRewardedLoadPromise: Promise<boolean> | null = null;

  private lastError: string | null = null;
  private rewardedRetryTimer: number | null = null;
  private unityRetryTimer: number | null = null;
  private interstitialRetryTimer: number | null = null;
  private rewardedRetryCount = 0;
  private unityRetryCount = 0;
  private interstitialRetryCount = 0;
  private npaFallback = false;
  private listeners = new Set<StatusListener>();
  private pluginHandles: PluginListenerHandle[] = [];
  private webAdPresenter: WebAdPresenter | null = null;

  public registerWebAdPresenter(presenter: WebAdPresenter | null): void {
    this.webAdPresenter = presenter;
  }

  public getSnapshot(): AdStatusSnapshot {
    return {
      isNative: Capacitor.isNativePlatform(),
      initialized: this.initialized || this.unityInitialized,
      rewardedReady: this.admobRewardedReady || this.unityRewardedReady,
      rewardedLoading: this.admobRewardedLoading || this.unityRewardedLoading,
      interstitialReady: this.interstitialReady,
      unityInitialized: this.unityInitialized,
      unityRewardedReady: this.unityRewardedReady,
      unityRewardedLoading: this.unityRewardedLoading,
      lastError: this.lastError,
    };
  }

  public subscribe(fn: StatusListener): () => void {
    this.listeners.add(fn);
    fn(this.getSnapshot());
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  public async initialize(): Promise<void> {
    if (this.initialized && this.unityInitialized) return;
    if (this.initializingPromise) return this.initializingPromise;

    if (!Capacitor.isNativePlatform()) {
      this.initialized = true;
      this.unityInitialized = true;
      this.admobRewardedReady = true;
      this.unityRewardedReady = true;
      this.interstitialReady = true;
      this.emit();
      return;
    }

    this.initializingPromise = (async () => {
      await Promise.allSettled([
        this.initializeAdMob(),
        this.initializeUnityAds(),
      ]);
      this.initializingPromise = null;
    })();

    return this.initializingPromise;
  }

  private async initializeAdMob(): Promise<void> {
    if (this.initialized) return;
    try {
      await AdMob.initialize({
        initializeForTesting: false,
      });

      // Non-blocking UMP consent check so ads can fill across all regions
      try {
        const consent = await AdMob.requestConsentInfo();
        if (
          consent.isConsentFormAvailable &&
          consent.status === AdmobConsentStatus.REQUIRED
        ) {
          const updated = await AdMob.showConsentForm();
          if (!updated.canRequestAds) {
            this.npaFallback = true;
          }
        } else if (consent.canRequestAds === false) {
          this.npaFallback = true;
        }
      } catch {
        // Proceed cleanly even if UMP is unavailable/offline
      }

      this.pluginHandles.push(
        await AdMob.addListener(RewardAdPluginEvents.Loaded, () => {
          this.admobRewardedReady = true;
          this.admobRewardedLoading = false;
          this.rewardedRetryCount = 0;
          this.lastError = null;
          this.emit();
        }),
        await AdMob.addListener(RewardAdPluginEvents.FailedToLoad, (err) => {
          this.admobRewardedReady = false;
          this.admobRewardedLoading = false;
          this.lastError = err?.message || 'AdMob rewarded ad failed to load.';
          this.emit();
          this.scheduleRewardedRetry();
        }),
        await AdMob.addListener(RewardAdPluginEvents.Dismissed, () => {
          this.admobRewardedReady = false;
          this.emit();
          void this.preloadRewarded();
        }),
        await AdMob.addListener(InterstitialAdPluginEvents.Loaded, () => {
          this.interstitialReady = true;
          this.interstitialLoading = false;
          this.interstitialRetryCount = 0;
          this.emit();
        }),
        await AdMob.addListener(InterstitialAdPluginEvents.FailedToLoad, () => {
          this.interstitialReady = false;
          this.interstitialLoading = false;
          this.emit();
          this.scheduleInterstitialRetry();
        }),
        await AdMob.addListener(InterstitialAdPluginEvents.Dismissed, () => {
          this.interstitialReady = false;
          this.emit();
          void this.preloadInterstitial();
        })
      );

      this.initialized = true;
      this.emit();

      // Preload both real AdMob ad units immediately at app launch
      await Promise.allSettled([
        this.preloadRewarded(),
        this.preloadInterstitial(),
      ]);
    } catch (err) {
      this.lastError =
        err instanceof Error ? err.message : 'Failed to initialize AdMob.';
      this.emit();
    }
  }

  private async initializeUnityAds(): Promise<boolean> {
    if (this.unityInitialized) return true;
    if (this.unityInitializingPromise) return this.unityInitializingPromise;

    this.unityInitializingPromise = (async () => {
      try {
        const res = await UnityAdsPlugin.initialize({
          gameId: UNITY_GAME_ID,
          testMode: false,
        });
        this.unityInitialized = Boolean(res?.initialized);
        this.emit();
        if (this.unityInitialized) {
          void this.preloadUnityRewarded();
        }
        return this.unityInitialized;
      } catch (err) {
        this.unityInitialized = false;
        this.lastError =
          this.lastError ??
          (err instanceof Error ? err.message : 'Failed to initialize Unity Ads.');
        this.emit();
        return false;
      } finally {
        this.unityInitializingPromise = null;
      }
    })();

    return this.unityInitializingPromise;
  }

  private scheduleRewardedRetry(): void {
    if (this.rewardedRetryTimer !== null || !Capacitor.isNativePlatform()) return;
    const delayMs = Math.min(18000, 3500 * Math.pow(1.45, this.rewardedRetryCount));
    this.rewardedRetryCount += 1;
    this.rewardedRetryTimer = window.setTimeout(() => {
      this.rewardedRetryTimer = null;
      void this.preloadRewarded();
    }, delayMs);
  }

  private scheduleUnityRetry(): void {
    if (this.unityRetryTimer !== null || !Capacitor.isNativePlatform()) return;
    const delayMs = Math.min(18000, 3500 * Math.pow(1.45, this.unityRetryCount));
    this.unityRetryCount += 1;
    this.unityRetryTimer = window.setTimeout(() => {
      this.unityRetryTimer = null;
      void this.preloadUnityRewarded();
    }, delayMs);
  }

  private scheduleInterstitialRetry(): void {
    if (this.interstitialRetryTimer !== null || !Capacitor.isNativePlatform()) return;
    const delayMs = Math.min(20000, 4500 * Math.pow(1.45, this.interstitialRetryCount));
    this.interstitialRetryCount += 1;
    this.interstitialRetryTimer = window.setTimeout(() => {
      this.interstitialRetryTimer = null;
      void this.preloadInterstitial();
    }, delayMs);
  }

  public async preloadRewarded(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return true;
    if (this.admobRewardedReady) return true;
    if (this.admobRewardedLoadPromise) return this.admobRewardedLoadPromise;

    this.admobRewardedLoading = true;
    this.emit();

    this.admobRewardedLoadPromise = (async () => {
      try {
        await AdMob.prepareRewardVideoAd({
          adId: ADMOB_REWARDED_UNIT_ID,
          isTesting: false,
          immersiveMode: true,
          npa: this.npaFallback,
        });
        this.admobRewardedReady = true;
        this.admobRewardedLoading = false;
        this.rewardedRetryCount = 0;
        this.lastError = null;
        this.emit();
        return true;
      } catch (err) {
        // Automatic NPA fallback retry once if personalized fill returned error/No Fill
        if (!this.npaFallback) {
          try {
            await AdMob.prepareRewardVideoAd({
              adId: ADMOB_REWARDED_UNIT_ID,
              isTesting: false,
              immersiveMode: true,
              npa: true,
            });
            this.npaFallback = true;
            this.admobRewardedReady = true;
            this.admobRewardedLoading = false;
            this.rewardedRetryCount = 0;
            this.lastError = null;
            this.emit();
            return true;
          } catch {
            // Fall through to normal error reporting
          }
        }
        this.admobRewardedReady = false;
        this.admobRewardedLoading = false;
        this.lastError =
          err instanceof Error ? err.message : 'Unable to load AdMob rewarded ad right now.';
        this.emit();
        this.scheduleRewardedRetry();
        return false;
      } finally {
        this.admobRewardedLoadPromise = null;
      }
    })();

    return this.admobRewardedLoadPromise;
  }

  public async preloadUnityRewarded(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return true;
    if (this.unityRewardedReady) return true;
    if (this.unityRewardedLoadPromise) return this.unityRewardedLoadPromise;

    this.unityRewardedLoading = true;
    this.emit();

    this.unityRewardedLoadPromise = (async () => {
      try {
        if (!this.unityInitialized) {
          const ok = await this.initializeUnityAds();
          if (!ok) {
            this.unityRewardedLoading = false;
            this.emit();
            this.scheduleUnityRetry();
            return false;
          }
        }
        const res = await UnityAdsPlugin.loadRewarded({
          placementId: UNITY_REWARDED_PLACEMENT_ID,
        });
        this.unityRewardedReady = Boolean(res?.loaded);
        this.unityRewardedLoading = false;
        if (this.unityRewardedReady) {
          this.unityRetryCount = 0;
          this.lastError = null;
        }
        this.emit();
        return this.unityRewardedReady;
      } catch (err) {
        this.unityRewardedReady = false;
        this.unityRewardedLoading = false;
        this.lastError =
          err instanceof Error ? err.message : 'Unable to load Unity rewarded ad right now.';
        this.emit();
        this.scheduleUnityRetry();
        return false;
      } finally {
        this.unityRewardedLoadPromise = null;
      }
    })();

    return this.unityRewardedLoadPromise;
  }

  public async preloadInterstitial(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return true;
    if (this.interstitialReady) return true;
    if (this.interstitialLoadPromise) return this.interstitialLoadPromise;

    this.interstitialLoading = true;
    this.emit();

    this.interstitialLoadPromise = (async () => {
      try {
        await AdMob.prepareInterstitial({
          adId: ADMOB_INTERSTITIAL_UNIT_ID,
          isTesting: false,
          immersiveMode: true,
          npa: this.npaFallback,
        });
        this.interstitialReady = true;
        this.interstitialLoading = false;
        this.emit();
        return true;
      } catch {
        if (!this.npaFallback) {
          try {
            await AdMob.prepareInterstitial({
              adId: ADMOB_INTERSTITIAL_UNIT_ID,
              isTesting: false,
              immersiveMode: true,
              npa: true,
            });
            this.npaFallback = true;
            this.interstitialReady = true;
            this.interstitialLoading = false;
            this.emit();
            return true;
          } catch {
            // Fall through
          }
        }
        this.interstitialReady = false;
        this.interstitialLoading = false;
        this.emit();
        this.scheduleInterstitialRetry();
        return false;
      } finally {
        this.interstitialLoadPromise = null;
      }
    })();

    return this.interstitialLoadPromise;
  }

  private async showAdMobRewardedInternal(): Promise<InternalShowAttempt> {
    return new Promise<InternalShowAttempt>((resolve) => {
      let earnedReward = false;
      let settled = false;
      const tempHandles: PluginListenerHandle[] = [];

      const cleanup = () => {
        tempHandles.forEach((h) => {
          void h.remove();
        });
      };

      const finish = (result: InternalShowAttempt) => {
        if (settled) return;
        settled = true;
        cleanup();
        this.admobRewardedReady = false;
        this.emit();
        void this.preloadRewarded();
        resolve(result);
      };

      void (async () => {
        try {
          tempHandles.push(
            await AdMob.addListener(RewardAdPluginEvents.Rewarded, () => {
              earnedReward = true;
            }),
            await AdMob.addListener(RewardAdPluginEvents.Dismissed, () => {
              if (earnedReward) {
                finish({ status: 'rewarded' });
              } else {
                finish({
                  status: 'early_close',
                  error: 'Ad closed early — watch the full video to claim your reward.',
                });
              }
            }),
            await AdMob.addListener(RewardAdPluginEvents.FailedToShow, (err) => {
              finish({
                status: 'failed',
                error: err?.message || 'Could not display AdMob video ad.',
              });
            })
          );

          const rewardItem = await AdMob.showRewardVideoAd();
          if (rewardItem && typeof rewardItem.amount === 'number' && rewardItem.amount > 0) {
            earnedReward = true;
          }
          // Wait briefly for Dismissed event to fire cleanly if not yet settled
          window.setTimeout(() => {
            if (!settled) {
              finish(
                earnedReward
                  ? { status: 'rewarded' }
                  : {
                      status: 'early_close',
                      error: 'Ad closed before reward was earned.',
                    }
              );
            }
          }, 1200);
        } catch (err) {
          finish({
            status: 'failed',
            error:
              err instanceof Error
                ? err.message
                : 'Failed to show AdMob rewarded ad.',
          });
        }
      })();
    });
  }

  private async showUnityRewardedInternal(): Promise<InternalShowAttempt> {
    this.unityRewardedReady = false;
    this.emit();
    try {
      const res = await UnityAdsPlugin.showRewarded({
        placementId: UNITY_REWARDED_PLACEMENT_ID,
      });
      void this.preloadUnityRewarded();
      if (res?.rewarded) {
        return { status: 'rewarded' };
      }
      if (res?.skipped) {
        return {
          status: 'early_close',
          error: 'Ad skipped early — watch the full video to claim your reward.',
        };
      }
      return {
        status: 'early_close',
        error: 'Ad closed before reward was completed.',
      };
    } catch (err) {
      void this.preloadUnityRewarded();
      return {
        status: 'failed',
        error:
          err instanceof Error
            ? err.message
            : 'Failed to show Unity rewarded ad.',
      };
    }
  }

  /**
   * Shows a Rewarded video ad using a dual-network waterfall (AdMob + Unity Ads):
   * - On Android APK: uses real AdMob (ca-app-pub-7972341451691602/4515676998)
   *   and real Unity Ads (Game ID: 800496320, Placement: BP_Rewarded_Android).
   *   Automatically falls back between AdMob and Unity Ads if one network has no fill or fails to show.
   * - On Web / Browser / Preview: launches the interactive fullscreen Web Video Ad Player.
   * Grants `rewarded: true` ONLY after watching the full ad. Closing early returns `rewarded: false`.
   */
  public async showRewardedAd(): Promise<RewardedAdResult> {
    if (!Capacitor.isNativePlatform()) {
      if (!this.webAdPresenter) {
        return {
          rewarded: false,
          error: 'Ad player is initializing — please tap again.',
        };
      }
      return this.webAdPresenter({
        kind: 'rewarded',
        unitId: ADMOB_REWARDED_UNIT_ID,
        unityGameId: UNITY_GAME_ID,
        unityPlacementId: UNITY_REWARDED_PLACEMENT_ID,
        durationSec: 5,
      });
    }

    if (!this.initialized || !this.unityInitialized) {
      await this.initialize();
    }

    if (!this.admobRewardedReady && !this.unityRewardedReady) {
      await Promise.allSettled([
        this.preloadRewarded(),
        this.preloadUnityRewarded(),
      ]);
    }

    if (this.admobRewardedReady) {
      const admobAttempt = await this.showAdMobRewardedInternal();
      if (admobAttempt.status === 'rewarded') {
        return { rewarded: true };
      }
      if (admobAttempt.status === 'early_close') {
        return { rewarded: false, error: admobAttempt.error };
      }

      // AdMob failed to display — automatically fall back to Unity Ads
      if (this.unityRewardedReady || (await this.preloadUnityRewarded())) {
        const unityAttempt = await this.showUnityRewardedInternal();
        if (unityAttempt.status === 'rewarded') {
          return { rewarded: true };
        }
        return { rewarded: false, error: unityAttempt.error };
      }
      return { rewarded: false, error: admobAttempt.error };
    }

    if (this.unityRewardedReady) {
      const unityAttempt = await this.showUnityRewardedInternal();
      if (unityAttempt.status === 'rewarded') {
        return { rewarded: true };
      }
      if (unityAttempt.status === 'early_close') {
        return { rewarded: false, error: unityAttempt.error };
      }

      // Unity failed to display — check if AdMob filled meanwhile
      if (this.admobRewardedReady || (await this.preloadRewarded())) {
        const admobAttempt = await this.showAdMobRewardedInternal();
        if (admobAttempt.status === 'rewarded') {
          return { rewarded: true };
        }
        return { rewarded: false, error: admobAttempt.error };
      }
      return { rewarded: false, error: unityAttempt.error };
    }

    return {
      rewarded: false,
      error: this.lastError
        ? `Ad loading failed (${this.lastError}). Please check internet and try again.`
        : 'Ad not ready yet. Retrying load — please try again in a moment.',
    };
  }

  /**
   * Shows an Interstitial ad after Game Over once every 2 runs starting after Run 1 (Run 1, 3, 5... — never before run 1, never mid-run).
   */
  public async maybeShowInterstitialAfterRun(completedRuns: number): Promise<void> {
    if (completedRuns < 1 || completedRuns % 2 !== 1) return;

    if (!Capacitor.isNativePlatform()) {
      if (this.webAdPresenter) {
        await this.webAdPresenter({
          kind: 'interstitial',
          unitId: ADMOB_INTERSTITIAL_UNIT_ID,
          durationSec: 3,
        });
      }
      return;
    }

    if (!this.initialized) {
      await this.initialize();
    }

    if (!this.interstitialReady) {
      // Wait up to 1.8s if preloading finishes quickly, otherwise preload in background for next run
      const loaded = await Promise.race([
        this.preloadInterstitial(),
        new Promise<boolean>((r) => window.setTimeout(() => r(false), 1800)),
      ]);
      if (!loaded) return;
    }

    try {
      this.interstitialReady = false;
      this.emit();
      await AdMob.showInterstitial();
    } catch {
      this.interstitialReady = false;
      this.emit();
      void this.preloadInterstitial();
    }
  }
}

export const adMobService = new AdMobService();
