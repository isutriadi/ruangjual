// Application logic only. Store settings and interface copy are loaded from JSON.
const ASSET_VERSION = "20261206160000";
const DATA_URLS = {
  config: `data/store-config.json?v=${ASSET_VERSION}`,
  translations: `data/translations.json?v=${ASSET_VERSION}`,
  products: `data/products.json?v=${ASSET_VERSION}`
};

const productGrid = document.getElementById("productGrid");
const pagination = document.getElementById("pagination");
const productCount = document.getElementById("productCount");
const productSearch = document.getElementById("productSearch");
const clearSearch = document.getElementById("clearSearch");
const categoryFilter = document.getElementById("categoryFilter");
const languageSelect = document.getElementById("languageSelect");
const imageDialog = document.getElementById("imageDialog");
const dialogImage = document.getElementById("dialogImage");
const dialogName = document.getElementById("dialogName");

let storeConfig;
let translations;
let products = [];
let currentLanguage = "id";
let currentPage = 1;
let searchQuery = "";
let selectedCategory = "";

const t = (key, values = {}) => {
  let message = translations?.[currentLanguage]?.[key]
    ?? translations?.[storeConfig?.localization?.defaultLanguage]?.[key]
    ?? key;
  Object.entries(values).forEach(([name, value]) => {
    message = message.replaceAll(`{${name}}`, String(value));
  });
  return message;
};

const productText = (product, field) =>
  product.i18n?.[currentLanguage]?.[field] ?? product[field] ?? "";

const formatPrice = (price) => new Intl.NumberFormat(
  storeConfig.localization.numberLocales[currentLanguage],
  { style: "currency", currency: storeConfig.commerce.currency, maximumFractionDigits: 0 }
).format(price);

function applyTranslations() {
  document.documentElement.lang = currentLanguage;
  document.title = t("documentTitle", { store: storeConfig.store.name });
  document.getElementById("metaDescription").content = t("metaDescription");

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    element.setAttribute("aria-label", t(element.dataset.i18nAriaLabel));
  });
  document.querySelectorAll("[data-i18n-title]").forEach((element) => {
    element.title = t(element.dataset.i18nTitle);
  });

  populateCategoryFilter();
  renderProducts();
  if (imageDialog.open && dialogName.textContent) {
    const product = products.find((item) => productText(item, "name") === dialogName.textContent
      || item.name === dialogName.dataset.productName);
    if (product) openImage(product);
  }
}

