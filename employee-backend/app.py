from flask import Flask, jsonify
from flask_cors import CORS
from supabase import create_client
from dotenv import load_dotenv
import os

load_dotenv()

app = Flask(__name__)
CORS(app)

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)


@app.route("/")
def home():
    return "Employee Management Backend is Running!"


@app.route("/employees", methods=["GET"])
def get_employees():
    response = supabase.table("employees").select("*").execute()
    return jsonify(response.data)


if __name__ == "__main__":
    app.run(debug=True)