# Factory Defect Dashboard: Data Analyst Case Study

A consolidated quality dashboard that merges product master data with live defect records
from the production floor, giving Production Team Leaders & Managers a single, always-up-to-date
view of defect trends, line/product hotspots (by count and by rate), repair cost
distribution, and anomaly detection.

---

## 1. Tech Stack

| Layer    | Technology                                |
|----------|--------------------------------------------|
| Backend  | Python (FastAPI, pandas, requests)         |
| Frontend | React (Vite) + Recharts                    |
| Data     | `master_data.csv` (local) + Defect Records API (live HTTP fetch) |

The defect data is **always fetched live via HTTP** from the provided API endpoint. It is never
downloaded and read from disk, per the case study requirement.

---

## 2. Setup & Run Instructions

### Prerequisites
- Python 3.10+
- Node.js 18+

### Backend
```bash
cd backend

# Tạo virtual environment 
python -m venv venv
venv\Scripts\activate  

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Backend runs at `http://localhost:8000`. Interactive API docs at `http://localhost:8000/docs`.

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Dashboard runs at `http://localhost:5173`.

> Start the backend first. The frontend calls `http://localhost:8000/api/*` on load.

---

## 3. Analytical Questions

### Q1. Trend Analysis (Jan to Jun 2024)

| Month | Defects | Repair Cost |
|-------|---------|-------------|
| Jan   | 150     | $65,958     |
| Feb   | 121     | $54,945     |
| Mar   | 149     | $67,660     |
| Apr   | 198     | $95,852     |
| May   | 213     | $104,449    |
| Jun   | 256     | $125,656    |

**Pattern observed:** After a dip in February, defects rise steadily every month from March
onward, accelerating sharply from April. June ends about 71% higher than January, and Apr to Jun
all sit above the 6-month average of 181 defects/month, while Jan to Mar sit below it. Repair
cost follows the same shape, roughly doubling from Jan ($66k) to Jun ($126k).

**Is this positive or negative?** **Negative** It is a sustained, accelerating 3-month upward
trend, not just a single bad month, across both volume and cost. This is exactly the kind of
early-warning pattern a manual, 2 to 3 day-delayed report would surface too late to act on.

---

### Q2. Defect Location & Severity

| Location  | Critical | Minor | Moderate | Total |
|-----------|----------|-------|----------|-------|
| Component | 150      | 88    | 113      | 351   |
| Internal  | 103      | 118   | 127      | 348   |
| Surface   | 102      | 161   | 128      | 391   |

**Where defects occur most:** Volume is fairly even across all three locations. Surface is
highest at 391, but not by a wide margin over Component (351) or Internal (348).

**Relationship between location and severity:** Yes, and it shows up in the *severity mix*
rather than the total volume:
- **Component skews Critical** 43% of Component defects are Critical, the highest share of
  any location, despite Component having the lowest raw defect count of the three.
- **Surface skews Minor** 41% of Surface defects are Minor, consistent with surface issues
  typically being cosmetic.
- **Internal** is the most evenly spread across all three severities.

**Implication:** Raw counts alone would point attention at Surface since it has the highest
volume. But **Component is where the costly, critical failures concentrate**, so it deserves
priority for root-cause investigation despite ranking last in volume.

---

### Q3. Pattern Recognition

**1. Ranking by raw count vs. by rate gives different answers, and the rate is what actually
matters for the business problem.**

The case study explicitly asks for visibility into which lines/products have **high defect
rates**, not just high defect counts. Raw count alone is misleading because a line or product
that simply produces more units will naturally rack up more defects in absolute terms without
necessarily being less reliable. Normalizing by `monthly_output` tells a different story:

| Line   | Defects (count) | Monthly Output | Defect Rate /1,000 units | Repair Cost | Cost / Defect |
|--------|------------------|-----------------|----------------------------|--------------|----------------|
| Line-1 | 232              | 25,781          | 9.00                       | $93,565      | $403           |
| Line-2 | 223              | 25,815          | 8.64                       | $94,700      | $425           |
| Line-3 | 286              | 20,518          | **13.94**                  | **$192,680** | **$674**       |
| Line-4 | **344**          | 26,946          | 12.77                      | $134,025     | $390           |

