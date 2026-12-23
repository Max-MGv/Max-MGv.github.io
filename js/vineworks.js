/* Case study page: EN / KA switch for the guest-facing screens, and click-to-enlarge. */
(function () {
  const root = document.querySelector(".case");
  if (!root) return;
  const buttons = root.querySelectorAll(".lang button");
  buttons.forEach((b) =>
    b.addEventListener("click", () => {
      buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      root.querySelectorAll("img[data-ka]").forEach((i) => { i.src = i.dataset[b.dataset.lang]; });
    })
  );

  const box = document.createElement("dialog");
  box.className = "lightbox";
  box.setAttribute("aria-label", "Enlarged screenshot");
  const big = document.createElement("img");
  box.appendChild(big);
  document.body.appendChild(box);
  box.addEventListener("click", () => box.close());
  root.querySelectorAll("button.zoom").forEach((b) =>
    b.addEventListener("click", () => {
      const img = b.querySelector("img");
      big.src = img.src;
      big.alt = img.alt;
      box.showModal();
    })
  );
})();
