"""change_set_id_to_string

Revision ID: 88c8cb28b425
Revises: bb28d42c0632
Create Date: 2026-12-15 08:33:40.593699

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '88c8cb28b425'
down_revision: Union[str, Sequence[str], None] = 'bb28d42c0632'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Изменяем тип колонки set_id с integer на varchar(50)
    op.alter_column(
        'order_items',
        'set_id',
        existing_type=sa.Integer(),
        type_=sa.String(50),
        existing_nullable=True,
        postgresql_using='set_id::text'  # конвертируем существующие значения
    )

def downgrade() -> None:
    # Возвращаем тип обратно
    op.alter_column(
        'order_items',
        'set_id',
        existing_type=sa.String(50),
        type_=sa.Integer(),
        existing_nullable=True,
        postgresql_using='set_id::integer'
    )