- By **raw count**, Line-4 looks worst with 344 defects.
- By **rate**, **Line-3 is actually worst** (13.94 defects per 1,000 units vs. Line-4's 12.77).
  Line-3 produces less but fails proportionally more often.
- Line-3 is also far and away the most expensive line per defect at $674, compared to
  $390 to $425 elsewhere. This isn't a process-efficiency issue on Line-3 specifically. Each
  line is dedicated to a fixed product category, and Line-3 happens to produce mostly
  **Category 2**, which has the highest average repair cost of any category ($678/defect vs.
  $395 to $490 for the others). The cost story is a product-mix effect, while the rate story
  is a genuine reliability gap.

The same pattern holds at the product level. The dashboard's "Top 10 Products" is ranked by
**defect rate per 1,000 units**, not raw count. This surfaces products like **AY, CL, AT, CU,
and CI** that don't appear in a simple "most defects" ranking because their output volume is
low, but they have a worse underlying failure rate than higher-volume products that only look
worse because they make more units. Product CC tops both rankings at 76.1 defects per 1,000
units, the clearest outlier in the dataset.

**2. A small cluster of products drives a disproportionate share of defects.**
Product CC (36 defects), CE (26), and CD (24) form a clear outlier cluster, both in absolute
count and in rate, making them the first candidates for a focused quality review.

**3. Data quality findings worth flagging to the Production/Data team:**
- **5 "ghost" product IDs (101 to 105)** appear in the defect API with no matching entry in
  `master_data.csv`, which only contains IDs 1 to 100. These records total $1,728.22 in repair
  cost and are excluded from `monthly_output`-based metrics since there's no output to
  normalize against, but they are kept visible in the dashboard's Data Quality panel rather
  than silently dropped.
- **3 records dated in 2026** instead of 2024, totaling $2,177.57 in repair cost. This is
  almost certainly a data-entry typo. They are excluded from the main trend/summary numbers,
  which are scoped to the 2024 reporting period, but again, they are not deleted: they're
  listed in the same panel.
- **Inconsistent text casing and whitespace** in raw fields, for example `"MODERATE"`,
  `"minor"`, and `"  Structural  "`. The pipeline normalizes these with `.strip().capitalize()`
  before aggregation, but it signals the source system isn't enforcing consistent enums.
- **Mixed date formats** The vast majority of records use `M/D/YYYY`, but a handful use ISO
  `YYYY-MM-DD`. Both parse correctly here, but a stricter parser downstream could break on this.

---

## 4. Dashboard Components

### KPI Summary Cards
High-level metrics showing total defects, critical defects, products affected, and total repair cost.

<p align="center">
  <img src="images/kpi-cards.png" width="100%">
</p>

---

### Defect Trend & Repair Cost
Tracks monthly defect counts and repair costs from Jan to Jun 2024, making sustained increases easy to spot.

<p align="center">
  <img src="images/defect-trend.png" width="100%">
</p>

---

### Severity Breakdown & Defect Location Analysis
Shows the distribution of defect severity and how severity varies across defect locations.

<p align="center">
  <img src="images/severity-location.png" width="100%">
</p>

---

### Production Line Analysis
Compares defect counts and repair costs across production lines. Purple highlights the line with the highest defect rate or cost.

<p align="center">
  <img src="images/line-analysis.png" width="100%">
</p>

---

### Product Category Analysis
Compares defect counts and repair costs by product category. Purple highlights the category with the highest impact.

<p align="center">
  <img src="images/category-analysis.png" width="100%">
</p>

---

### Monthly Anomaly Detection
Highlights months where defect volume exceeds the six-month average.

<p align="center">
  <img src="images/monthly-anomaly.png" width="100%">
</p>

---

### Product Anomaly Detection
Ranks products by defect rate per 1,000 units and flags products with sudden month-over-month spikes.

<p align="center">
  <img src="images/product-anomaly.png" width="100%">
</p>

---

### Data Quality Flags
Surfaces records outside the reporting period and unmatched product IDs instead of silently excluding them.

<p align="center">
  <img src="images/data-quality.png" width="100%">
</p>

**Export CSV:** Downloads the fully merged dataset.

**Auto-refresh:** Dashboard polls the backend every 60 seconds, keeping data current without requiring a manual page reload.

**Error handling:** If the backend or defect API is unavailable, the dashboard displays a clear error message with a Retry button. If a background refresh fails, the last successfully loaded data remains visible together with a warning banner.

**Color convention:** Critical = red, Moderate = orange, Minor = green. Purple is reserved for highlighted outliers such as the highest rate, highest cost, or above-average periods.

---

## 5. Limitations & What a Daily User Would Want Next

**Current limitations:**
- **No filtering or drill-down** A manager who only cares about Line-3 or Critical defects has
  to mentally filter every chart themselves, since there's no click-through from a bar to the
  underlying records.
- **No alerting** Anomaly charts are passive; someone has to open the dashboard and notice the
  purple bar. There's no push notification, email, or Slack alert when a threshold is crossed.
- **No historical baseline beyond 6 months** "Anomaly" is defined relative to the Jan to Jun
  average only, so without more history, this isn't a statistically robust anomaly detector.
- **No drill-through to root cause** Knowing Component defects skew Critical doesn't say
  which inspection step, shift, or supplier is responsible.
- **Single view, no roles** Every viewer sees the same thing, but frontline supervisors, plant
  managers, and procurement need different cuts of the same data.

**What I'd want as a daily user:**
1. **Interactive filters** (date range, line, category, severity) applied across every chart at
   once, plus click-to-drill-down from any bar into the raw records behind it.
2. **Threshold-based alerts** (email/Slack) when a line, product, or category crosses an
   anomaly threshold, instead of relying on someone opening the dashboard.
3. **Saved views and scheduled exports**, so "my line, every Monday morning" gets delivered
   automatically instead of manually clicking Export CSV.
4. **Root-cause tagging** at the point of logging a defect, so the dashboard can eventually
   answer "why," not just "how many" or "how often."
5. **Statistical anomaly detection** (rolling z-score or control charts) instead of the current
   fixed threshold (over 20% MoM for months, over 50% MoM for products), which is simple to
   implement but not statistically robust as more history accumulates.