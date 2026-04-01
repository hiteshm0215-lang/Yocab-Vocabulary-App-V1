/*
  NOTE: A service worker is a special JavaScript file that runs in the
  BACKGROUND — separate from your app's main code. Think of it as a
  silent assistant that sits between your app and the internet.

  Normal request flow (without service worker):
    App → Internet → Gets file → Shows it

  With service worker:
    App → Service Worker → "I have that cached!" → Shows it
                        → "I don't have it" → Internet → Saves it → Shows it

  This is how the app works with zero data after the first load.
*/


// ─── STEP 1: DEFINE WHAT TO CACHE ────────────────────────────────────────────

const CACHE_NAME = 'yocab-v1';
/*
  NOTE: The cache has a name/version. If you ever update the app and want
  users to get fresh files, you'd change this to 'yocab-v2'.
  It's like a version number for your offline storage.
*/

const FILES_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './Yocab_Logo.png'
];
/*
  NOTE: This is the list of files the service worker will save on the device
  during installation. These are ALL the files our app needs to run.
  Since we only have one HTML file, the list is short!
  In a bigger app with separate CSS/JS/image files, you'd list all of them here.
*/


// ─── STEP 2: INSTALL EVENT ────────────────────────────────────────────────────
/*
  NOTE: The "install" event fires ONE TIME — the very first time the user
  visits your app. This is when we download and save all the files above.
  Think of it like the app's first-time setup.
*/

self.addEventListener('install', event => {
  /*
    NOTE: "self" in a service worker refers to the service worker itself
    (not the page). It's like Python's "self" in a class method.

    event.waitUntil() tells the browser: "don't finish installing until
    this async task is done." If we didn't use this, the browser might
    finish setup before the files are saved.
  */
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      /*
        NOTE: caches.open() opens (or creates) a cache storage box with our name.
        .then() is how JavaScript handles async tasks — "when that's done, do this."
        It's like Python's async/await but older style.
      */
      console.log('Yocab: Caching app files for offline use');
      return cache.addAll(FILES_TO_CACHE);
      // NOTE: addAll() downloads every file in the list and stores it.
    })
  );
});


// ─── STEP 3: ACTIVATE EVENT ──────────────────────────────────────────────────
/*
  NOTE: The "activate" event fires after install, and also when you update
  the service worker. We use it to clean up OLD caches from previous versions.
  If we changed CACHE_NAME to 'yocab-v2', this code deletes 'yocab-v1'.
*/

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keyList => {
      // NOTE: caches.keys() gets a list of ALL cache names stored on this device.
      return Promise.all(
        keyList
          .filter(key => key !== CACHE_NAME)
          // NOTE: Keep only caches that DON'T match our current version name.
          .map(key => {
            console.log('Yocab: Deleting old cache:', key);
            return caches.delete(key);
          })
      );
    })
  );
});


// ─── STEP 4: FETCH EVENT (THE MAIN MAGIC) ────────────────────────────────────
/*
  NOTE: The "fetch" event fires every single time the app tries to load
  ANYTHING — a file, an image, even just the page itself.
  This is where we intercept and serve from cache instead of the internet.
*/

self.addEventListener('fetch', event => {
  event.respondWith(
    /*
      NOTE: respondWith() lets us override what the browser gets back.
      Instead of going to the internet, we check the cache first.
    */
    caches.match(event.request).then(cachedResponse => {
      if (cachedResponse) {
        // We have it saved — return it immediately, no internet needed!
        return cachedResponse;
      }
      // We don't have it cached — go fetch it from the internet normally.
      return fetch(event.request);
    })
  );
});