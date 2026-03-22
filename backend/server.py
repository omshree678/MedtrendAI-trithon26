from flask import Flask, request, jsonify
from werkzeug.utils import secure_filename
import os
from aiProcessor import extract_report_data
from flask_cors import CORS
import json

# ✅ NEW IMPORTS (for login/signup)
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)

# ✅ REPORT STORAGE
REPORT_FILE = "reports.json"

def load_reports():
    if not os.path.exists(REPORT_FILE):
        return {}
    try:
        with open(REPORT_FILE, "r") as f:
            return json.load(f)
    except:
        return {}

def save_reports(data):
    with open(REPORT_FILE, "w") as f:
        json.dump(data, f, indent=2)

CORS(app)

app.config['UPLOAD_FOLDER'] = os.path.join(os.getcwd(), "uploads")
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# ✅ USER STORAGE FILE
USER_FILE = "users.json"

def load_users():
    if os.path.exists(USER_FILE):
        try:
            with open(USER_FILE, "r") as f:
                return json.load(f)
        except:
            return {}
    return {}

def save_users(users):
    print("SAVING FILE HERE:", os.getcwd())
    with open(USER_FILE, "w") as f:
        json.dump(users, f, indent=2)

# ✅ SIGNUP ROUTE
@app.route("/signup", methods=["POST"])
def signup():
    data = request.json
    username = data.get("username")
    password = data.get("password")

    if not username or not password:
        return jsonify({"error": "Missing fields"}), 400

    users = load_users()
    if username in users:
        return jsonify({"error": "User already exists"}), 400

    users[username] = {"password": generate_password_hash(password)}
    save_users(users)

    return jsonify({"message": "User created successfully"})

# ✅ LOGIN ROUTE
@app.route("/login", methods=["POST"])
def login():
    data = request.json
    username = data.get("username")
    password = data.get("password")

    users = load_users()

    if username not in users or not check_password_hash(users[username]["password"], password):
        return jsonify({"error": "Invalid credentials"}), 401

    return jsonify({"message": "Login successful", "username": username})


# 🔥 YOUR ORIGINAL CODE (UNCHANGED)
@app.route("/analyze-report", methods=["POST"])
def analyze():
    if "report" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files["report"]
    filename = secure_filename(file.filename)
    file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    file.save(file_path)

    try:
        mimetype = file.mimetype
        print("📄 Mimetype:", mimetype)

        result = extract_report_data(file_path, mimetype)

        # ✅ SAVE REPORT (FIXED INDENTATION + TIMESTAMP)
        username = request.form.get("username")

        if username:
            reports = load_reports()

            if username not in reports:
                reports[username] = []

            # Add timestamp to the report
            import datetime
            report_with_time = {
                "date": datetime.datetime.now().strftime("%d %b %Y %H:%M:%S"),
                "data": result
            }

            reports[username].append(report_with_time)

            save_reports(reports)

        print("✅ RESULT:", result)

        return jsonify(result)

    except Exception as e:
        import traceback
        print("❌ FULL ERROR:")
        traceback.print_exc()

        return jsonify({"error": str(e)}), 500

    finally:
        if os.path.exists(file_path):
            os.remove(file_path)

# ✅ NEW ROUTE: Get all previous reports for a user
@app.route("/user-reports/<username>", methods=["GET"])
def get_user_reports(username):
    reports = load_reports()
    user_reports = reports.get(username, [])
    return jsonify({"reports": user_reports})


if __name__ == "__main__":
    app.run(port=5000, debug=True)