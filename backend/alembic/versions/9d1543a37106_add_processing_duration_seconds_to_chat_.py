"""add processing_duration_seconds to chat_message

Revision ID: 9d1543a37106
<<<<<<< HEAD
Revises: 72aa7de2e5cf
=======
Revises: cbc03e08d0f3
>>>>>>> origin/main
Create Date: 2026-01-21 11:42:18.546188

"""

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = "9d1543a37106"
<<<<<<< HEAD
down_revision = "72aa7de2e5cf"
=======
down_revision = "cbc03e08d0f3"
>>>>>>> origin/main
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "chat_message",
        sa.Column("processing_duration_seconds", sa.Float(), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("chat_message", "processing_duration_seconds")
