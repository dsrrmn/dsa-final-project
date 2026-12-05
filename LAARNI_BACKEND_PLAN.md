# LAARNI Backend Master Plan & Subsystem Specification

**Subsystem:** Logistics, Allocation, and Assessment of Relief Needs and Inventory (LAARNI)  
**Project:** Barangay DRRM Geospatial Platform — DSA Final Project (BSIT 2A - Group 5)  
**Backend Developers:**  
- **James Cedrick F. Zamudio** (Core Inventory, Stock Lifecycle, Transactions & Relief Subsystem Integration)  
- **Elijah Gideon B. Yanto** (Relief Bundles/Kits, Trie Search Engine, Dashboard KPI & CSV Export)  
**Target Stack:** Java 25, Spring Boot 4.x, Spring Data JPA, PostgreSQL, Lombok  
**Base Package:** `com.barangay.drrm`  

---

## 1. Subsystem Scope & Functional Requirements

The LAARNI subsystem manages emergency stockpiles, monitors stock levels, enforces FEFO (First-Expired, First-Out) relief supply dispatch, handles emergency kit/bundle recipes, maintains an immutable transaction audit log, and interfaces with the **Relief Goods Distribution** subsystem and the **Admin Dashboard**.

### Proposal Subfeature Coverage
1. **Subfeature 1: Add Item** — Register new relief goods with SKU, Category, Quantity, Unit, Expiration Date, Supplier.
2. **Subfeature 2: Remove Item** — Soft-delete or archive obsolete, damaged, or expired items.
3. **Subfeature 3: Search Item** — Fast search across Item ID, Name, Category, or Supplier.
4. **Subfeature 4: Update Item** — Edit quantities, safety stock levels, supplier contacts, and status.
5. **Subfeature 5: Sort Item** — Arrange items by ID, Name, Category, Quantity, Expiration, or Status.
6. **Subfeature 6: Bundling Item** — Group relief supplies into packages/kits (e.g., Family Food Pack, Trauma Kit).
7. **Subfeature 7: Status of an Item** — Dynamic calculation (`AVAILABLE`, `LOW_STOCK`, `RESTOCK_NEEDED`, `OUT_OF_STOCK`, `EXPIRED`).
8. **Subfeature 8: Categories** — Classify goods (`FOOD_AND_WATER`, `MEDICAL`, `RESCUE_GEAR`, `CLOTHING`, `SHELTER_MATERIALS`, `EQUIPMENT`).
9. **Subfeature 9: Transaction Log / Stock History** — Comprehensive audit trail of every stock addition, update, removal, adjustment, and distribution.
10. **Subfeature 10: Dashboard of Inventory (Summary)** — Aggregated statistics (total items, available stock, low-stock count, out-of-stock count, expiring soon).
11. **Subfeature 11: Create .csv File** — Formatted CSV generation for offline barangay backups and disaster reports.

---

## 2. Two-Developer Task Split & Git Workflow

### Git Branching Model
* **Target Base Branch:** `dev`
* **James's Feature Branch:** `be/inventory-core-and-transactions`
* **Elijah's Feature Branch:** `be/bundles-search-and-reporting`

```mermaid
gitGraph
    commit id: "dev (init)"
    branch be/inventory-core-and-transactions
    branch be/bundles-search-and-reporting
    checkout be/inventory-core-and-transactions
    commit id: "Item Entities + Status Engine"
    commit id: "Transactions + FEFO MinHeap"
    checkout be/bundles-search-and-reporting
    commit id: "Bundle Entities + Bottleneck Algo"
    commit id: "Trie Search + CSV Generator"
    checkout dev
    merge be/inventory-core-and-transactions id: "PR #1 (James)"
    merge be/bundles-search-and-reporting id: "PR #2 (Elijah)"
```

### Responsibility Matrix

| Feature Domain | Subfeatures Covered | Assigned Developer | Primary DSA Component |
| :--- | :--- | :--- | :--- |
| **Core Stockpile & Status Engine** | 1 (Add), 2 (Remove), 4 (Update), 7 (Status), 8 (Categories) | **James Cedrick Zamudio** | **Multi-Attribute MergeSort Engine** |
| **Audit Ledger & Subsystem Integration** | 9 (Transaction Logs), Integration (Relief Distribution) | **James Cedrick Zamudio** | **Min-Heap (FEFO Expiration) & Circular Buffer** |
| **Bundles & Relief Kits** | 6 (Bundling / Emergency Kits) | **Elijah Gideon Yanto** | **Greedy Kit Bottleneck Algorithm** |
| **Search Engine & Sorting** | 3 (Search), 5 (Sort) | **Elijah Gideon Yanto** | **Trie (Prefix Tree) Autocomplete Index** |
| **Dashboard KPIs & CSV Export** | 10 (Dashboard Summary), 11 (CSV File), Integration (Admin) | **Elijah Gideon Yanto** | **Max-Heap (Restock Urgency Queue)** |

---

## 3. Database Schema (PostgreSQL)