function createProductCard(product) {
  const nameText = productText(product, "name");
  const article = document.createElement("article");
  article.className = "product-card";

  const imageButton = document.createElement("button");
  imageButton.className = "product-image-button";
  imageButton.type = "button";
  imageButton.setAttribute("aria-label", t("zoomImage", { product: nameText }));

  const image = document.createElement("img");
  image.src = product.thumbnail || product.image;
  image.alt = nameText;
  image.loading = "lazy";
  image.addEventListener("error", () => {
    image.src = storeConfig.media.fallbackImage;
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
  category.textContent = productText(product, "category") || "—";
  const name = document.createElement("h3");
  name.className = "product-name";
  name.textContent = nameText;
  const description = document.createElement("p");
  description.className = "product-description";
  description.textContent = productText(product, "description");

  const bottom = document.createElement("div");
  bottom.className = "product-bottom";
  const price = document.createElement("span");
  price.className = "product-price";
  price.textContent = formatPrice(product.price);
  const order = document.createElement("button");
  order.className = "order-button";
  order.type = "button";
  order.innerHTML = `${t("order")} <span aria-hidden="true">↗</span>`;
  order.addEventListener("click", () => orderOnWhatsApp(product));
  bottom.append(price, order);
  info.append(category, name, description, bottom);
  article.append(imageButton, info);
  return article;
}

function openImage(product) {
  dialogImage.src = product.image || product.thumbnail;
  dialogImage.alt = productText(product, "name");
  dialogName.textContent = productText(product, "name");
  dialogName.dataset.productName = product.name;
  if (typeof imageDialog.showModal === "function" && !imageDialog.open) imageDialog.showModal();
}

function orderOnWhatsApp(product) {
  const number = String(storeConfig.store.whatsappNumber || "").replace(/\D/g, "");
  if (!number || number.includes("xxxxxxxxxx")) {
    alert(t("whatsappNotConfigured"));
    return;
  }
  const message = storeConfig.commerce.whatsappMessage[currentLanguage].replace("{product}", productText(product, "name"));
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
  const query = searchQuery.trim().toLocaleLowerCase(currentLanguage);
  return products.filter((product) => {
    const title = String(productText(product, "name")).toLocaleLowerCase(currentLanguage);
    const description = String(productText(product, "description")).toLocaleLowerCase(currentLanguage);
    const matchesText = !query || title.includes(query) || description.includes(query);
    const matchesCategory = !selectedCategory || product.category === selectedCategory;
    return matchesText && matchesCategory;
  });
}

function populateCategoryFilter() {
  const previousCategory = selectedCategory;
  const categories = [...new Set(products.map((product) => product.category).filter(Boolean))]
    .sort((a, b) => String(a).localeCompare(String(b), currentLanguage));

  categoryFilter.replaceChildren();
  const allOption = document.createElement("option");
  allOption.value = "";
  allOption.textContent = t("allCategories");
  categoryFilter.append(allOption);

  categories.forEach((categoryValue) => {
    const option = document.createElement("option");
    option.value = categoryValue;
    const translatedProduct = products.find((product) => product.category === categoryValue);
    option.textContent = translatedProduct?.i18n?.[currentLanguage]?.category || categoryValue;
    categoryFilter.append(option);
  });

  selectedCategory = categories.includes(previousCategory) ? previousCategory : "";
  categoryFilter.value = selectedCategory;
}

function renderProducts() {
  const filteredProducts = getFilteredProducts();
  const perPage = Math.max(1, Number(storeConfig.catalog.productsPerPage) || 6);
  const totalPages = Math.ceil(filteredProducts.length / perPage);
  currentPage = Math.min(currentPage, Math.max(totalPages, 1));
  const start = (currentPage - 1) * perPage;
  const visibleProducts = filteredProducts.slice(start, start + perPage);

  productGrid.replaceChildren();
  if (!visibleProducts.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = t("noResults");
    productGrid.append(empty);
  } else {
    visibleProducts.forEach((product) => productGrid.append(createProductCard(product)));
  }

  productCount.textContent = filteredProducts.length === products.length
    ? t("productsAvailable", { count: products.length })
    : t("productsFound", { found: filteredProducts.length, total: products.length });
  renderPagination(totalPages);
}

function updateSearchResults() {
  searchQuery = productSearch.value;
  clearSearch.hidden = searchQuery.length === 0;
  currentPage = 1;
  renderProducts();
}

async function loadJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Unable to load ${url}: ${response.status}`);
  return response.json();
}

async function init() {
  document.getElementById("year").textContent = new Date().getFullYear();
  try {
    [storeConfig, translations] = await Promise.all([
      loadJson(DATA_URLS.config),
      loadJson(DATA_URLS.translations)
    ]);
    currentLanguage = storeConfig.localization.defaultLanguage;
    const requestedLanguage = new URLSearchParams(window.location.search).get("lang");
    if (storeConfig.localization.supportedLanguages.includes(requestedLanguage)) {
      currentLanguage = requestedLanguage;
    }
    languageSelect.value = currentLanguage;
    const data = await loadJson(DATA_URLS.products);
    products = Array.isArray(data.products) ? data.products : [];
    applyTranslations();
  } catch (error) {
    productGrid.textContent = "Unable to load store data. Please check the JSON files and run this site through a web server.";
    productCount.textContent = "Error";
    console.error(error);
  }
}

productSearch.addEventListener("input", updateSearchResults);
clearSearch.addEventListener("click", () => {
  productSearch.value = "";
  updateSearchResults();
  productSearch.focus();
});
categoryFilter.addEventListener("change", () => {
  selectedCategory = categoryFilter.value;
  currentPage = 1;
  renderProducts();
});
languageSelect.addEventListener("change", () => {
  currentLanguage = languageSelect.value;
  currentPage = 1;
  applyTranslations();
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
  document.querySelectorAll(".main-nav a").forEach((item) => {
    item.classList.remove("active");
    item.removeAttribute("aria-current");
  });
  link.classList.add("active");
  link.setAttribute("aria-current", "location");
  document.querySelector(".main-nav").classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

init();
