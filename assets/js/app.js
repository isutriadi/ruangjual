// Samakan ASSET_VERSION dengan versi pada index.html setiap rilis.
const ASSET_VERSION = "20261206153400";

const STORE_CONFIG = {
  whatsappNumber: "628xxxxxxxxxx", // Ganti dengan nomor WhatsApp toko, format internasional tanpa tanda +.
  productsPerPage: 6
};

const productGrid = document.getElementById("productGrid");
const pagination = document.getElementById("pagination");
const productCount = document.getElementById("productCount");
const productSearch = document.getElementById("productSearch");
const categoryFilter = document.getElementById("categoryFilter");\nconst productSearch = document.getElementById("productSearch");\nconst categoryFilter = document.getElementById("categoryFilter");
const imageDialog = document.getElementById("imageDialog");
const dialogImage = document.getElementById("dialogImage");
const dialogName = document.getElementById("dialogName");
let products = [];
let currentPage = 1;
let searchQuery = "";
let selectedCategory = "";\nlet searchQuery = "";\nlet selectedCategory = "";

const formatPrice = (price) => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0
}).format(price);

function createProductCard(product) {
  const article = document.createElement("article");
  article.className = "product-card";

  const imageButton = document.createElement("button");
  imageButton.className = "product-image-button";
  imageButton.type = "button";
  imageButton.setAttribute("aria-label", `Perbesar gambar ${product.name}`);

  const image = document.createElement("img");
  image.src = product.thumbnail || product.image;
  image.alt = product.name;
  image.loading = "lazy";
  image.addEventListener("error", () => {
    image.src = "https://placehold.co/800x600/eaf4f8/086288?text=Product+Image";
  }, { once: true });
  const zoomHint = document.createElement("span");
  zoomHint.className = "zoom-hint";
  zoomHint.setAttribute("aria-hidden", "true");
  zoomHint.textContent = "⌕";
  imageButton.append(image, zoomHint);
  imageButton.addEventListener("click", () => openImage(product));

  const info = document.createElement("div");
  info.className = "product-info";
  const category = document.createElement("span");
  category.className = "product-category";
  category.textContent = product.category || "Produk pilihan";
  const name = document.createElement("h3");
  name.className = "product-name";
  name.textContent = product.name;
  const description = document.createElement("p");
  description.className = "product-description";
  description.textContent = product.description || "";
  const bottom = document.createElement("div");
  bottom.className = "product-bottom";
  const price = document.createElement("span");
  price.className = "product-price";
  price.textContent = formatPrice(product.price);
  const order = document.createElement("button");
  order.className = "order-button";
  order.type = "button";
  order.innerHTML = 'Pesan <span aria-hidden="true">↗</span>';
  order.addEventListener("click", () => orderOnWhatsApp(product));
  bottom.append(price, order);
  info.append(category, name, description, bottom);
  article.append(imageButton, info);
  return article;
}

function openImage(product) {
  dialogImage.src = product.image || product.thumbnail;
  dialogImage.alt = product.name;
  dialogName.textContent = product.name;
  if (typeof imageDialog.showModal === "function") imageDialog.showModal();
}

