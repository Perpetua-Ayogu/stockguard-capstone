
from flask import Flask
from config import Config
from .extensions import db, migrate


def create_app():
    app = Flask(__name__)

    app.config.from_object(Config)

    db.init_app(app)
    migrate.init_app(app, db)

    # Import models for database migrations
    from .models import Product, Sale

    # Register API routes
    from .routes import register_blueprints
    register_blueprints(app)

    @app.get("/")
    def home():
        return {
            "message": "StockGuard Flask API is running!"
        }

    return app
