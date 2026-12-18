
from flask import (
    Blueprint,
    request,
    jsonify,
    session,
)

from sqlalchemy.exc import IntegrityError

from app.extensions import db
from app.models import User


auth_bp = Blueprint(
    "auth",
    __name__,
    url_prefix="/api/auth"
)


# Require a valid login for private API endpoints.
@auth_bp.before_app_request
def require_api_login():
    if (
        not request.path.startswith("/api/")
        or request.method == "OPTIONS"
    ):
        return None

    public_auth_paths = {
        "/api/auth/signup",
        "/api/auth/login",
        "/api/auth/me",
        "/api/auth/logout",
    }

    if request.path in public_auth_paths:
        return None

    user_id = session.get("user_id")

    if (
        not isinstance(user_id, int)
        or db.session.get(User, user_id) is None
    ):
        session.clear()

        return jsonify({
            "error": "Login required"
        }), 401

    return None


# CREATE ACCOUNT
@auth_bp.post("/signup")
def signup():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "Invalid request body"
        }), 400

    username = data.get("username")
    email = data.get("email")
    password = data.get("password")

    if not all(
        isinstance(value, str)
        for value in (username, email, password)
    ):
        return jsonify({
            "error": "Username, email and password are required"
        }), 400

    username = username.strip()
    email = email.strip().lower()

    if (
        not username
        or len(username) > 80
        or len(password) < 8
    ):
        return jsonify({
            "error": "Provide a username and a password of at least 8 characters"
        }), 400

    if (
        not email
        or "@" not in email
        or len(email) > 255
    ):
        return jsonify({
            "error": "Invalid email address"
        }), 400

    if User.query.filter_by(
        username=username
    ).first():
        return jsonify({
            "error": "Username already exists"
        }), 409

    if User.query.filter_by(
        email=email
    ).first():
        return jsonify({
            "error": "Email already registered"
        }), 409

    user = User(
        username=username,
        email=email
    )

    user.set_password(password)

    try:
        db.session.add(user)
        db.session.commit()

    except IntegrityError:
        db.session.rollback()

        return jsonify({
            "error": "Username or email already exists"
        }), 409

    return jsonify({
        "message": "User created successfully",
        "user": user.to_dict()
    }), 201


# LOGIN
@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "Invalid request body"
        }), 400

    email = data.get("email")
    password = data.get("password")

    if (
        not isinstance(email, str)
        or not isinstance(password, str)
    ):
        return jsonify({
            "error": "Email and password are required"
        }), 400

    user = User.query.filter_by(
        email=email.strip().lower()
    ).first()

    if (
        user is None
        or not user.check_password(password)
    ):
        return jsonify({
            "error": "Invalid email or password"
        }), 401

    session.clear()
    session["user_id"] = user.id

    return jsonify({
        "message": "Login successful",
        "user": user.to_dict()
    }), 200


# CURRENT LOGGED-IN USER
@auth_bp.get("/me")
def me():
    user_id = session.get("user_id")

    user = (
        db.session.get(User, user_id)
        if isinstance(user_id, int)
        else None
    )

    if user is None:
        session.clear()

        return jsonify({
            "error": "Not logged in"
        }), 401

    return jsonify({
        "user": user.to_dict()
    }), 200


# LOGOUT
@auth_bp.post("/logout")
def logout():
    session.clear()

    return jsonify({
        "message": "Logout successful"
    }), 200
