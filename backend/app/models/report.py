
import sqlalchemy as sa

from app.extensions import db


class SavedReport(db.Model):
    __tablename__ = "saved_reports"

    id = sa.Column(
        sa.Integer,
        primary_key=True
    )

    user_id = sa.Column(
        sa.Integer,
        sa.ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    title = sa.Column(
        sa.String(150),
        nullable=False
    )

    start_date = sa.Column(
        sa.Date,
        nullable=False
    )

    end_date = sa.Column(
        sa.Date,
        nullable=False
    )

    # Store a snapshot of the generated report.
    content = sa.Column(
        sa.JSON,
        nullable=False
    )

    created_at = sa.Column(
        sa.DateTime,
        server_default=sa.func.now(),
        nullable=False
    )

    owner = db.relationship(
        "User",
        back_populates="reports"
    )

    def to_dict(self, include_content=True):
        data = {
            "id": self.id,
            "title": self.title,
            "start_date": self.start_date.isoformat(),
            "end_date": self.end_date.isoformat(),
            "created_at": (
                self.created_at.isoformat()
                if self.created_at else None
            ),
        }

        if include_content:
            data["content"] = self.content

        return data
