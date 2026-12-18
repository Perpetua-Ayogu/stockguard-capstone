
from flask import (
    Blueprint,
    jsonify,
    session,
)

from .reporting import business_summary


dashboard_bp = Blueprint(
    "dashboard",
    __name__,
    url_prefix="/api/dashboard"
)


@dashboard_bp.get("/summary")
def get_dashboard_summary():
    return jsonify(
        business_summary(session["user_id"])
    ), 200
