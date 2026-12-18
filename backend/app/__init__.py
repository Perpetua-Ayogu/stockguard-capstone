
from flask import Flask
from config import Config
from .extensions import db, migrate


def create_app(test_config=None):
    app = Flask(__name__)
    app.config.from_object(Config)

    if test_config:
        app.config.update(test_config)

    if not app.config.get("SECRET_KEY"):
        raise RuntimeError(
            "Set SECRET_KEY in backend/.env or your shell before running StockGuard."
        )

    db.init_app(app)
    migrate.init_app(app, db)

    # Register models for SQLAlchemy and migrations
    from .models import User, Product, Sale, SavedReport

    # Register all API routes
    from .routes import register_blueprints
    register_blueprints(app)

    @app.get("/")
    def home():
        return {
            "message": "StockGuard Flask API is running!"
        }

    return app
