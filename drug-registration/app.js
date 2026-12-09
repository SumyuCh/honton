const csvPath = "./data/drug-registration-products-2026-11-10.csv";
const rowsPerPage = 20;
const expectedHeaders = [
  "Manufacturer",
  "Product",
  "HK-No.",
  "Shelf life",
  "Temp",
  "Label",
  "Box",
  "PI",
  "Approved Date",
  "Execution Date",
  "Mark",
];
const columns = [
  ["Product", "產品名稱", "product-name"],
  ["Manufacturer", "製造商", "manufacturer"],
  ["HK-No.", "香港註冊編號", "registration"],
  ["Shelf life", "有效期", "shelf-life"],
  ["Temp", "儲存溫度", "temperature"],
  ["Label", "標籤", "short-value"],
  ["Box", "外盒", "short-value"],
  ["PI", "說明書", "short-value"],
  ["Approved Date", "批准日期", "date-value"],
  ["Execution Date", "執行日期", "date-value"],
  ["Mark", "備註", "mark"],
];

const elements = {
  productCount: document.querySelector("#product-count"),
  manufacturerCount: document.querySelector("#manufacturer-count"),
  registrationCount: document.querySelector("#registration-count"),
  resultSummary: document.querySelector("#result-summary"),
  search: document.querySelector("#search-input"),
  manufacturer: document.querySelector("#manufacturer-filter"),
  temperature: document.querySelector("#temperature-filter"),
  clear: document.querySelector("#clear-filters"),
  rows: document.querySelector("#product-rows"),
  pageSummary: document.querySelector("#page-summary"),
  pageIndicator: document.querySelector("#page-indicator"),
  previous: document.querySelector("#previous-page"),
  next: document.querySelector("#next-page"),
  loadError: document.querySelector("#load-error"),
  loadErrorDetail: document.querySelector("#load-error-detail"),
};

let products = [];
let currentPage = 1;

function parseCsv(text) {
  const source = text.replace(/^\uFEFF/, "");
  const records = [];
  let record = [];
  let value = "";
  let insideQuotes = false;

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];

    if (insideQuotes) {
      if (character === '"' && source[index + 1] === '"') {
        value += '"';
        index += 1;
      } else if (character === '"') {
        insideQuotes = false;
      } else {
        value += character;
      }
      continue;
    }

    if (character === '"' && value.length === 0) {
      insideQuotes = true;
    } else if (character === ",") {
      record.push(value);
      value = "";
    } else if (character === "\r" || character === "\n") {
      record.push(value);
      records.push(record);
      record = [];
      value = "";
      if (character === "\r" && source[index + 1] === "\n") index += 1;
    } else {
      value += character;
    }
  }

  if (value.length > 0 || record.length > 0) {
    record.push(value);
    records.push(record);
  }

  const [headers, ...data] = records;
  if (!headers || headers.length !== expectedHeaders.length
    || expectedHeaders.some((header, index) => headers[index] !== header)) {
    throw new Error("CSV 欄位與預期格式不符。");
  }

  return data
    .filter((cells) => cells.some((cell) => cell.trim() !== ""))
    .map((cells, rowIndex) => {
      if (cells.length !== headers.length) {
        throw new Error(`第 ${rowIndex + 2} 列的欄位數目不正確。`);
      }
      return Object.fromEntries(headers.map((header, index) => [header, cells[index]]));
    });
}

function appendFilterOptions(select, values, placeholder) {
  const fragment = document.createDocumentFragment();
  for (const value of values) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    fragment.append(option);
  }
  select.replaceChildren(new Option(placeholder, ""), fragment);
  select.disabled = false;
}

function populateFilters() {
  const manufacturers = [...new Set(products.map((product) => product.Manufacturer).filter(Boolean))]
    .sort((left, right) => left.localeCompare(right, "zh-Hant"));
  const temperatures = [...new Set(products.map((product) => product.Temp).filter(Boolean))]
    .sort((left, right) => left.localeCompare(right, "zh-Hant"));

  appendFilterOptions(elements.manufacturer, manufacturers, "所有製造商");
  appendFilterOptions(elements.temperature, temperatures, "所有儲存溫度");
}

