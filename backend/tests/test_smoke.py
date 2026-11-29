import py_compile
from pathlib import Path

BOT = Path(__file__).resolve().parents[1] / "bot.py"

def test_bot_syntax():
    py_compile.compile(str(BOT), doraise=True)
