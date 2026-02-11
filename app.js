const STORAGE_KEY = "wl_store_data_v1";

const defaultData = {
  brand: {
    name: "Mi Tienda White Label",
    tagline: "Comercio profesional y editable desde dashboard.",
    logo: "https://images.unsplash.com/photo-1556740738-b6a63e27c4df?w=200"
  },
  usdRate: 1185,
  wallets: ["Binance", "Lemon", "Fiwind"],
  banners: [
    { title: "Promo Pro", image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200" },
    { title: "Marca Blanca", image: "https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=1200" }
  ],
  products: [
    { name: "Plan Profesional", price: 29999, image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800" },
    { name: "Automatización IA", price: 57999, image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800" }
  ]
};

const state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : structuredClone(defaultData);
  } catch {
    return structuredClone(defaultData);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  renderAll();
}

function renderAll() {
  renderBrand();
  renderBanners();
  renderProducts();
  renderCommerce();
  renderAdminLists();
  fillInputs();
}

function renderBrand() {
  document.getElementById("brandName").textContent = state.brand.name;
  document.getElementById("brandTagline").textContent = state.brand.tagline;
  document.getElementById("brandLogo").src = state.brand.logo;
}

function renderBanners() {
  const container = document.getElementById("bannerContainer");
  container.innerHTML = state.banners
    .map((b) => `<article class="banner"><img src="${b.image}" alt="${b.title}"/><strong>${b.title}</strong></article>`)
    .join("");
}

function renderProducts() {
  const grid = document.getElementById("productGrid");
  grid.innerHTML = state.products
    .map(
      (p) => `<article class="product">
        <img src="${p.image}" alt="${p.name}"/>
        <div class="product-content">
          <strong>${p.name}</strong>
          <p>$${Number(p.price).toLocaleString("es-AR")} ARS</p>
          <small>≈ USD ${(p.price / state.usdRate).toFixed(2)}</small>
        </div>
      </article>`
    )
    .join("");
}

function renderCommerce() {
  document.getElementById("usdRate").textContent = Number(state.usdRate).toLocaleString("es-AR");
  document.getElementById("walletList").innerHTML = state.wallets.map((w) => `<li>${w}</li>`).join("");
  document.querySelectorAll(".wallet-toggle").forEach((checkbox) => {
    checkbox.checked = state.wallets.includes(checkbox.value);
  });
}

function renderAdminLists() {
  const bannerList = document.getElementById("bannerAdminList");
  bannerList.innerHTML = state.banners
    .map((b, i) => `<li>${b.title}<button class="btn danger" onclick="removeBanner(${i})">Eliminar</button></li>`)
    .join("");

  const productList = document.getElementById("productAdminList");
  productList.innerHTML = state.products
    .map((p, i) => `<li>${p.name} - $${p.price}<button class="btn danger" onclick="removeProduct(${i})">Eliminar</button></li>`)
    .join("");
}

function fillInputs() {
  document.getElementById("brandNameInput").value = state.brand.name;
  document.getElementById("brandTaglineInput").value = state.brand.tagline;
  document.getElementById("brandLogoInput").value = state.brand.logo;
  document.getElementById("usdInput").value = state.usdRate;
}

function removeBanner(index) {
  state.banners.splice(index, 1);
  saveState();
}

function removeProduct(index) {
  state.products.splice(index, 1);
  saveState();
}

window.removeBanner = removeBanner;
window.removeProduct = removeProduct;

// Dashboard and tabs
const dashboardPanel = document.getElementById("dashboardPanel");
document.getElementById("openDashboardBtn").addEventListener("click", () => dashboardPanel.classList.remove("hidden"));
document.getElementById("closeDashboardBtn").addEventListener("click", () => dashboardPanel.classList.add("hidden"));

document.querySelectorAll(".tab").forEach((tabBtn) => {
  tabBtn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".tab-pane").forEach((p) => p.classList.remove("active"));
    tabBtn.classList.add("active");
    document.getElementById(`tab-${tabBtn.dataset.tab}`).classList.add("active");
  });
});

// Save events
document.getElementById("saveBrandingBtn").addEventListener("click", () => {
  state.brand.name = document.getElementById("brandNameInput").value.trim() || defaultData.brand.name;
  state.brand.tagline = document.getElementById("brandTaglineInput").value.trim() || defaultData.brand.tagline;
  state.brand.logo = document.getElementById("brandLogoInput").value.trim() || defaultData.brand.logo;
  saveState();
});

document.getElementById("addBannerBtn").addEventListener("click", () => {
  const title = document.getElementById("bannerTitleInput").value.trim();
  const image = document.getElementById("bannerImageInput").value.trim();
  if (!title || !image) return;
  state.banners.push({ title, image });
  document.getElementById("bannerTitleInput").value = "";
  document.getElementById("bannerImageInput").value = "";
  saveState();
});

document.getElementById("addProductBtn").addEventListener("click", () => {
  const name = document.getElementById("productNameInput").value.trim();
  const price = Number(document.getElementById("productPriceInput").value);
  const image = document.getElementById("productImageInput").value.trim();
  if (!name || !price || !image) return;
  state.products.push({ name, price, image });
  document.getElementById("productNameInput").value = "";
  document.getElementById("productPriceInput").value = "";
  document.getElementById("productImageInput").value = "";
  saveState();
});

document.getElementById("saveCommerceBtn").addEventListener("click", () => {
  const newRate = Number(document.getElementById("usdInput").value);
  if (newRate > 0) state.usdRate = newRate;
  state.wallets = [...document.querySelectorAll(".wallet-toggle:checked")].map((w) => w.value);
  saveState();
});

// Chat + AI helper
const chatMessages = document.getElementById("chatMessages");
function addMessage(role, text) {
  const div = document.createElement("div");
  div.className = `msg ${role}`;
  div.textContent = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function aiReply(input) {
  const text = input.toLowerCase();
  if (text.includes("reclamo")) return "Tu reclamo fue escalado a soporte humano. Te responderemos por este chat.";
  if (text.includes("usd") || text.includes("dólar") || text.includes("dolar")) {
    return `La cotización actual es 1 USD = $${state.usdRate.toLocaleString("es-AR")} ARS.`;
  }
  if (text.includes("billetera") || text.includes("pago")) {
    return `Podés pagar con: ${state.wallets.join(", ")}.`;
  }
  if (text.includes("producto") || text.includes("precio")) {
    const top = state.products.slice(0, 3).map((p) => `${p.name} ($${p.price})`).join(", ");
    return `Productos destacados: ${top}. Si querés, te recomiendo uno según tu presupuesto.`;
  }
  return "Soy el asistente IA de la tienda. Puedo ayudarte con productos, pagos, USD y reclamos.";
}

document.getElementById("chatForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text) return;
  addMessage("user", text);
  setTimeout(() => addMessage("bot", aiReply(text)), 350);
  input.value = "";
});

addMessage("bot", "Hola, soy tu asistente IA. ¿Te ayudo con productos, pagos o reclamos?");
renderAll();
