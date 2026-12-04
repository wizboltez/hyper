(() => {
  const cat = window.HyperFlowerCat;
  const get = id => document.getElementById(id);
  const fields = ["petal", "center"];
  const options = { petal: "#f6aed5", center: "#ffea91", paused: false };
  try {
    const saved = JSON.parse(localStorage.getItem("flowercat-playground") || "{}");
    for (const key of fields) if (/^#[0-9a-f]{6}$/i.test(saved[key])) options[key] = saved[key].toLowerCase();
    options.paused = saved.paused === true;
  } catch { /* The playground also works when local storage is unavailable. */ }
  const labels = { sit: "Sitting", run: "Running", play: "Playing", stretch: "Stretching", pounce: "Pouncing" };
  const stage = document.querySelector("[data-flower-cat-stage]");
  let action = "sit";
  function activity() {
    get("activity").textContent = options.paused ? "Paused" : labels[action];
    get("activity").parentElement.toggleAttribute("data-paused", options.paused);
  }
  window.addEventListener("flower-cat:action", event => { action = event.detail.action; activity(); });
  function refresh(changes) {
    Object.assign(options, changes);
    cat.configure(changes);
    for (const key of fields) {
      document.documentElement.style.setProperty("--" + key, options[key]);
      get(key).value = options[key];
      get(key + "-code").textContent = options[key].toUpperCase();
    }
    for (const button of document.querySelectorAll("[data-pair]")) {
      button.setAttribute("aria-pressed", button.dataset.pair === [options.petal, options.center].join(","));
    }
    get("pause").setAttribute("aria-pressed", String(options.paused));
    get("pause-label").textContent = options.paused ? "Resume" : "Pause";
    activity();
    try { localStorage.setItem("flowercat-playground", JSON.stringify(options)); } catch { /* Optional persistence. */ }
  }
  for (const key of fields) get(key).addEventListener("input", event => refresh({ [key]: event.target.value }));
  for (const button of document.querySelectorAll("[data-pair]")) {
    button.addEventListener("click", () => {
      const [petal, center] = button.dataset.pair.split(",");
      refresh({ petal, center });
    });
  }
  get("pause").addEventListener("click", () => refresh({ paused: !options.paused }));
  stage.addEventListener("click", event => cat.call(event.clientX, event.clientY));
  get("call").addEventListener("click", () => {
    const rect = stage.getBoundingClientRect();
    cat.call(rect.left + rect.width / 2, rect.top + rect.height / 2);
  });
  const dialog = get("install-dialog");
  get("setup").addEventListener("click", () => dialog.showModal());
  get("close-dialog").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  refresh(options);
})();
