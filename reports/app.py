from flask import Flask, request, jsonify

app = Flask(__name__)

@app.route("/report", methods=["POST"])
def report():
    data = request.get_json(silent=True) or {}
    print(f"REPORT visit pet_id={data.get('pet_id')} date={data.get('date')}", flush=True)
    return jsonify({"status": "ok"}), 200

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"}), 200

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, threaded=True)