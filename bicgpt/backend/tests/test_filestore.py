from app.store import filestore
from app.store.db import SessionRow, get_session, init_db


def test_save_and_fetch_file():
    init_db()
    with get_session() as s:
        s.add(SessionRow(id="sess1", title="t"))
        s.commit()

    row = filestore.save_bytes("sess1", "hello.txt", b"hello world")
    assert row.id
    assert row.size == len(b"hello world")
    assert row.mime == "text/plain"

    fetched = filestore.get_file(row.id)
    assert fetched is not None
    assert fetched.name == "hello.txt"
