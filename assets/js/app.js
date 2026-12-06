// Application logic only. Store settings, profile and interface copy are loaded from JSON.
const ASSET_VERSION = "20261206201500";
const DATA_URLS = {
  config: `data/store-config.json?v=${ASSET_VERSION}`,
  translations: `data/translations.json?v=${ASSET_VERSION}`,
  products: `data/products.json?v=${ASSET_VERSION}`,
  storeProfile: `data/store-profile.json?v=${ASSET_VERSION}`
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
const storeProfileElement = document.getElementById("storeProfile");

let storeConfig;
let translations;
let storeProfile;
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

const localized = (value) => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value[currentLanguage] ?? value[storeConfig.localization.defaultLanguage] ?? "";
  }
  return value ?? "";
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
  renderStoreProfile();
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

function appendProfileDetail(container, icon, label, value, href = "") {
  if (!value) return;
  const item = document.createElement("div");
  item.className = "profile-detail";
  const symbol = document.createElement("span");
  symbol.className = "profile-detail-icon";
  symbol.setAttribute("aria-hidden", "true");
  symbol.textContent = icon;
  const content = document.createElement("div");
  const heading = document.createElement("span");
  heading.className = "profile-detail-label";
  heading.textContent = label;
  const text = href ? document.createElement("a") : document.createElement("p");
  text.textContent = value;
  if (href) {
    text.href = href;
    if (href.startsWith("https://")) {
      text.target = "_blank";
      text.rel = "noopener noreferrer";
    }
  }
  content.append(heading, text);
  item.append(symbol, content);
  container.append(item);
}

function renderStoreProfile() {
  if (!storeProfileElement || !storeProfile) return;
  storeProfileElement.replaceChildren();

  const intro = document.createElement("div");
  intro.className = "store-intro";
  const name = document.createElement("h3");
  name.textContent = localized(storeProfile.name) || storeConfig.store.name;
  const tagline = document.createElement("p");
  tagline.className = "store-tagline";
  tagline.textContent = localized(storeProfile.tagline);
  const description = document.createElement("p");
  description.className = "store-description";
  description.textContent = localized(storeProfile.description);
  intro.append(name, tagline, description);

  const details = document.createElement("div");
  details.className = "store-details";
  const contactTitle = document.createElement("h3");
  contactTitle.className = "profile-section-title";
  contactTitle.textContent = t("storeContact");
  details.append(contactTitle);

  appendProfileDetail(details, "⌖", t("storeAddress"), localized(storeProfile.address));
  const phone = String(storeConfig.store.whatsappNumber || "").trim();
  if (phone) {
    const phoneHref = `tel:${phone.replace(/[^\d+]/g, "")}`;
    appendProfileDetail(details, "☎", t("storePhone"), phone, phoneHref);
  }
  const email = String(storeProfile.email || "").trim();
  if (email) appendProfileDetail(details, "✉", t("storeEmail"), email, `mailto:${email}`);

  const hours = Array.isArray(storeProfile.openingHours) ? storeProfile.openingHours : [];
  if (hours.length) {
    const hoursItem = document.createElement("div");
    hoursItem.className = "profile-detail";
    const symbol = document.createElement("span");
    symbol.className = "profile-detail-icon";
    symbol.textContent = "◷";
    const content = document.createElement("div");
    const heading = document.createElement("span");
    heading.className = "profile-detail-label";
    heading.textContent = t("storeHours");
    const list = document.createElement("ul");
    list.className = "opening-hours";
    hours.forEach((entry) => {
      const row = document.createElement("li");
      const day = document.createElement("span");
      day.textContent = localized(entry.days);
      const time = document.createElement("span");
      time.textContent = localized(entry.hours);
      row.append(day, time);
      list.append(row);
    });
    content.append(heading, list);
    hoursItem.append(symbol, content);
    details.append(hoursItem);
  }

  const socials = Array.isArray(storeProfile.socialLinks) ? storeProfile.socialLinks : [];
  socials.forEach((social) => {
    const url = String(social.url || "").trim();
    if (url) appendProfileDetail(details, "↗", localized(social.label), url, url);
  });

  storeProfileElement.append(intro, details);

  const map = storeProfile.map || {};
  const mapQuery = String(map.query || "").trim();
  if (map.enabled && mapQuery) {
    const mapSection = document.createElement("section");
    mapSection.className = "store-map-section";
    const mapHeading = document.createElement("div");
    mapHeading.className = "map-heading";
    const mapTitle = document.createElement("h3");
    mapTitle.textContent = t("storeMap");
    const mapControls = document.createElement("label");
    mapControls.className = "map-layer-control";
    const controlLabel = document.createElement("span");
    controlLabel.textContent = t("mapLayer");
    const select = document.createElement("select");
    select.setAttribute("aria-label", t("mapLayer"));
    [["roadmap", t("mapRoad")], ["satellite", t("mapSatellite")]].forEach(([value, label]) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      select.append(option);
    });
    select.value = map.defaultLayer === "satellite" ? "satellite" : "roadmap";

    const frame = document.createElement("iframe");
    frame.className = "store-map-frame";
    frame.loading = "lazy";
    frame.referrerPolicy = "no-referrer-when-downgrade";
    frame.allowFullscreen = true;
    frame.title = t("storeMapFrame");
    const updateMap = () => {
      const params = new URLSearchParams({
        q: mapQuery,
        t: select.value === "satellite" ? "k" : "m",
        z: String(Number(map.zoom) || 15),
        output: "embed"
      });
      frame.src = `https://maps.google.com/maps?${params.toString()}`;
    };
    select.addEventListener("change", updateMap);
    mapControls.append(controlLabel, select);
    mapHeading.append(mapTitle, mapControls);
    mapSection.append(mapHeading, frame);
    storeProfileElement.append(mapSection);
    updateMap();
  }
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
    [storeConfig, translations, storeProfile] = await Promise.all([
      loadJson(DATA_URLS.config),
      loadJson(DATA_URLS.translations),
      loadJson(DATA_URLS.storeProfile)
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
    productGrid.textContent = t("dataUnavailable");
    productCount.textContent = t("dataUnavailableCount");
    storeProfileElement.textContent = t("dataUnavailable");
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
