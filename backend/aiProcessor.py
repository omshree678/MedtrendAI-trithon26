import pytesseract
from PIL import Image
import re
import pickle
import os
from sklearn.ensemble import RandomForestClassifier
import numpy as np
from pdf2image import convert_from_path  # For PDF support
from difflib import get_close_matches  # (kept, not removed)

pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

MODEL_FILE = "biomarker_risk_model.pkl"

REFERENCE = {
    "Hemoglobin": {"low": 12, "high": 16, "msg": "Possible Anemia", "diet_low": "Increase iron intake (spinach, dates, red meat)"},
    "WBC": {"low": 4000, "high": 11000, "msg": "Possible Infection", "diet_high": "Boost immunity with fruits, vegetables, and rest"},
    "Platelets": {"low": 150000, "high": 450000, "msg": "Platelet Disorder", "diet_low": "Include leafy greens and vitamin K rich foods"},
    "Glucose": {"low": 70, "high": 140, "msg": "Possible Diabetes", "diet_high": "Reduce sugar, eat whole grains, avoid junk food"},
    "Cholesterol": {"low": 125, "high": 200, "msg": "Heart Disease Risk", "diet_high": "Avoid fried food, eat oats, nuts, and fruits"},
    "RBC": {"low": 4, "high": 6, "msg": "Blood Disorder", "diet_low": "Iron-rich diet, include legumes and leafy greens"},
    "Urea": {"low": 7, "high": 20, "msg": "Kidney Issue", "diet_high": "Drink more water, reduce protein overload, avoid processed foods"},
    "Creatinine": {"low": 0.6, "high": 1.3, "msg": "Kidney Dysfunction", "diet_high": "Drink more water, reduce salt and protein overload"}
}

def extract_text(file_path, mimetype):
    if mimetype == "application/pdf" or file_path.lower().endswith(".pdf"):
        images = convert_from_path(
            file_path,
            dpi=300,
            poppler_path=r"C:\Users\HP\Downloads\Release-25.12.0-0\poppler-25.12.0\Library\bin"
        )
        text = ""
        for img in images:
            text += pytesseract.image_to_string(img) + "\n"
        return text
    else:
        img = Image.open(file_path)
        return pytesseract.image_to_string(img)

def train_dummy_model():
    X, y = [], []
    for _ in range(500):
        sample = []
        label = 0
        for biomarker, ref in REFERENCE.items():
            val = np.random.normal((ref["low"] + ref["high"]) / 2, (ref["high"] - ref["low"]) / 4)
            sample.append(val)
            if val < ref["low"] * 0.85 or val > ref["high"] * 1.15:
                label = 2
            elif val < ref["low"] * 0.95 or val > ref["high"] * 1.05:
                label = max(label, 1)
        X.append(sample)
        y.append(label)
    clf = RandomForestClassifier(n_estimators=100, random_state=42)
    clf.fit(X, y)
    with open(MODEL_FILE, "wb") as f:
        pickle.dump(clf, f)
    return clf

if os.path.exists(MODEL_FILE):
    with open(MODEL_FILE, "rb") as f:
        risk_model = pickle.load(f)
else:
    risk_model = train_dummy_model()

def predict_risk_ml(values):
    X = np.array([values])
    pred = risk_model.predict(X)[0]
    return {0: "Normal", 1: "Medium", 2: "High"}.get(pred, "Unknown")

def extract_report_data(file_path, mimetype):
    text = extract_text(file_path, mimetype)
    print("🔥 OCR RAW TEXT:\n", text)

    text = text.replace("\n", " ").replace("  ", " ")
    text_lower = text.lower()

    biomarkers = []
    alerts = []
    graph_data = []
    diet = []
    ml_values = []

    # ✅ NEW SMART KEYWORD-BASED EXTRACTION
    keywords = {
        "Hemoglobin": ["hemoglobin", "hgb", "hab"],
        "WBC": ["wbc", "whitebloodcell"],
        "Platelets": ["platelet", "plaletet"],
        "Glucose": ["glucose"],
        "Cholesterol": ["cholesterol"],
        "RBC": ["rbc", "redbloodcell"],
        "Urea": ["urea", "bun"],
        "Creatinine": ["creatinine", "ctt"]
    }

    for biomarker_name in REFERENCE.keys():
        value_float = None

        for key in keywords[biomarker_name]:
            if key in text_lower:
                pattern = key + r".{0,20}?(\d+\.?\d*)"
                match = re.search(pattern, text_lower)

                if match:
                    try:
                        value_float = float(match.group(1))
                    except:
                        value_float = None
                    break

        ml_values.append(value_float if value_float is not None else (REFERENCE[biomarker_name]["low"] + REFERENCE[biomarker_name]["high"]) / 2)

        biomarkers.append({
            "name": biomarker_name,
            "value": value_float if value_float is not None else "N/A",
            "status": "Unknown"
        })

    ml_status = predict_risk_ml(ml_values)

    for i, biomarker in enumerate(biomarkers):
        val = ml_values[i]

        if biomarker["value"] == "N/A":
            status = "N/A"
        else:
            ref = REFERENCE[biomarker["name"]]
            if val < ref["low"]:
                status = "Low"
            elif val > ref["high"]:
                status = "High"
            else:
                status = "Normal"

            if ml_status == "Medium" and status == "Normal":
                status = "Medium"
            elif ml_status == "High":
                status = "High"

        biomarkers[i]["status"] = status

        if status in ["Medium", "High"]:
            alerts.append(f"{biomarker['name']} is {status} ({REFERENCE[biomarker['name']].get('msg')})")

        ref = REFERENCE[biomarker["name"]]
        if status == "Low" and "diet_low" in ref:
            diet.append(f"{biomarker['name']}: {ref['diet_low']}")
        if status == "High" and "diet_high" in ref:
            diet.append(f"{biomarker['name']}: {ref['diet_high']}")
        if status == "Normal":
            diet.append(f"{biomarker['name']}: Maintain healthy lifestyle, balanced diet, and regular exercise")
        if status == "N/A":
            diet.append(f"{biomarker['name']}: Not detected in report")

        if biomarker["value"] != "N/A":
            graph_data.append((biomarker["name"], [
                {"year": "2027", "value": val * 1.02},
                {"year": "2028", "value": val * 1.04},
                {"year": "2029", "value": val * 1.06},
                {"year": "2030", "value": val * 1.08},
            ]))

    frontend_graph_data = {name: g for name, g in graph_data}

    detected_risks = [b for b in biomarkers if b["status"] in ["Medium", "High"]]
    health_score = max(100 - (len(detected_risks) * 10), 0)

    if not diet:
        diet.append("Maintain balanced diet and regular exercise")

    if not alerts:
        alerts = ["All values look normal or not detected"]

    return {
        "biomarkers": biomarkers,
        "graphData": frontend_graph_data,
        "healthScore": health_score,
        "alerts": alerts,
        "diet": diet
    }