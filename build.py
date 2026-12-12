"""Gabungkan src/ dan node-forge menjadi satu file HTML."""
import hashlib
import json
from pathlib import Path

root = Path(__file__).parent
read = lambda p: (root / p).read_text(encoding="utf-8")
html = read("src/src.html")
html = html.replace("/*FORGE*/", read("node_modules/node-forge/dist/forge.min.js"))
html = html.replace("/*CORE*/", read("src/core.js"))
# Versi = sidik isi halaman, jadi berubah otomatis setiap ada perubahan
versi = hashlib.sha256(html.encode("utf-8")).hexdigest()[:8]
(root / "index.html").write_text(html.replace("__VERSI__", versi), encoding="utf-8")
(root / "version.json").write_text(json.dumps({"v": versi}) + "\n", encoding="utf-8")
