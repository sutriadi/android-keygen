"""Gabungkan src/ dan node-forge menjadi satu file HTML."""
from pathlib import Path

root = Path(__file__).parent
read = lambda p: (root / p).read_text(encoding="utf-8")
html = read("src/src.html")
html = html.replace("/*FORGE*/", read("node_modules/node-forge/dist/forge.min.js"))
html = html.replace("/*CORE*/", read("src/core.js"))
(root / "keystore-maker.html").write_text(html, encoding="utf-8")
