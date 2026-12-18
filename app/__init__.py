from flask import Flask, request, g
from .models import db
from . import routes
import time
from flask_swagger_ui import get_swaggerui_blueprint
import os
from dotenv import load_dotenv
from flask_migrate import Migrate
from flask_cors import CORS

load_dotenv(override=True)

app = Flask(__name__)
CORS(app, supports_credentials=True, 
         origins=["http://localhost:5500", "http://127.0.0.1:5500"])
app.json.ensure_ascii = False

app.config["SQLALCHEMY_DATABASE_URI"] = os.environ.get("DATABASE_URL")
db.init_app(app)


# Swagger UI
SWAGGER_URL = "/docs"
API_URL = "/openapi.json"

swaggerui_blueprint = get_swaggerui_blueprint(
    SWAGGER_URL,
    API_URL,
    config={"app_name": "Ветклиника API"}
)
app.register_blueprint(swaggerui_blueprint, url_prefix=SWAGGER_URL)

migrate = Migrate(app, db)

@app.route("/openapi.json")
def serve_openapi():
    with open("openapi.json", "r", encoding="utf-8") as f:
        return f.read(), 200, {"Content-Type": "application/json"}


@app.before_request
def start_timer():
    g.start_time = time.perf_counter()

@app.after_request
def log_print(response):
    duration = (time.perf_counter() - g.start_time) * 1000
    print(f"{request.method} {request.path} {response.status_code} {duration:.2f}ms")

    response.headers['X-Content-Type-Options'] = 'nosniff'

    return response

@app.route('/api/events', methods=['GET'])
def get_events():
    return routes.sse_events()


# API
@app.route('/api/pets', methods=['POST'])
def post_pet():
    return routes.post_pet()

@app.route('/health', methods=['GET'])
def health():
    return routes.health()

@app.route('/api/pets', methods=['GET'])
def get_pets():
    return routes.get_pets()

@app.route("/api/pets/<int:pet_id>", methods=["GET"])
def get_pet(pet_id):
    return routes.get_pet(pet_id)

@app.route("/api/pets/<int:pet_id>", methods=["PATCH"])
@routes.pet_owner_required
def update_pet(pet_id):
    return routes.update_pet(pet_id)

@app.route("/api/pets/<int:pet_id>", methods=["DELETE"])
@routes.pet_owner_required
def delete_pet(pet_id):
    return routes.delete_pet(pet_id)


@app.route("/api/pets/<int:pet_id>/visits", methods=["GET"])
def get_visits(pet_id):
    return routes.get_visits(pet_id)

@app.route("/api/pets/<int:pet_id>/visits", methods=["POST"])
@routes.pet_owner_required
def post_visit(pet_id):
    return routes.post_visit(pet_id)


@app.route("/auth/register", methods=["POST"])
def register():
    return routes.register()

@app.route("/auth/me", methods=["GET"])
def me():
    return routes.me()

@app.route("/auth/login", methods=["POST"])
def logging_in():
    return routes.logging_in()


@app.route("/api/pets/stats", methods=["GET"])
def pets_stats():
    return routes.pets_stats()