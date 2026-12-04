(() => {
  const get = id => document.getElementById(id);
  const initial = { petal: "#f8b1db", paused: false, visible: true, sound: true };
  function display(settings) {
    for (const key of Object.keys(settings)) {
      if (!(key in initial)) continue;
      const prop = typeof initial[key] === "boolean" ? "checked" : "value";
      get(key)[prop] = settings[key] ?? initial[key];
    }
    get("call").disabled = !get("visible").checked || get("paused").checked;
  }
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local") display(Object.fromEntries(Object.entries(changes).map(([key, change]) => [key, change.newValue])));
  });
  chrome.storage.local.get(initial).then(settings => {
    display(settings);
    document.querySelector("fieldset").disabled = false;
  }).catch(() => { get("status").textContent = "Couldn’t load your settings. Reopen the extension to try again."; });
  for (const key of Object.keys(initial)) {
    get(key).addEventListener("input", event => {
      const value = typeof initial[key] === "boolean" ? event.target.checked : event.target.value;
      chrome.storage.local.set({ [key]: value }).catch(() => { get("status").textContent = "Couldn’t save this change."; });
    });
  }
  get("call").addEventListener("click", async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const reply = await chrome.tabs.sendMessage(tab.id, { type: "flower-cat:call" });
      get("status").textContent = reply?.ok ? "Miso is here." : "Enable Show Miso and let her roam first.";
    } catch { get("status").textContent = "Open or refresh a regular webpage to call Miso there."; }
  });
})();
