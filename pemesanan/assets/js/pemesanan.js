// Modul pencatatan pemesanan. Katalog dibaca dari JSON utama; pesanan disimpan lokal di browser.
const ASSET_VERSION = "20261206200000";
const PRODUCTS_URL = `../data/products.json?v=${ASSET_VERSION}`;
const CONFIG_URL = `../data/store-config.json?v=${ASSET_VERSION}`;
const STORAGE_KEY = "ruangjual.orders.v1";
const $ = (id) => document.getElementById(id);
const form = $("orderForm");
const productSelect = $("productSelect");
const selectedProducts = $("selectedProducts");
const ordersList = $("ordersList");
const money = (value) => new Intl.NumberFormat("id-ID", {style:"currency",currency:"IDR",maximumFractionDigits:0}).format(Number(value)||0);
let products = [];
let orders = [];
let currency = "IDR";
let draftItems = [];
let toastTimer;
let activeDetailId = null;

function readOrders() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Data pesanan lokal tidak dapat dibaca:", error);
    return [];
  }
}
function persistOrders() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    return true;
  } catch (error) {
    console.error(error);
    notify("Penyimpanan browser penuh atau tidak tersedia. Data belum tersimpan.");
    return false;
  }
}
function notify(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}
function formatMoney(value) {
  return new Intl.NumberFormat("id-ID", {style:"currency",currency,maximumFractionDigits:0}).format(Number(value)||0);
}
function escapeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function loadProductOptions() {
  productSelect.replaceChildren();
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = products.length ? "Pilih produk dari katalog…" : "Produk tidak tersedia";
  productSelect.append(placeholder);
  products.forEach((product) => {
    const option = document.createElement("option");
    option.value = String(product.id);
    option.textContent = `${product.name} — ${formatMoney(product.price)}`;
    productSelect.append(option);
  });
}
function draftTotal() {
  return draftItems.reduce((sum,item) => sum + item.price * item.quantity, 0);
}
function renderDraft() {
  selectedProducts.replaceChildren();
  if (!draftItems.length) {
    const empty = document.createElement("p");
    empty.className = "muted empty-items";
    empty.textContent = "Belum ada produk dipilih.";
    selectedProducts.append(empty);
  }
  draftItems.forEach((item,index) => {
    const row = document.createElement("div");
    row.className = "picked-item";
    const name = document.createElement("div");
    name.className = "picked-name";
    name.textContent = item.name;
    const sub = document.createElement("span");
    sub.className = "picked-sub";
    sub.textContent = `${formatMoney(item.price)} / item · ${formatMoney(item.price*item.quantity)}`;
    name.append(sub);
    const qty = document.createElement("div");
    qty.className = "picked-qty";
    const minus = document.createElement("button");
    minus.type = "button"; minus.textContent = "−"; minus.setAttribute("aria-label","Kurangi jumlah");
    minus.addEventListener("click",()=>{item.quantity-=1;if(item.quantity<=0)draftItems.splice(index,1);renderDraft();});
    const count = document.createElement("span"); count.textContent = item.quantity;
    const plus = document.createElement("button");
    plus.type = "button"; plus.textContent = "+"; plus.setAttribute("aria-label","Tambah jumlah");
    plus.addEventListener("click",()=>{item.quantity+=1;renderDraft();});
    qty.append(minus,count,plus);
    const remove = document.createElement("button");
    remove.type = "button"; remove.className = "remove-item"; remove.textContent = "×"; remove.setAttribute("aria-label","Hapus produk");
    remove.addEventListener("click",()=>{draftItems.splice(index,1);renderDraft();});
    row.append(name,qty,remove);
    selectedProducts.append(row);
  });
  $("orderTotal").textContent = formatMoney(draftTotal());
}
function addProduct() {
  const id = productSelect.value;
  const product = products.find((item)=>String(item.id)===id);
  const quantity = Math.floor(Number($("productQty").value));
  if (!product) return notify("Pilih produk terlebih dahulu.");
  if (!Number.isFinite(quantity)||quantity<1) return notify("Jumlah produk minimal 1.");
  const existing = draftItems.find((item)=>String(item.id)===id);
  if (existing) existing.quantity += quantity;
  else draftItems.push({id:product.id,name:product.name,price:Number(product.price)||0,quantity});
  $("productQty").value = "1";
  productSelect.value = "";
  renderDraft();
}
function getFormData() {
  return {
    name:$("buyerName").value.trim(),
    phone:$("buyerPhone").value.trim(),
    address:$("buyerAddress").value.trim(),
    socials:{
      facebook:$("socialFacebook").value.trim(),
      instagram:$("socialInstagram").value.trim(),
      x:$("socialX").value.trim(),
      other:$("socialOther").value.trim()
    },
    notes:$("orderNotes").value.trim(),
    status:$("orderStatus").value
  };
}
function resetForm() {
  form.reset();
  $("editingId").value = "";
  $("formTitle").textContent = "Buat pesanan";
  $("saveOrder").textContent = "Simpan pesanan";
  $("orderStatus").value = "baru";
  draftItems = [];
  renderDraft();
}
function saveOrder(event) {
  event.preventDefault();
  const data = getFormData();
  if (!data.name || !data.phone) return notify("Nama dan nomor HP wajib diisi.");
  if (!draftItems.length) return notify("Tambahkan minimal satu produk.");
  const editingId = $("editingId").value;
  const now = new Date().toISOString();
  if (editingId) {
    const index = orders.findIndex((order)=>order.id===editingId);
    if (index<0) return notify("Pesanan yang akan diubah tidak ditemukan.");
    orders[index] = {...orders[index],...data,items:draftItems.map(item=>({...item})),total:draftTotal(),updatedAt:now};
  } else {
    orders.unshift({id:crypto.randomUUID?crypto.randomUUID():`order-${Date.now()}-${Math.random().toString(16).slice(2)}`,...data,items:draftItems.map(item=>({...item})),total:draftTotal(),createdAt:now,updatedAt:now});
  }
  if (!persistOrders()) return;
  resetForm();
  renderOrders();
  renderStats();
  notify(editingId ? "Pesanan berhasil diperbarui." : "Pesanan berhasil disimpan.");
}
function statusLabel(status) {
  return ({baru:"Baru",diproses:"Diproses",selesai:"Selesai",dibatalkan:"Dibatalkan"})[status]||"Baru";
}
function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Tanggal tidak diketahui" : new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeStyle:"short"}).format(date);
}
function renderOrders() {
  const query = $("orderSearch").value.trim().toLocaleLowerCase("id-ID");
  const status = $("statusFilter").value;
  $("clearOrderSearch").hidden = !query;
  const filtered = orders.filter(order => (!status||order.status===status) && (!query||[order.name,order.phone,order.address].join(" ").toLocaleLowerCase("id-ID").includes(query)));
  ordersList.replaceChildren();
  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.className = "list-empty";
    empty.textContent = orders.length ? "Tidak ada pesanan yang cocok dengan pencarian." : "Belum ada catatan pesanan. Pesanan yang disimpan akan muncul di sini.";
    ordersList.append(empty);
    return;
  }
  filtered.forEach(order => {
    const card = document.createElement("article"); card.className="order-card";
    const top = document.createElement("div"); top.className="order-top";
    const identity = document.createElement("div");
    const name = document.createElement("h3"); name.className="order-name"; name.textContent=order.name;
    const meta = document.createElement("div"); meta.className="order-meta"; meta.textContent=`${order.phone} · ${formatDate(order.createdAt)}`;
    identity.append(name,meta);
    const badge = document.createElement("span"); badge.className=`status status-${order.status||"baru"}`; badge.textContent=statusLabel(order.status);
    top.append(identity,badge);
    const summary = document.createElement("div"); summary.className="order-summary";
    const count = document.createElement("span"); count.textContent=`${(order.items||[]).reduce((n,item)=>n+item.quantity,0)} item · ${(order.items||[]).length} jenis produk`;
    const total = document.createElement("strong"); total.textContent=formatMoney(order.total);
    summary.append(count,total);
    const actions = document.createElement("div"); actions.className="order-actions";
    const detail = document.createElement("button"); detail.type="button"; detail.textContent="Detail";
    detail.addEventListener("click",()=>showDetails(order));
    const edit = document.createElement("button"); edit.type="button"; edit.textContent="Ubah";
    edit.addEventListener("click",()=>editOrder(order.id));
    const remove = document.createElement("button"); remove.type="button"; remove.className="delete-order"; remove.textContent="Hapus";
    remove.addEventListener("click",()=>deleteOrder(order.id));
    actions.append(detail,edit,remove);
    card.append(top,summary,actions);
    ordersList.append(card);
  });
}
function showDetails(order) {
  activeDetailId = order.id;
  $("detailTitle").textContent = order.name || "Detail pesanan";
  $("detailMeta").textContent = (order.phone || "-") + " · " + formatDate(order.createdAt);
  $("detailStatus").value = order.status || "baru";
  const socials = Object.entries(order.socials || {}).filter(([, value]) => value).map(([key, value]) => '<div class="detail-field"><span>' + ({facebook:"Facebook",instagram:"Instagram",x:"X / Twitter",other:"Lainnya"}[key] || key) + '</span><strong>' + escapeText(value) + '</strong></div>').join("");
  const items = (order.items || []).map(item => '<div class="detail-item"><div><strong>' + escapeText(item.name) + '</strong><span>' + (Number(item.quantity)||0) + " × " + formatMoney(item.price) + '</span></div><strong>' + formatMoney((Number(item.price)||0)*(Number(item.quantity)||0)) + '</strong></div>').join("");
  $("detailContent").innerHTML = '<section class="detail-section"><h3>Informasi pemesan</h3><div class="detail-fields">' +
    '<div class="detail-field"><span>Nama pemesan</span><strong>' + escapeText(order.name) + '</strong></div>' +
    '<div class="detail-field"><span>Nomor HP / WhatsApp</span><strong>' + escapeText(order.phone) + '</strong></div>' +
    '<div class="detail-field detail-field-wide"><span>Alamat</span><strong>' + escapeText(order.address || "-") + '</strong></div>' + socials +
    '</div></section><section class="detail-section"><h3>Produk dipesan</h3><div class="detail-items">' + (items || '<p class="muted">Tidak ada rincian produk.</p>') + '</div>' +
    '<div class="detail-total"><span>Total pesanan</span><strong>' + formatMoney(order.total) + '</strong></div></section>' +
    '<section class="detail-section"><h3>Catatan tambahan</h3><p class="detail-notes">' + escapeText(order.notes || "Tidak ada catatan.") + '</p></section>';
  $("detailOverlay").hidden = false;
  document.body.classList.add("detail-open");
  $("closeDetail").focus();
}
function closeDetails() {
  $("detailOverlay").hidden = true;
  document.body.classList.remove("detail-open");
  activeDetailId = null;
}
function saveDetailStatus() {
  const order = orders.find(item => item.id === activeDetailId);
  if (!order) return closeDetails();
  const previousStatus = order.status || "baru";
  const nextStatus = $("detailStatus").value;
  if (previousStatus === nextStatus) return notify("Status pesanan tidak berubah.");
  order.status = nextStatus;
  order.updatedAt = new Date().toISOString();
  if (!persistOrders()) { order.status = previousStatus; return; }
  renderOrders(); renderStats();
  notify("Status pesanan berhasil diperbarui.");
}
function editOrder(id) {
  const order=orders.find(item=>item.id===id); if(!order)return;
  $("editingId").value=order.id;
  $("formTitle").textContent="Ubah pesanan";
  $("saveOrder").textContent="Simpan perubahan";
  $("buyerName").value=order.name||"";
  $("buyerPhone").value=order.phone||"";
  $("buyerAddress").value=order.address||"";
  $("socialFacebook").value=order.socials?.facebook||"";
  $("socialInstagram").value=order.socials?.instagram||"";
  $("socialX").value=order.socials?.x||"";
  $("socialOther").value=order.socials?.other||"";
  $("orderNotes").value=order.notes||"";
  $("orderStatus").value=order.status||"baru";
  draftItems=(order.items||[]).map(item=>({...item}));
  renderDraft();
  $("buyerName").focus();
  window.scrollTo({top:0,behavior:"smooth"});
}
function deleteOrder(id) {
  const order=orders.find(item=>item.id===id); if(!order)return;
  if(!window.confirm(`Hapus catatan pesanan "${order.name}"? Tindakan ini tidak dapat dibatalkan.`))return;
  orders=orders.filter(item=>item.id!==id);
  if(!persistOrders())return;
  if($("editingId").value===id)resetForm();
  renderOrders();renderStats();notify("Catatan pesanan dihapus.");
}
function renderStats() {
  $("statTotal").textContent=orders.length;
  $("statNew").textContent=orders.filter(order=>order.status==="baru").length;
  $("statValue").textContent=formatMoney(orders.reduce((sum,order)=>sum+(Number(order.total)||0),0));
}
async function init() {
  orders=readOrders();
  try {
    const [productResponse,configResponse]=await Promise.all([fetch(PRODUCTS_URL),fetch(CONFIG_URL)]);
    if(!productResponse.ok)throw new Error("Katalog produk tidak dapat dimuat.");
    const data=await productResponse.json();
    products=Array.isArray(data.products)?data.products:[];
    if(configResponse.ok){const config=await configResponse.json();currency=config.commerce?.currency||"IDR";}
    loadProductOptions();
  } catch(error) {
    console.error(error);
    productSelect.replaceChildren(new Option("Gagal memuat katalog produk",""));
    notify("Katalog produk gagal dimuat. Periksa koneksi atau file JSON.");
  }
  renderDraft();renderOrders();renderStats();
}
$("addProduct").addEventListener("click",addProduct);
form.addEventListener("submit",saveOrder);
$("resetForm").addEventListener("click",resetForm);
$("orderSearch").addEventListener("input",renderOrders);
$("statusFilter").addEventListener("change",renderOrders);
$("clearOrderSearch").addEventListener("click",()=>{$("orderSearch").value="";renderOrders();$("orderSearch").focus();});
$("closeDetail").addEventListener("click", closeDetails);
$("detailOverlay").addEventListener("click", event => { if (event.target.matches("[data-close-detail]")) closeDetails(); });
$("saveDetailStatus").addEventListener("click", saveDetailStatus);
document.addEventListener("keydown", event => { if (event.key === "Escape" && !$("detailOverlay").hidden) closeDetails(); });
init();
