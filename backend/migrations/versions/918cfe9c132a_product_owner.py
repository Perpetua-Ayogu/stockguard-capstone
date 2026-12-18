"""Link products to users without guessing ownership of legacy rows."""
from alembic import op
import sqlalchemy as sa

revision = "918cfe9c132a"
down_revision = "1946c47eca77"

def upgrade():
    op.add_column("products", sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=True))
    op.create_index("ix_products_user_id", "products", ["user_id"])

def downgrade():
    op.drop_index("ix_products_user_id", table_name="products")
    op.drop_column("products", "user_id")