function orderOnWhatsApp(product) {
  const number = STORE_CONFIG.whatsappNumber.replace(/\D/g, "");
  if (!number || number.includes("xxxxxxxxxx")) {
    alert("Nomor WhatsApp toko belum diatur. Silakan isi STORE_CONFIG.whatsappNumber di assets/js/app.js.");
    return;
  }
  const message = `Saya berminat dengan produk ${product.name}.`;
  const url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function renderPagination(totalPages) {
  pagination.replaceChildren();
  if (totalPages <= 1) return;
  const addButton = (label, page, disabled = false, current = false) => {
    const button = document.createElement("button");
    button.className = "page-button";
    button.type = "button";
    button.textContent = label;
    button.disabled = disabled;
    if (current) button.setAttribute("aria-current", "page");
    button.addEventListener("click", () => {
      currentPage = page;
      renderProducts();
      document.getElementById("katalog").scrollIntoView({ behavior: "smooth" });
    });
    pagination.append(button);
  };
  addButton("←", currentPage - 1, currentPage === 1);
  for (let page = 1; page <= totalPages; page += 1) {
    addButton(String(page), page, false, page === currentPage);
  }
  addButton("→", currentPage + 1, currentPage === totalPages);
}

function getFilteredProducts() {
  const query = searchQuery.trim().toLocaleLowerCase("id");
  return products.filter((product) => {
    const title = String(product.name || "").toLocaleLowerCase("id");
    const description = String(product.description || "").toLocaleLowerCase("id");
    const matchesText = !query || title.includes(query) || description.includes(query);
    const matchesCategory = !selectedCategory || product.category === selectedCategory;
    return matchesText && matchesCategory;
  });
}

function populateCategoryFilter() {
  const categories = [...new Set(products
    .map((product) => String(product.category || "").trim())
    .filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, "id"));

  categoryFilter.replaceChildren();
  const allOption = document.createElement("option");
  allOption.value = "";
  allOption.textContent = "Semua kategori";
  categoryFilter.append(allOption);

  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categoryFilter.append(option);
  });
}

function renderProducts() {
  const filteredProducts = getFilteredProducts();
  const totalPages = Math.ceil(filteredProducts.length / STORE_CONFIG.productsPerPage);
  currentPage = Math.min(currentPage, Math.max(totalPages, 1));
  const start = (currentPage - 1) * STORE_CONFIG.productsPerPage;
  const visibleProducts = filteredProducts.slice(start, start + STORE_CONFIG.productsPerPage);
  productGrid.replaceChildren();
  if (!visibleProducts.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Tidak ada produk yang cocok. Coba kata kunci atau kategori lain.";
    productGrid.append(empty);
  } else {
    visibleProducts.forEach((product) => productGrid.append(createProductCard(product)));
  }
  productCount.textContent = filteredProducts.length === products.length\n    ? `${products.length} produk tersedia`\n    : `${filteredProducts.length} dari ${products.length} produk ditemukan`;
  renderPagination(totalPages);
}

async function init() {
  document.getElementById("year").textContent = new Date().getFullYear();
  try {
    const response = await fetch(`data/products.json?v=${ASSET_VERSION}`);
    if (!response.ok) throw new Error("Gagal mengambil data produk.");
    const data = await response.json();
    products = Array.isArray(data.products) ? data.products : [];
    populateCategoryFilter();
    renderProducts();
  } catch (error) {
    productGrid.innerHTML = '<div class="empty-state">Data produk belum dapat dimuat. Jalankan website melalui web server lokal, bukan membuka file HTML secara langsung.</div>';
    productCount.textContent = "Data tidak tersedia";
    console.error(error);
  }
}

productSearch.addEventListener("input", () => {
  searchQuery = productSearch.value;
  currentPage = 1;
  renderProducts();
});
categoryFilter.addEventListener("change", () => {
  selectedCategory = categoryFilter.value;
  currentPage = 1;
  renderProducts();
});

productSearch.addEventListener("input", () => {
  searchQuery = productSearch.value;
  currentPage = 1;
  renderProducts();
});
categoryFilter.addEventListener("change", () => {
  selectedCategory = categoryFilter.value;
  currentPage = 1;
  renderProducts();
});

document.getElementById("dialogClose").addEventListener("click", () => imageDialog.close());
imageDialog.addEventListener("click", (event) => {
  if (event.target === imageDialog) imageDialog.close();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && imageDialog.open) imageDialog.close();
});
const menuToggle = document.getElementById("menuToggle");
menuToggle.addEventListener("click", () => {
  const nav = document.querySelector(".main-nav");
  const isOpen = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
document.querySelectorAll(".main-nav a").forEach((link) => link.addEventListener("click", () => {
  document.querySelector(".main-nav").classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

init();