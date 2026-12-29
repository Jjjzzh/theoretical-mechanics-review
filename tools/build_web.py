"""把 Pages 的本地资源合成可离线使用的单个 HTML。仅依赖 Python 标准库。"""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZipInfo
from base64 import b64encode
import json
import re

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "docs"
DIST = ROOT / "dist"
SECTIONS = ("videos", "notes", "questions", "papers", "drawings", "mock", "site")
TYPES = {".woff2": "font/woff2", ".png": "image/png", ".webp": "image/webp", ".jpeg": "image/jpeg"}

def read(path):
    return path.read_text(encoding="utf-8-sig")

def encode(path):
    return b64encode(path.read_bytes()).decode("ascii")

def data(path):
    return "data:" + TYPES[path.suffix] + ";base64," + encode(path)

def build():
    files = sorted(p for p in (SITE / "figures").iterdir() if p.suffix in TYPES)
    mapping = {p.stem: p.relative_to(SITE).as_posix() for p in files}
    declared = read(SITE / "app/resources.js").split("const figures=")[1].split(";")[0]
    if mapping != json.loads(declared):
        raise ValueError("请先同步 docs/app/resources.js 里的题图索引。")
    figures = {p.stem: data(p) for p in files}
    fonts = re.sub(r'url\(fonts/(.+?\.woff2)\) format\("woff2"\),[^}]+',
                   lambda m: "url(" + data(SITE / "vendor/fonts" / m[1]) + ') format("woff2")',
                   read(SITE / "vendor/katex.min.css"))
    offline = "const sheetPDF=" + json.dumps(encode(SITE / "review-a4.pdf")) + ";\n"
    offline += "const figures=" + json.dumps(figures, separators=(",", ":")) + ";\nconst sourceFiles=[];\n"
    js = "\n".join(read(SITE / "app" / (n + ".js")) for n in SECTIONS)
    # 单文件版不需要线上资源路径，保留与 1.0.0 安卓版一致的打包格式。
    js = js.replace("sheetPDF==='review-a4.pdf'?sheetPDF:", "")
    js = js.replace("${sheetPDF==='review-a4.pdf'?'在线版':'单文件版'}", "单文件版")
    html = read(ROOT / "tools/offline.tpl")
    html = html.replace("@styles", fonts + "\n" + read(SITE / "app/style.css"))
    html = html.replace("@license", read(SITE / "vendor/LICENSE"))
    html = html.replace("@katex", read(SITE / "vendor/katex.min.js"))
    html = html.replace("@logic", offline + js)
    if "file:///" in html or "资料/" in html or "</script" in js.lower():
        raise ValueError("检测到外部文件引用或脚本分隔符")
    DIST.mkdir(exist_ok=True)
    page = DIST / "理论力学复习-分享版.html"
    page.write_bytes(html.encode("utf8"))
    archive = DIST / "mechanics-web.zip"
    with ZipFile(archive, "w") as z:
        z.writestr(ZipInfo(page.name, (2026, 1, 1, 0, 0, 0)), page.read_bytes(), ZIP_DEFLATED, compresslevel=7)
    with ZipFile(archive) as z:
        if z.namelist() != [page.name] or z.read(page.name) != page.read_bytes():
            raise RuntimeError("ZIP 校验失败")
    print(f"{len(files)} 张题图 · {page.name} · {archive.name}")

if __name__ == "__main__":
    build()
