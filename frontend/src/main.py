from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import io
from pathlib import Path
import pandas as pd
import requests

app = FastAPI()

# React (chạy port 5173) gọi API này
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DEFECT_API_URL = "https://raw.githubusercontent.com/phongtdt/RFID_Data-Analyst_Case-Study-Test-Jun/main/mock-api/defect_records.json"

# Load dữ liệu
# Đọc master_data.csv
def get_master_data():
    file_path = Path(__file__).parent / "master_data.csv"
    if not file_path.exists():
        raise HTTPException(
            status_code=500,
            detail=f"master_data.csv not found at {file_path}. Make sure it sits next to main.py.",
        )
    try:
        return pd.read_csv(file_path)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse master_data.csv: {e}")

# Fetch defect records qua HTTP
def get_defect_records():
    try:
        response = requests.get(DEFECT_API_URL, timeout=10)
        response.raise_for_status()
    except requests.exceptions.Timeout:
        raise HTTPException(status_code=502, detail="Defect records API timed out. Check your network connection and try again.")
    except requests.exceptions.ConnectionError:
        raise HTTPException(status_code=502, detail="Could not reach the defect records API. Check your network connection.")
    except requests.exceptions.HTTPError as e:
        raise HTTPException(status_code=502, detail=f"Defect records API returned an error: {e}")

    try:
        data = response.json()
    except ValueError:
        raise HTTPException(status_code=502, detail="Defect records API did not return valid JSON.")

    if not data:
        raise HTTPException(status_code=502, detail="Defect records API returned an empty dataset.")

    return pd.DataFrame(data)

# Join 2 nguồn dữ liệu
_cache = {}

def get_merged_data():
    if "df" not in _cache:
        master  = get_master_data()
        defects = get_defect_records()
        required_cols = {"product_id", "defect_date", "severity", "defect_location", "defect_type", "repair_cost"}
        missing = required_cols - set(defects.columns)
        if missing:
            raise HTTPException(status_code=502, detail=f"Defect records API is missing expected columns: {missing}")

        defects["defect_date"] = pd.to_datetime(defects["defect_date"], format="mixed", dayfirst=False)
        defects["month"] = defects["defect_date"].dt.month
        defects["month_name"] = defects["defect_date"].dt.strftime("%b")
        defects["year"] = defects["defect_date"].dt.year
        defects["severity"] = defects["severity"].str.strip().str.capitalize()
        defects["defect_location"] = defects["defect_location"].str.strip().str.capitalize()
        defects["defect_type"] = defects["defect_type"].str.strip().str.capitalize()
        _cache["df"] = defects.merge(master, on="product_id", how="left")
    return _cache["df"]

# Dữ liệu "sạch" dùng cho các chart chính: chỉ lấy năm 2024 
def get_clean_2024_data():
    df = get_merged_data()
    return df[df["year"] == 2024]

# API Endpoints
# Tổng quan: tổng lỗi, tổng chi phí, sản phẩm lỗi nhiều nhất
@app.get("/api/summary")
def get_summary():
    df = get_clean_2024_data()
    return {
        "total_defects": len(df),
        "total_repair_cost": round(df["repair_cost"].sum(), 2),
        "critical_defects": len(df[df["severity"] == "Critical"]),
        "products_affected": df["product_id"].nunique(),
    }

# Xu hướng lỗi theo tháng (Jan–Jun 2024)
@app.get("/api/defects-by-month")
def defects_by_month():
    df = get_clean_2024_data()
    result = (
        df.groupby(["month", "month_name"])
        .agg(total_defects=("defect_id", "count"),
             total_cost=("repair_cost", "sum"))
        .reset_index()
        .sort_values("month")
    )
    return result.to_dict(orient="records")

# Tỷ lệ lỗi theo dây chuyền sản xuất
@app.get("/api/defects-by-line")
def defects_by_line():
    df = get_merged_data()
    master = get_master_data()

    # monthly_output không phụ thuộc defect, lấy theo product_id duy nhất rồi cộng theo line
    line_output = master.groupby("production_line")["monthly_output"].sum().reset_index()

    result = (
        df.groupby("production_line")
        .agg(total_defects=("defect_id", "count"),
             total_cost=("repair_cost", "sum"))
        .reset_index()
        .merge(line_output, on="production_line", how="left")
    )
    # defect_rate_per_1000 = số lỗi trên mỗi 1.000 sản phẩm sản xuất ra trong 6 tháng
    result["defect_rate_per_1000"] = (
        result["total_defects"] / result["monthly_output"] * 1000
    ).round(2)
    return result.to_dict(orient="records")

# Phân bổ theo mức độ nghiêm trọng
@app.get("/api/defects-by-severity")
def defects_by_severity():
    df = get_merged_data()
    result = df["severity"].value_counts().reset_index()
    result.columns = ["severity", "count"]
    return result.to_dict(orient="records")

# Lỗi theo vị trí x mức độ nghiêm trọng
@app.get("/api/defects-by-location")
def defects_by_location():
    df = get_merged_data()
    result = (
        df.groupby(["defect_location", "severity"])
        .size()
        .reset_index(name="count")
    )
    return result.to_dict(orient="records")