function getFilteredProducts() {
  const query = elements.search.value.trim().toLocaleLowerCase("zh-Hant");
  const manufacturer = elements.manufacturer.value;
  const temperature = elements.temperature.value;

  return products.filter((product) => {
    const matchesSearch = !query || Object.values(product)
      .some((value) => value.toLocaleLowerCase("zh-Hant").includes(query));
    return matchesSearch
      && (!manufacturer || product.Manufacturer === manufacturer)
      && (!temperature || product.Temp === temperature);
  });
}

function createCell(value, label, className) {
  const cell = document.createElement("td");
  cell.dataset.label = label;
  cell.className = className;
  cell.textContent = value === "" ? "—" : value;
  if (value === "") cell.classList.add("empty-value");
  return cell;
}

function renderRows(filteredProducts) {
  const start = (currentPage - 1) * rowsPerPage;
  const pageProducts = filteredProducts.slice(start, start + rowsPerPage);
  const fragment = document.createDocumentFragment();

  if (pageProducts.length === 0) {
    const row = document.createElement("tr");
    row.className = "placeholder-row";
    const cell = document.createElement("td");
    cell.colSpan = columns.length;
    cell.textContent = "找不到符合條件的產品，請調整搜尋或篩選條件。";
    row.append(cell);
    fragment.append(row);
  } else {
    for (const product of pageProducts) {
      const row = document.createElement("tr");
      for (const [key, label, className] of columns) {
        row.append(createCell(product[key], label, className));
      }
      fragment.append(row);
    }
  }

  elements.rows.replaceChildren(fragment);
}

function render() {
  const filteredProducts = getFilteredProducts();
  const pageCount = Math.ceil(filteredProducts.length / rowsPerPage);
  currentPage = Math.min(currentPage, Math.max(pageCount, 1));
  renderRows(filteredProducts);

  elements.resultSummary.textContent = `顯示 ${filteredProducts.length} 筆產品`;
  elements.pageSummary.textContent = filteredProducts.length
    ? `第 ${(currentPage - 1) * rowsPerPage + 1}–${Math.min(currentPage * rowsPerPage, filteredProducts.length)} 筆，共 ${filteredProducts.length} 筆`
    : "沒有符合條件的產品";
  elements.pageIndicator.textContent = `第 ${currentPage} / ${Math.max(pageCount, 1)} 頁`;
  elements.previous.disabled = currentPage <= 1;
  elements.next.disabled = currentPage >= pageCount;
}

function renderOverview() {
  const manufacturers = new Set(products.map((product) => product.Manufacturer).filter(Boolean));
  const registrations = products.filter((product) => product["HK-No."].trim() !== "").length;

  elements.productCount.textContent = products.length.toLocaleString("zh-Hant");
  elements.manufacturerCount.textContent = manufacturers.size.toLocaleString("zh-Hant");
  elements.registrationCount.textContent = registrations.toLocaleString("zh-Hant");
}

function clearFilters() {
  elements.search.value = "";
  elements.manufacturer.value = "";
  elements.temperature.value = "";
  currentPage = 1;
  render();
}

function showLoadError(error) {
  elements.loadError.hidden = false;
  elements.loadErrorDetail.textContent = error instanceof Error ? error.message : String(error);
  elements.resultSummary.textContent = "資料載入失敗";
  const row = document.createElement("tr");
  row.className = "placeholder-row";
  const cell = document.createElement("td");
  cell.colSpan = columns.length;
  cell.textContent = "請確認資料檔案存在，並透過本機網站伺服器開啟此頁面。";
  row.append(cell);
  elements.rows.replaceChildren(row);
}

async function loadProducts() {
  const response = await fetch(csvPath);
  if (!response.ok) {
    throw new Error(`資料檔案回應 ${response.status}。`);
  }
  products = parseCsv(await response.text());
  if (products.length === 0) {
    throw new Error("CSV 中沒有可顯示的產品資料。");
  }
  renderOverview();
  populateFilters();
  elements.clear.disabled = false;
  render();
}

elements.search.addEventListener("input", () => {
  currentPage = 1;
  render();
});
elements.manufacturer.addEventListener("change", () => {
  currentPage = 1;
  render();
});
elements.temperature.addEventListener("change", () => {
  currentPage = 1;
  render();
});
elements.clear.addEventListener("click", clearFilters);
elements.previous.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage -= 1;
    render();
  }
});
elements.next.addEventListener("click", () => {
  const pageCount = Math.ceil(getFilteredProducts().length / rowsPerPage);
  if (currentPage < pageCount) {
    currentPage += 1;
    render();
  }
});

loadProducts().catch(showLoadError);
