(() => {
  const root = new URL(".", document.currentScript.src);
  const page = document.querySelector("[data-flower-cat-demo]") ? "Cat" : null;
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = new URL("nav.css", root).href;
  document.head.append(css);
  const bar = document.querySelector(".topbar .bar-inner") || document.createElement("header");
  if (!bar.isConnected) document.body.prepend(bar);
  bar.id = "hyper-motion-nav";
  const home = document.createElement("a");
  home.className = "studio-home";
  home.textContent = "hyper";
  home.href = location.protocol === "file:" ? new URL("index.html", root).href : "/";
  home.setAttribute("aria-label", "Hyper home");
  const nav = document.createElement("nav");
  nav.setAttribute("aria-label", "Motion studio");
  for (const [title, file] of [["Cat","index.html"], ["Stickers","stickers/index.html"], ["Icons","icons/index.html"], ["Clips","coins/index.html"]]) {
    const link = document.createElement("a");
    link.textContent = title;
    link.href = new URL(file, root).href;
    if (title === page || location.pathname === new URL(link.href).pathname || location.pathname + "index.html" === new URL(link.href).pathname) link.setAttribute("aria-current", "page");
    nav.append(link);
  }
  bar.prepend(home, nav);
})();
