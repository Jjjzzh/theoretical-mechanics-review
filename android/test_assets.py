from pathlib import Path
from zipfile import ZipFile
import re

root = Path(__file__).resolve().parent
with ZipFile(root.parent / "dist/理论力学复习.apk") as archive:
    names = [n for n in archive.namelist() if n.startswith("assets/")]
    assert len(names) == 88
    for n in names:
        assert re.fullmatch(r"assets/[\w.-]+", n)
        archive.extract(n, root / "build/verify")
    assert archive.read("assets/formula.pdf") == (root.parent / "docs/review-a4.pdf").read_bytes()
print("已从 APK 提取 88 个资源并对比内嵌 PDF。")

