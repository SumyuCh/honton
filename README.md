# honton — 資料庫頁面合集

本 repo 收錄三組資料庫頁面，完整檔案集中喺 `all-databases` 分支；`main` 目前只含本說明檔。以下路徑均指 `all-databases` 分支內嘅目錄。

## 目錄

| 子目錄 | 內容 | 使用方式 |
| --- | --- | --- |
| `bus-routes/` | 香港、深圳、蘇州巴士路線資料庫，共 4 個單檔 HTML | 直接用瀏覽器開啟任何一個 `.html`；支援 CSV 匯入／匯出、關鍵字搜尋、行內編輯，毋須伺服器 |
| `drug-catalog/` | 藥品註冊產品目錄（單檔離線版） | 開啟 `index.html`；`readonly.html` 為唯讀版、`drug-catalog-save-html.html` 為存檔變體、`data/products.csv` 為原始來源 |
| `drug-registration/` | 藥品註冊產品資料庫網站（原生 HTML/CSS/JS） | 喺子目錄啟動靜態伺服器（例如 `python -m http.server 8000`）再開 `index.html`；頁面讀取 `data/drug-registration-products-2026-11-10.csv` |

`drug-catalog/README.md` 同 `drug-registration/README.md` 保留咗原本兩份詳細說明（註冊狀態判定規則、CSV 欄位、本機預覽等）。

## 分支

三個功能分支 `sumyuch-csv-import-export`、`sumyuch-drug-catalog-static-site`、`sumyuch-drug-registration-products` 已整合為單一 commit 並刪除，內容可由 `all-databases` 分支取得。

現存分支：

- `main`：本說明檔
- `all-databases`：單一 commit 收錄全部頁面與資料
- `sumyuch-dsq-database-webpage`：DSQ 藥品資料庫（對應 open PR #1）