```mermaid
erDiagram
    INVENTORY_ITEM ||--o{ BUNDLE_ITEM : "used in recipe"
    INVENTORY_ITEM ||--o{ STOCK_TRANSACTION : "logged in"
    BUNDLE ||--o{ BUNDLE_ITEM : "contains"
    BUNDLE ||--o{ STOCK_TRANSACTION : "assembled via"

    INVENTORY_ITEM {
        UUID id PK
        varchar sku UK
        varchar name
        varchar category
        int quantity
        varchar unit
        int low_stock_threshold
        date expiration_date
        varchar supplier
        varchar status
        timestamp created_at
        timestamp updated_at
    }

    STOCK_TRANSACTION {
        UUID id PK
        UUID item_id FK
        UUID bundle_id FK
        varchar transaction_type
        int quantity_change
        int previous_quantity
        int new_quantity
        varchar source_subsystem
        text remarks
        timestamp created_at
    }

    BUNDLE {
        UUID id PK
        varchar bundle_code UK
        varchar name
        varchar description
        timestamp created_at
    }

    BUNDLE_ITEM {
        UUID id PK
        UUID bundle_id FK
        UUID item_id FK
        int quantity_required
    }
```

---

## 4. DSA (Data Structures & Algorithms) Architecture

| Algorithm / Data Structure | Developer | Technical Purpose in DRRM Operations | Complexity |
| :--- | :--- | :--- | :--- |
| **Min-Heap (`ExpirationPriorityQueue`)** | **James** | Implements FEFO (First-Expired, First-Out) dispatching so perishable relief supplies are used before expiring. | Insert: $O(\log n)$, Pop: $O(\log n)$, Peek: $O(1)$ |
| **Circular Ring Buffer (`AuditCircularQueue`)** | **James** | Retains the latest 50 inventory transactions in memory for high-frequency dashboard telemetry feeds. | Enqueue / Dequeue: $O(1)$ |
| **MergeSort Engine (`InventoryMultiSorter`)** | **James** | Multi-attribute sorting engine ordering items by (Status Urgency $\rightarrow$ Expiration Date $\rightarrow$ Quantity $\rightarrow$ Name). | $O(n \log n)$ stable |
| **Greedy Bottleneck Algorithm (`BundleBottleneckCalculator`)** | **Elijah** | Evaluates $\min \lfloor \text{Stock}_i / \text{Required}_i \rfloor$ to find maximum assemblable relief packs and identify limiting shortages. | $O(m)$ where $m$ is recipe size |
| **Prefix Tree / Trie (`ItemSearchTrie`)** | **Elijah** | High-speed real-time prefix search and autocomplete for Item names and SKU codes. | $O(L)$ where $L$ is query string length |
| **Max-Heap (`RestockUrgencyHeap`)** | **Elijah** | Prioritizes items with the greatest deficit: $(\text{Threshold} - \text{Quantity})$ to feed restocking alert queues. | Insert: $O(\log n)$, Extract-Max: $O(\log n)$ |

---

## 5. Consolidated REST API Endpoint Directory

| Method | Path | Owner | Purpose & UI Trigger |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/inventory/items` | **James** | Register new relief goods ("Add Item" modal) |
| `GET` | `/api/v1/inventory/items` | **James** | Query all items with filtering and multi-sort |
| `GET` | `/api/v1/inventory/items/{id}` | **James** | Single item detailed profile |
| `PUT` | `/api/v1/inventory/items/{id}` | **James** | Update item metadata and thresholds |
| `DELETE`| `/api/v1/inventory/items/{id}` | **James** | Soft delete / archive obsolete goods |
| `PATCH` | `/api/v1/inventory/items/{id}/adjust` | **James** | Manual stock increment/decrement + audit log |
| `GET` | `/api/v1/inventory/transactions` | **James** | Paginated transaction audit log |
| `GET` | `/api/v1/inventory/transactions/recent`| **James** | Real-time circular buffer stream (last 50 events) |
| `POST` | `/api/v1/inventory/dispatch` | **James** | External API for Relief Goods Distribution subsystem |
| `GET` | `/api/v1/inventory/search` | **Elijah** | Trie prefix autocomplete & search |
| `POST` | `/api/v1/inventory/bundles` | **Elijah** | Create emergency kit / bundle recipe |
| `GET` | `/api/v1/inventory/bundles` | **Elijah** | List all bundles + calculated available kit count |
| `POST` | `/api/v1/inventory/bundles/{id}/assemble`| **Elijah**| Assemble kits (deducts component supplies) |
| `GET` | `/api/v1/inventory/dashboard/summary` | **Elijah** | High-level KPI counters (total, low stock, out of stock) |
| `GET` | `/api/v1/inventory/dashboard/restock-queue`| **Elijah**| Max-Heap ranked restock alert queue |
| `GET` | `/api/v1/inventory/export/csv` | **Elijah** | Downloadable `barangay_inventory.csv` backup |

---

## 6. Implementation Timeline

1. **Step 1: Contract & Entity Setup (Day 1)**
   * Finalize `InventoryItem.java`, `ItemCategory.java`, `ItemStatus.java`, and `TransactionType.java`.
   * Create git branches `be/inventory-core-and-transactions` and `be/bundles-search-and-reporting`.
2. **Step 2: Core Domain Logic (Days 2–3)**
   * James builds Item CRUD, status computer, and transaction logging.
   * Elijah builds Bundle entity, kit recipes, and dashboard rollups.
3. **Step 3: DSA Implementation (Days 4–5)**
   * James implements Min-Heap FEFO dispatch and Circular Buffer.
   * Elijah implements Trie prefix search, Restock Heap, and Bottleneck calculator.
4. **Step 4: Integration & Validation (Day 6)**
   * Implement CSV export and Relief Goods Distribution `/dispatch` endpoint.
   * Connect with Frontend team (`Charlie Recato` and `Louie Mikel Yanzon`).
