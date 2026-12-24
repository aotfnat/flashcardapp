//service-worker.js Flashcard app
//Version 1.30
//SOC: Bumped CACHE version only (no logic changes here) so that
//     index.html's Pronunciations list and "Read as" card text for Read
//     Aloud get picked up by clients on their next update check or fresh
//     install.
//
//Version 1.29
//SOC: Bumped CACHE version only (no logic changes here) so that
//     index.html's new Select All button (Decks menu, Select mode) gets
//     picked up by clients on their next update check or fresh install.
//
//Version 1.28
//SOC: Bumped CACHE version only (no logic changes here) so that
//     index.html's changes (automatic update check on launch, full-screen
//     picture viewer with zoom/pan, and Read Aloud mode) get picked up by
//     clients on their next update check or fresh install.
//
//Version 1.27
//SOC: Bumped CACHE version only (no logic changes here) so that
//     index.html's changes (Best time on the deck start screen, the new
//     Invert Q/A deck option, white "Mark Done" text and the "Mark Not
//     Done" toggle) get picked up by clients on their next "Check for
//     Update" or fresh install.
//
//Version 1.26
//SOC: Bumped CACHE version only (no logic changes here) so that
//     index.html's changes (page zoom turned off, "Active deck:" label,
//     reordered Settings without Draw Debug) get picked up by clients on
//     their next "Check for Update" or fresh install.
//
//Version 1.25
//SOC: Bumped CACHE version only (no logic changes here) so that
//     index.html's new Add Card popup (the menu's Add Card button now
//     opens a popup for the question, answer and pictures instead of
//     boxes inside the menu) gets picked up by clients on their next
//     "Check for Update" or fresh install.
//
//Version 1.24
//SOC: Bumped CACHE version only (no logic changes here) so that
//     index.html's fix for Show Answer, Correct and Incorrect all showing
//     at once after reopening a backgrounded app gets picked up by
//     clients on their next "Check for Update" or fresh install.
//
//Version 1.23
//SOC: Bumped CACHE version only (no logic changes here) so that
//     index.html's picture storage fix (pictures shrunk before saving and
//     kept in IndexedDB instead of localStorage, with automatic migration
//     of existing pictures) gets picked up by clients on their next
//     "Check for Update" or fresh install.
//
//Version 1.22
//SOC: Bumped CACHE version only (no logic changes here) so that
//     index.html's new Edit Card popup (editing a card from the menu's
//     Edit Cards list now opens a popup with Question/Answer text and
//     both pictures instead of inline fields) gets picked up by clients
//     on their next "Check for Update" or fresh install.
//
//Version 1.21
//SOC: Bumped CACHE version only (no logic changes here) so that
//     index.html's card picture changes (separate question/answer
//     pictures, text above pictures, pinch-zoom/pan) get picked up by
//     clients on their next "Check for Update" or fresh install.

const CACHE = "study-cards-v1.30";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json"
];

// Optional: cached individually (not via addAll) so a missing file
// doesn't cause the entire install to fail.
const OPTIONAL_ASSETS = [
  "./icon-192.png",
  "./icon-512.png"
];

// Bypasses the HTTP cache so "Check for Update" reliably fetches the latest
// deployed files instead of whatever the browser already had cached.
function freshRequest(url) {
  return new Request(url, { cache: "reload" });
}

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(cache => {
      return cache.addAll(CORE_ASSETS.map(freshRequest)).then(() => {
        return Promise.all(
          OPTIONAL_ASSETS.map(asset =>
            cache.add(freshRequest(asset)).catch(err => {
              console.warn("Skipping optional asset (not found?):", asset, err);
            })
          )
        );
      });
    })
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key !== CACHE).map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  e.respondWith(
    caches.match(e.request).then(res => {
      if (res) return res;
      return fetch(e.request).catch(() => {
        if (e.request.mode === "navigate") {
          return caches.match("./index.html");
        }
        return new Response("Offline", { status: 503, statusText: "Offline" });
      });
    })
  );
});
