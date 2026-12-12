
import os


class Config:
    # Base directory of the backend
    BASE_DIR = os.path.abspath(os.path.dirname(__file__))

    # SQLite database configuration
    SQLALCHEMY_DATABASE_URI = "sqlite:///" + os.path.join(
        BASE_DIR, "stockguard.db"
    )

    # Disable unnecessary modification tracking
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Secret key for future authentication sessions
    SECRET_KEY = os.environ.get("SECRET_KEY")

    # SearchApi.io API key
    SEARCHAPI_KEY = os.environ.get("SEARCHAPI_KEY")
