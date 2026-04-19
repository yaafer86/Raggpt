import os
import sys
from pathlib import Path

# Point stores at a temp dir and ensure `app` package is importable.
_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(_ROOT))

os.environ.setdefault("BICGPT_DB_PATH", str(_ROOT / ".pytest_data" / "bicgpt.db"))
os.environ.setdefault("BICGPT_FILES_ROOT", str(_ROOT / ".pytest_data" / "files"))
