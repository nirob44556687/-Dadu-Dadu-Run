/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-7e5eb42b'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "index.html",
    "revision": "82b8ece0484499e25948d6f29d8a1a12"
  }, {
    "url": "icon.svg",
    "revision": "46908b33d292c62bd913b43765a4e3d0"
  }, {
    "url": "assets/web-DRMLRZ8S.js",
    "revision": null
  }, {
    "url": "assets/index-DzSvUfB7.css",
    "revision": null
  }, {
    "url": "assets/index-Bv-fBPs5.js",
    "revision": null
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "87a1c3278155a02862b11b413c8aeb1d"
  }, {
    "url": "pwa-512x512.png",
    "revision": "da259360e3b2af22190d68ca0a3a0ce9"
  }, {
    "url": "pwa-192x192.png",
    "revision": "085c65180a75141908a79dc7039681f9"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "97dcd1c4337cffe8ea05064e4c93b4e8"
  }, {
    "url": "sprites/treasurebag.png",
    "revision": "424d2bc7b41b601c34cd0153dff0461b"
  }, {
    "url": "sprites/runner_uncle.png",
    "revision": "38790c7d70c3c5f3833dcee6b9ed63fe"
  }, {
    "url": "sprites/runner_turban.png",
    "revision": "95ef83ec5bfd07c6330a6c26a7a9ef83"
  }, {
    "url": "sprites/runner_slim.png",
    "revision": "ce6e04d2cb37c135b022b519e90c31f6"
  }, {
    "url": "sprites/runner_skater.png",
    "revision": "bc6ae6f92b09b3d5896ac6bcd405ccae"
  }, {
    "url": "sprites/runner_scholar.png",
    "revision": "f595655abf3917adeb717a0f1fc76870"
  }, {
    "url": "sprites/runner_robocat.png",
    "revision": "55d73239dbd659f139fab05dd797b86f"
  }, {
    "url": "sprites/runner_kid.png",
    "revision": "b5361cd06d135873e8d771b592a3e3cc"
  }, {
    "url": "sprites/road_bg.jpg",
    "revision": "78a39b52911ef39960d654066a148fdb"
  }, {
    "url": "sprites/power_superjump.png",
    "revision": "80d14a2d4d8edea1eebfca1f3c70432b"
  }, {
    "url": "sprites/power_speed.png",
    "revision": "fe1d844ccd878e768f2ecc74f90df17c"
  }, {
    "url": "sprites/power_shield.png",
    "revision": "84ae0d267d1cc8ca7c01cf6645ee0321"
  }, {
    "url": "sprites/power_multiplier.png",
    "revision": "60966714c930a0e09c5d464159a4b0ae"
  }, {
    "url": "sprites/power_magnet.png",
    "revision": "90f3e5be1a668795c6301a2a69160802"
  }, {
    "url": "sprites/power_hourglass.png",
    "revision": "bae53c82a20097b55582471184ec4bbc"
  }, {
    "url": "sprites/power_freeze.png",
    "revision": "80be23ebfde5f4e5787fc06e97faf009"
  }, {
    "url": "sprites/power_double.png",
    "revision": "400dcd141e833ce72a819a86c823c732"
  }, {
    "url": "sprites/moneybag.png",
    "revision": "6fb92a05206d69ecce4080135594993a"
  }, {
    "url": "sprites/logo.png",
    "revision": "d04e47ea8543666d49cb64fa3170e991"
  }, {
    "url": "sprites/icon_timer.png",
    "revision": "42e5e24b86ff3d97b865054b7cd2c3b6"
  }, {
    "url": "sprites/icon_shop.png",
    "revision": "99dc026258f8aeab635f7e84d2d50af6"
  }, {
    "url": "sprites/icon_medal.png",
    "revision": "c5d76fe46d436c04f8a7ff3e0f63a12a"
  }, {
    "url": "sprites/icon_heart.png",
    "revision": "1552f7afe67a4039d585659b70e7abae"
  }, {
    "url": "sprites/icon_crown.png",
    "revision": "1e7801c13259cd371c05083d01aad155"
  }, {
    "url": "sprites/gameover_card.png",
    "revision": "5642846c5414485c5832e9d8201a8a95"
  }, {
    "url": "sprites/dadu.png",
    "revision": "7dcdc3d4ab82c7ca4b7ceab6eccaee17"
  }, {
    "url": "sprites/dadi.png",
    "revision": "ff6a57845b28184c15c3e109fdf82d25"
  }, {
    "url": "sprites/coin.png",
    "revision": "024b516dfa8a6c8c4e0f7227571b0591"
  }, {
    "url": "sprites/caught_3d.png",
    "revision": "f01d659c68332d4e8c12dba8168acd67"
  }, {
    "url": "sprites/card_super.png",
    "revision": "f067964ce7e8386a055f98666854f15f"
  }, {
    "url": "sprites/card_rich.png",
    "revision": "6b45d9227c9dd4ad3c5d4b53e937e8be"
  }, {
    "url": "sprites/card_original.png",
    "revision": "fd3a5a3f4d3fdaeb9564c5f7ce394177"
  }, {
    "url": "sprites/card_funny.png",
    "revision": "a2c688f2b9b1a520630178fbc6a3feb0"
  }, {
    "url": "sprites/card_dadi_special.png",
    "revision": "f262f58a9a3eeddfd31d8fd6b2c04461"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "97dcd1c4337cffe8ea05064e4c93b4e8"
  }, {
    "url": "icon.svg",
    "revision": "46908b33d292c62bd913b43765a4e3d0"
  }, {
    "url": "pwa-192x192.png",
    "revision": "085c65180a75141908a79dc7039681f9"
  }, {
    "url": "pwa-512x512.png",
    "revision": "da259360e3b2af22190d68ca0a3a0ce9"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "87a1c3278155a02862b11b413c8aeb1d"
  }, {
    "url": "sprites/card_dadi_special.png",
    "revision": "f262f58a9a3eeddfd31d8fd6b2c04461"
  }, {
    "url": "sprites/card_funny.png",
    "revision": "a2c688f2b9b1a520630178fbc6a3feb0"
  }, {
    "url": "sprites/card_original.png",
    "revision": "fd3a5a3f4d3fdaeb9564c5f7ce394177"
  }, {
    "url": "sprites/card_rich.png",
    "revision": "6b45d9227c9dd4ad3c5d4b53e937e8be"
  }, {
    "url": "sprites/card_super.png",
    "revision": "f067964ce7e8386a055f98666854f15f"
  }, {
    "url": "sprites/caught_3d.png",
    "revision": "f01d659c68332d4e8c12dba8168acd67"
  }, {
    "url": "sprites/coin.png",
    "revision": "024b516dfa8a6c8c4e0f7227571b0591"
  }, {
    "url": "sprites/dadi.png",
    "revision": "ff6a57845b28184c15c3e109fdf82d25"
  }, {
    "url": "sprites/dadu.png",
    "revision": "7dcdc3d4ab82c7ca4b7ceab6eccaee17"
  }, {
    "url": "sprites/gameover_card.png",
    "revision": "5642846c5414485c5832e9d8201a8a95"
  }, {
    "url": "sprites/icon_crown.png",
    "revision": "1e7801c13259cd371c05083d01aad155"
  }, {
    "url": "sprites/icon_heart.png",
    "revision": "1552f7afe67a4039d585659b70e7abae"
  }, {
    "url": "sprites/icon_medal.png",
    "revision": "c5d76fe46d436c04f8a7ff3e0f63a12a"
  }, {
    "url": "sprites/icon_shop.png",
    "revision": "99dc026258f8aeab635f7e84d2d50af6"
  }, {
    "url": "sprites/icon_timer.png",
    "revision": "42e5e24b86ff3d97b865054b7cd2c3b6"
  }, {
    "url": "sprites/logo.png",
    "revision": "d04e47ea8543666d49cb64fa3170e991"
  }, {
    "url": "sprites/moneybag.png",
    "revision": "6fb92a05206d69ecce4080135594993a"
  }, {
    "url": "sprites/power_double.png",
    "revision": "400dcd141e833ce72a819a86c823c732"
  }, {
    "url": "sprites/power_freeze.png",
    "revision": "80be23ebfde5f4e5787fc06e97faf009"
  }, {
    "url": "sprites/power_hourglass.png",
    "revision": "bae53c82a20097b55582471184ec4bbc"
  }, {
    "url": "sprites/power_magnet.png",
    "revision": "90f3e5be1a668795c6301a2a69160802"
  }, {
    "url": "sprites/power_multiplier.png",
    "revision": "60966714c930a0e09c5d464159a4b0ae"
  }, {
    "url": "sprites/power_shield.png",
    "revision": "84ae0d267d1cc8ca7c01cf6645ee0321"
  }, {
    "url": "sprites/power_speed.png",
    "revision": "fe1d844ccd878e768f2ecc74f90df17c"
  }, {
    "url": "sprites/power_superjump.png",
    "revision": "80d14a2d4d8edea1eebfca1f3c70432b"
  }, {
    "url": "sprites/road_bg.jpg",
    "revision": "78a39b52911ef39960d654066a148fdb"
  }, {
    "url": "sprites/runner_kid.png",
    "revision": "b5361cd06d135873e8d771b592a3e3cc"
  }, {
    "url": "sprites/runner_robocat.png",
    "revision": "55d73239dbd659f139fab05dd797b86f"
  }, {
    "url": "sprites/runner_scholar.png",
    "revision": "f595655abf3917adeb717a0f1fc76870"
  }, {
    "url": "sprites/runner_skater.png",
    "revision": "bc6ae6f92b09b3d5896ac6bcd405ccae"
  }, {
    "url": "sprites/runner_slim.png",
    "revision": "ce6e04d2cb37c135b022b519e90c31f6"
  }, {
    "url": "sprites/runner_turban.png",
    "revision": "95ef83ec5bfd07c6330a6c26a7a9ef83"
  }, {
    "url": "sprites/runner_uncle.png",
    "revision": "38790c7d70c3c5f3833dcee6b9ed63fe"
  }, {
    "url": "sprites/treasurebag.png",
    "revision": "424d2bc7b41b601c34cd0153dff0461b"
  }, {
    "url": "manifest.webmanifest",
    "revision": "df7580860c1858a1c212b3f0384169e3"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));

}));
