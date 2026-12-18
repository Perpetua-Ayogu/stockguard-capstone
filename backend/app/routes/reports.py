
from datetime import date

from flask import (
    Blueprint,
    abort,
    jsonify,
    request,
    session,
)

from sqlalchemy.exc import SQLAlchemyError

from app.extensions import db
from app.models.report import SavedReport
from .reporting import business_summary


reports_bp = Blueprint(
    "reports",
    __name__,
    url_prefix="/api/reports"
)


def own_report_or_404(report_id):
    report = SavedReport.query.filter_by(
        id=report_id,
        user_id=session["user_id"]
    ).first()

    if report is None:
        abort(404)

    return report


# LIST SAVED REPORTS
@reports_bp.get("")
@reports_bp.get("/")
def list_reports():
    reports = (
        SavedReport.query
        .filter_by(user_id=session["user_id"])
        .order_by(
            SavedReport.created_at.desc(),
            SavedReport.id.desc()
        )
        .all()
    )

    return jsonify([
        report.to_dict(include_content=False)
        for report in reports
    ]), 200


# OPEN A SAVED REPORT
@reports_bp.get("/<int:report_id>")
def get_report(report_id):
    report = own_report_or_404(report_id)

    return jsonify(
        report.to_dict()
    ), 200


# GENERATE AND SAVE REPORT
@reports_bp.post("/generate")
def generate_report():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "A JSON object is required."
        }), 400

    try:
        start = date.fromisoformat(
            data["start_date"]
        )

        end = date.fromisoformat(
            data["end_date"]
        )

    except (
        KeyError,
        TypeError,
        ValueError
    ):
        return jsonify({
            "error": "Provide start_date and end_date in YYYY-MM-DD format."
        }), 400

    if start > end:
        return jsonify({
            "error": "Start date must be on or before end date."
        }), 400

    if end.year >= 9999:
        return jsonify({
            "error": "End date is out of range."
        }), 400

    title = data.get("title") or (
        f"Business report: "
        f"{start.isoformat()} to {end.isoformat()}"
    )

    if (
        not isinstance(title, str)
        or not 0 < len(title.strip()) <= 150
    ):
        return jsonify({
            "error": "Report title must be 1–150 characters."
        }), 400

    snapshot = business_summary(
        session["user_id"],
        start,
        end
    )

    report = SavedReport(
        user_id=session["user_id"],
        title=title.strip(),
        start_date=start,
        end_date=end,
        content=snapshot
    )

    try:
        db.session.add(report)
        db.session.commit()

    except SQLAlchemyError:
        db.session.rollback()

        return jsonify({
            "error": "Unable to save report."
        }), 500

    return jsonify(
        report.to_dict()
    ), 201


# DELETE SAVED REPORT
@reports_bp.delete("/<int:report_id>")
def delete_report(report_id):
    report = own_report_or_404(report_id)

    db.session.delete(report)
    db.session.commit()

    return "", 204