# Lỗi theo danh mục sản phẩm
@app.get("/api/defects-by-category")
def defects_by_category():
    df = get_merged_data()
    result = (
        df.groupby("category")
        .agg(total_defects=("defect_id", "count"),
             total_cost=("repair_cost", "sum"))
        .reset_index()
    )
    return result.to_dict(orient="records")

# Top 10 sản phẩm có TỶ LỆ lỗi cao nhất (chuẩn hoá theo sản lượng monthly_output).
@app.get("/api/top-products")
def top_defective_products():
    df = get_merged_data()
    result = (
        df.groupby(["product_id", "product_name", "monthly_output"])
        .agg(total_defects=("defect_id", "count"),
             total_cost=("repair_cost", "sum"))
        .reset_index()
    )
    result["defect_rate_per_1000"] = (
        result["total_defects"] / result["monthly_output"] * 1000
    ).round(2)
    result = result.sort_values("defect_rate_per_1000", ascending=False).head(10)
    return result.to_dict(orient="records")

# Export CSV
@app.get("/api/export")
def export_csv():
    df = get_merged_data()
    stream = io.StringIO()
    df.to_csv(stream, index=False)
    stream.seek(0)
    return StreamingResponse(
        iter([stream.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=defect_report.csv"},
    )

# Lỗi theo từng tháng
@app.get("/api/anomalies/monthly")
def get_monthly_anomalies():
    df = get_clean_2024_data()
    monthly = (
        df.groupby(["month", "month_name"])
        .agg(total_defects=("defect_id", "count"))
        .reset_index()
        .sort_values("month")
    )
    monthly["prev"] = monthly["total_defects"].shift(1)
    monthly["change"] = monthly["total_defects"] - monthly["prev"]
    monthly["change_pct"] = ((monthly["change"] / monthly["prev"]) * 100).round(1)

    return monthly[monthly["change_pct"] > 20][
        ["month_name", "total_defects", "change", "change_pct"]
    ].to_dict(orient="records")

# Lỗi theo từng sản phẩm
@app.get("/api/anomalies/products")
def get_product_anomalies():
    df = get_merged_data()
    product_monthly = (
        df.groupby(["month", "month_name", "product_name"])
        .agg(total_defects=("defect_id", "count"))
        .reset_index()
        .sort_values(["product_name", "month"])
    )
    product_monthly["prev"] = product_monthly.groupby("product_name")["total_defects"].shift(1)
    product_monthly["change_pct"] = (
        ((product_monthly["total_defects"] - product_monthly["prev"]) / product_monthly["prev"]) * 100
    ).round(1)

    return product_monthly[product_monthly["change_pct"] > 50][
        ["month_name", "product_name", "total_defects", "change_pct"]
    ].dropna().sort_values("change_pct", ascending=False).head(10).to_dict(orient="records")

# Repair cost theo line
@app.get("/api/cost-by-line")
def cost_by_line():
    df = get_merged_data()
    result = (
        df.groupby("production_line")
        .agg(total_cost=("repair_cost", "sum"),
             avg_cost=("repair_cost", "mean"),
             total_defects=("defect_id", "count"))
        .reset_index()
    )
    result["total_cost"] = result["total_cost"].round(2)
    result["avg_cost"]   = result["avg_cost"].round(2)
    return result.to_dict(orient="records")

# Repair cost theo category
@app.get("/api/cost-by-category")
def cost_by_category():
    df = get_merged_data()
    result = (
        df.groupby("category")
        .agg(total_cost=("repair_cost", "sum"),
             avg_cost=("repair_cost", "mean"),
             total_defects=("defect_id", "count"))
        .reset_index()
    )
    result["total_cost"] = result["total_cost"].round(2)
    result["avg_cost"]   = result["avg_cost"].round(2)
    return result.to_dict(orient="records")

# Data Quality Flags — các bản ghi bất thường phát hiện khi merge 2 nguồn dữ liệu.
@app.get("/api/data-quality")
def get_data_quality_flags():
    df = get_merged_data()

    # 1 Bản ghi có năm khác 2024 (ngoài phạm vi báo cáo Jan-Jun 2024)
    wrong_year = df[df["year"] != 2024]
    wrong_year_records = wrong_year[
        ["defect_id", "product_id", "defect_date", "severity", "repair_cost"]
    ].copy()
    wrong_year_records["defect_date"] = wrong_year_records["defect_date"].dt.strftime("%Y-%m-%d")

    # 2 product_id xuất hiện trong defect records nhưng không có trong master_data
    orphan = df[df["product_name"].isna()]
    orphan_records = orphan[
        ["defect_id", "product_id", "defect_date", "severity", "repair_cost"]
    ].copy()
    orphan_records["defect_date"] = orphan_records["defect_date"].dt.strftime("%Y-%m-%d")

    return {
        "wrong_year": {
            "count": len(wrong_year_records),
            "total_cost": round(wrong_year_records["repair_cost"].sum(), 2),
            "description": "Defect records dated outside the 2024 reporting period",
            "records": wrong_year_records.to_dict(orient="records"),
        },
        "orphan_product_id": {
            "count": len(orphan_records),
            "total_cost": round(orphan_records["repair_cost"].sum(), 2),
            "description": "product_id found in defect records with no matching entry in master_data.csv",
            "records": orphan_records.to_dict(orient="records"),
        },
    }
