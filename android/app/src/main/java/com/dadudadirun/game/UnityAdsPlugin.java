package com.dadudadirun.game;

import android.app.Activity;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.unity3d.ads.IUnityAdsInitializationListener;
import com.unity3d.ads.IUnityAdsLoadListener;
import com.unity3d.ads.IUnityAdsShowListener;
import com.unity3d.ads.UnityAds;
import com.unity3d.ads.UnityAdsLoadOptions;
import com.unity3d.ads.UnityAdsShowOptions;
import java.util.concurrent.atomic.AtomicBoolean;

@CapacitorPlugin(name = "UnityAdsPlugin")
public class UnityAdsPlugin extends Plugin {

    private static final String DEFAULT_GAME_ID = "800496320";
    private static final String DEFAULT_REWARDED_PLACEMENT = "BP_Rewarded_Android";

    @PluginMethod
    public void isInitialized(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("initialized", UnityAds.isInitialized());
        call.resolve(ret);
    }

    @PluginMethod
    public void initialize(PluginCall call) {
        final String gameId = call.getString("gameId", DEFAULT_GAME_ID);
        final Boolean testModeFlag = call.getBoolean("testMode", false);
        final boolean testMode = testModeFlag != null && testModeFlag;

        if (UnityAds.isInitialized()) {
            JSObject ret = new JSObject();
            ret.put("initialized", true);
            ret.put("gameId", gameId);
            call.resolve(ret);
            return;
        }

        final AtomicBoolean settled = new AtomicBoolean(false);
        Activity activity = getActivity();
        Runnable initTask = () -> UnityAds.initialize(
            getContext().getApplicationContext(),
            gameId,
            testMode,
            new IUnityAdsInitializationListener() {
                @Override
                public void onInitializationComplete() {
                    if (settled.compareAndSet(false, true)) {
                        JSObject ret = new JSObject();
                        ret.put("initialized", true);
                        ret.put("gameId", gameId);
                        call.resolve(ret);
                    }
                }

                @Override
                public void onInitializationFailed(
                    UnityAds.UnityAdsInitializationError error,
                    String message
                ) {
                    if (settled.compareAndSet(false, true)) {
                        call.reject(
                            "Unity Ads init failed [" + error.name() + "]: " + message
                        );
                    }
                }
            }
        );

        if (activity != null) {
            activity.runOnUiThread(initTask);
        } else {
            initTask.run();
        }
    }

    @PluginMethod
    public void loadRewarded(PluginCall call) {
        final String placementId = call.getString("placementId", DEFAULT_REWARDED_PLACEMENT);
        if (!UnityAds.isInitialized()) {
            call.reject("Unity Ads SDK is not initialized yet.");
            return;
        }

        final AtomicBoolean settled = new AtomicBoolean(false);
        Activity activity = getActivity();
        Runnable loadTask = () -> UnityAds.load(
            placementId,
            new UnityAdsLoadOptions(),
            new IUnityAdsLoadListener() {
                @Override
                public void onUnityAdsAdLoaded(String loadedPlacementId) {
                    if (settled.compareAndSet(false, true)) {
                        JSObject ret = new JSObject();
                        ret.put("loaded", true);
                        ret.put("placementId", loadedPlacementId);
                        call.resolve(ret);
                    }
                }

                @Override
                public void onUnityAdsFailedToLoad(
                    String failedPlacementId,
                    UnityAds.UnityAdsLoadError error,
                    String message
                ) {
                    if (settled.compareAndSet(false, true)) {
                        call.reject(
                            "Unity Ads load failed [" + error.name() + "]: " + message
                        );
                    }
                }
            }
        );

        if (activity != null) {
            activity.runOnUiThread(loadTask);
        } else {
            loadTask.run();
        }
    }

    @PluginMethod
    public void showRewarded(PluginCall call) {
        final String placementId = call.getString("placementId", DEFAULT_REWARDED_PLACEMENT);
        final Activity activity = getActivity();
        if (activity == null) {
            call.reject("Activity unavailable for Unity Ads.");
            return;
        }
        if (!UnityAds.isInitialized()) {
            call.reject("Unity Ads SDK is not initialized yet.");
            return;
        }

        final AtomicBoolean settled = new AtomicBoolean(false);
        activity.runOnUiThread(() ->
            UnityAds.show(
                activity,
                placementId,
                new UnityAdsShowOptions(),
                new IUnityAdsShowListener() {
                    @Override
                    public void onUnityAdsShowFailure(
                        String failedPlacementId,
                        UnityAds.UnityAdsShowError error,
                        String message
                    ) {
                        if (settled.compareAndSet(false, true)) {
                            call.reject(
                                "Unity Ads show failed [" + error.name() + "]: " + message
                            );
                        }
                    }

                    @Override
                    public void onUnityAdsShowStart(String startedPlacementId) {
                        // Ad playback started
                    }

                    @Override
                    public void onUnityAdsShowClick(String clickedPlacementId) {
                        // Ad clicked
                    }

                    @Override
                    public void onUnityAdsShowComplete(
                        String completedPlacementId,
                        UnityAds.UnityAdsShowCompletionState state
                    ) {
                        if (settled.compareAndSet(false, true)) {
                            boolean rewarded =
                                state == UnityAds.UnityAdsShowCompletionState.COMPLETED;
                            boolean skipped =
                                state == UnityAds.UnityAdsShowCompletionState.SKIPPED;
                            JSObject ret = new JSObject();
                            ret.put("rewarded", rewarded);
                            ret.put("skipped", skipped);
                            ret.put("placementId", completedPlacementId);
                            call.resolve(ret);
                        }
                    }
                }
            )
        );
    }
}
