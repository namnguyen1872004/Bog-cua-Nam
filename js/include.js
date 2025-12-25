async function loadPartial(selector, url) {
  const el = document.querySelector(selector);
  if (!el) return;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Không load được ${url}`);
  el.innerHTML = await res.text();
}

function setActiveMenu() {
  const current = (
    location.pathname.split("/").pop() || "index.html"
  ).toLowerCase();
  document.querySelectorAll(".menu a").forEach((a) => {
    const href = (a.getAttribute("href") || "").toLowerCase();
    if (href === current) a.classList.add("active");
  });
}

function setYear() {
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
}

async function initLayout() {
  await loadPartial("#siteHeader", "partials/header.html");
  await loadPartial("#siteFooter", "partials/footer.html");
  setActiveMenu();
  setYear();
}

initLayout().catch(console.error);
