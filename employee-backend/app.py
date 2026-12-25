
from flask import Flask, jsonify, request
from flask_cors import CORS
from supabase import create_client
from dotenv import load_dotenv
import os

load_dotenv()

app = Flask(__name__)
CORS(app)

# Supabase connection
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Supabase URL or Key is missing from .env")

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)


# Home route
@app.route("/")
def home():
    return "Employee Management Backend is Running!"


# 1. READ - Get all employees
@app.route("/employees", methods=["GET"])
def get_employees():
    response = (
        supabase.table("employees")
        .select("*")
        .order("id")
        .execute()
    )
    return jsonify(response.data)

# 2. CREATE - Add a new employee
@app.route("/employees", methods=["POST"])
def add_employee():
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict) or not data:
            return jsonify({"error": "Employee data is required"}), 400

        response = supabase.table("employees").insert(data).execute()

        return jsonify({
            "message": "Employee added successfully",
            "employee": response.data
        }), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# 3. UPDATE - Update employee details
@app.route("/employees/<int:employee_id>", methods=["PUT"])
def update_employee(employee_id):
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict) or not data:
            return jsonify({"error": "Updated employee data is required"}), 400

        # Do not allow changing the employee ID
        data.pop("id", None)

        response = (
            supabase.table("employees")
            .update(data)
            .eq("id", employee_id)
            .execute()
        )

        if not response.data:
            return jsonify({"error": "Employee not found"}), 404

        return jsonify({
            "message": "Employee updated successfully",
            "employee": response.data
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# 4. DELETE - Delete an employee
@app.route("/employees/<int:employee_id>", methods=["DELETE"])
def delete_employee(employee_id):
    try:
        response = (
            supabase.table("employees")
            .delete()
            .eq("id", employee_id)
            .execute()
        )

        if not response.data:
            return jsonify({"error": "Employee not found"}), 404

        return jsonify({
            "message": "Employee deleted successfully"
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True)
