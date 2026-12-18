"""Store each user's report snapshots."""
from alembic import op
import sqlalchemy as sa

revision = "c795ec25b60a"
down_revision = "918cfe9c132a"


def upgrade():
    op.create_table(
        "saved_reports",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("title", sa.String(150), nullable=False),
        sa.Column("start_date", sa.Date(), nullable=False),
        sa.Column("end_date", sa.Date(), nullable=False),
        sa.Column("content", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_saved_reports_user_id", "saved_reports", ["user_id"])


def downgrade():
    op.drop_table("saved_reports")
