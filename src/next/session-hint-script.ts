// Runs before hydration. Adds fl-hide-card unless the signed-out English card on "/" should show.
// Reads "fideslayer:web:language", which mirrors LOCAL_STORAGE_KEYS.language in src/localStorageKeys.ts.
export const SESSION_HINT_SCRIPT = `(function () {
  try {
    var h = location.pathname !== "/";
    var k = Object.keys(localStorage);
    for (var i = 0; i < k.length; i++) if (k[i].indexOf("@@auth0spajs@@::") === 0) h = true;
    var l = localStorage.getItem("fideslayer:web:language") || navigator.language || "en";
    if (!/^en/i.test(l)) h = true;
    if (h) {
      document.documentElement.classList.add("fl-hide-card");
      console.warn("fideslayer: sign-in card hidden by session hint");
    }
  } catch (e) {
    document.documentElement.classList.add("fl-hide-card");
    window.__flHintError = e;
    console.warn("fideslayer: session hint failed, sign-in card hidden", e);
  }
})();`;
