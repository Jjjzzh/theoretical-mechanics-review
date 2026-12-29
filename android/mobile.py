"""仅对分享版的编译副本做手机适配。图、字体和 PDF 从分享版逐字节取出，全部保留在 APK 中。"""
import base64
import json
import re
from pathlib import Path
from tools import ROOT

SHARE = ROOT.parent / "dist/理论力学复习-分享版.html"
COURSE = "https://www.bilibili.com/video/BV1U6T7zeEAA/?p="

def render_assets(dest: Path):
    src = SHARE.read_text(encoding="utf-8-sig")
    dest.mkdir(parents=True, exist_ok=True)
    if "const sourceFiles=[];" not in src or "资料/" in src or "file:///" in src:
        raise ValueError("只接受无本机文件引用的单文件分享版")
    if COURSE not in src or set(re.findall(r"bilibili\.com/video/(BV[a-zA-Z0-9]+)", src)) != {"BV1U6T7zeEAA"}:
        raise ValueError("请检查配套课程编号")

    def write(name, value):
        if isinstance(value, str):
            value = value.encode("utf-8")
        (dest / name).write_bytes(value)

    def replace(old, new):
        nonlocal src
        if old not in src:
            raise ValueError("未找到分享版对应位置 " + old[:50])
        src = src.replace(old, new)

    def sub(pattern, replacement):
        nonlocal src
        src, count = re.subn(pattern, lambda m: replacement(m) if callable(replacement) else replacement, src, flags=re.M)
        if count != 1:
            raise ValueError((pattern[:55], count))

    def pdf(m):
        raw = base64.b64decode(m[1], validate=True)
        if not raw.startswith(b"%PDF-"):
            raise ValueError("缺少 A4 速记表")
        write("formula.pdf", raw)
        return "const sheetPDF=true;"

    def figures(m):
        imgs = json.loads(m[1])
        if len(imgs) != 64:
            raise ValueError(f"题图数量异常 {len(imgs)}")
        out = {}
        for name, data in imgs.items():
            if not re.fullmatch(r"h?\d+-\d+", name):
                raise ValueError(name)
            mime, encoded = data.split(",", 1)
            ext = {"data:image/png;base64": ".png", "data:image/jpeg;base64": ".jpg",
                   "data:image/webp;base64": ".webp"}[mime]
            out[name] = "figure-" + name + ext
            write(out[name], base64.b64decode(encoded, validate=True))
        return "const figures=" + json.dumps(out, separators=(",", ":")) + ";"

    fonts = []
    def font(m):
        name = "math-%02d.woff2" % len(fonts)
        write(name, base64.b64decode(m[1], validate=True))
        fonts.append(name)
        return "url(" + name + ")"

    sub(r'^const sheetPDF="([^"]+)";$', pdf)
    sub(r'^const figures=(\{.*?\});$', figures)
    src = re.sub(r"url\(data:font/woff2;base64,([A-Za-z0-9+/=]+)\)", font, src)
    if len(fonts) != 20:
        raise ValueError("数学字体数量异常")

    replace('　·　单文件版', '　·　安卓版')
    replace("请用支持 JavaScript 的浏览器打开此文件。", "请更新 Android 系统 WebView 后重新打开应用。")
    replace("浏览器未能保存进度", "本机未能保存进度")
    replace("保存在此浏览器。更换设备、移动网页或清除浏览器数据前，可以导出 JSON 文件。",
            "保存在本机。换手机、卸载或清除应用数据前，请先导出 JSON 备份。可以导入网页版的进度。")
    replace("进度保存在此浏览器", "进度保存在本机")
    replace("本浏览器中的现有进度", "本机当前进度")
    replace("请选择从本网站导出的 JSON 备份", "请用本应用或网页版导出的 JSON 备份")
    replace("按 A4 纵向、单面设计。打印时选实际大小并关闭浏览器页眉页脚。", "手机上可分节阅读，保存或打印时为一张 A4 纸。")
    replace("下载单页 PDF", "保存单页 PDF")
    replace('target="_blank"', 'target="_self"')
    replace('Object.hasOwn(views,page)', 'Object.prototype.hasOwnProperty.call(views,page)')
    replace("s.replaceAll('|',String.raw`\\vert `)", "s.split('|').join(String.raw`\\vert `)")
    replace(".replaceAll('伯','贝').replaceAll('哥氏','科氏')", ".replace(/伯/g,'贝').replace(/哥氏/g,'科氏')")
    replace("88dvh", "88vh")
    replace("94dvh", "94vh")
    replace("73dvh", "73vh")
    replace('<label class="btn import">${ic(\'upload\')}导入备份<input type="file" id="import" accept=".json,application/json"></label>',
            "${b('import-backup',ic('upload')+'导入备份')}")
    sub(r"^function exportData\(\)\{\n.*\n.*\n\}$",
        "function exportData(){Mechanics.saveProgress(JSON.stringify({format:key,state:st},null,2))}")
    replace("async function getBackup(file){", "function getBackup(file){")
    replace("if(file.size>8000000)", "if(file.length>8000000)")
    replace("JSON.parse(await file.text())", "JSON.parse(file.replace(/^\\uFEFF/,''))")
    replace(" if(e.target.id==='import')getBackup(e.target.files[0])", "")
    replace("case 'download':exportData();break;", """case 'download':exportData();break;
  case 'import-backup':Mechanics.chooseProgress();break;""")
    sub(r"^  case 'pdf':.*$", "  case 'pdf':Mechanics.saveSheet();break;")
    sub(r"^  case 'print':.*$", "  case 'print':Mechanics.printSheet();break;")
    replace("if(target.hash&&target.getAttribute('href')===location.hash)",
            """if(target.href.startsWith(vidUrl(''))){
   e.preventDefault();
   const part=Number(new URL(target.href).searchParams.get('p'));
   if(Number.isInteger(part)&&part>=1&&part<=videos.length)Mechanics.video(part);
   return
  }
  if(target.hash&&target.getAttribute('href')===location.hash)""")
    # 将脚本与 HTML 分离，以便限制页面只执行 APK 内置脚本。
    scripts = re.findall(r"<script>(.*?)</script>", src, re.S)
    if len(scripts) != 2:
        raise ValueError("分享版脚本数量异常")
    for name, code in zip(["katex.js", "review.js"], scripts):
        write(name, code)
        replace("<script>" + code + "</script>", '<script src="' + name + '"></script>')
    replace('<main class="shell" id="main" tabindex="-1"></main>',
            '<main class="shell" id="main" tabindex="-1"><p id="loading">正在打开复习资料…</p></main>')
    replace("</style>", """
html { overscroll-behavior-x: none }
body { -webkit-user-select: text; user-select: text }
nav,button,.iconbtn,.btn,.brand { -webkit-user-select: none; user-select: none }
#loading { margin: 12vh auto; text-align:center; color:var(--muted) }
.sheetwrap { position:relative }
@media screen and (max-width:865px) {
  .sheetwrap { border:1px solid var(--line); border-radius:15px; background:white }
  .sheet { width:100%; min-height:0; padding:17px; font-size:14.5px; line-height:1.72 }
  .sheet>header { display:none }
  .sheet>div { display:block }
  .sheet section { margin:0 0 22px }
  .sheet>div>div:last-child section:last-child { margin-bottom:0 }
  .sheet h3 { color:var(--main); font-size:16px; padding-bottom:6px; border-color:var(--line) }
  .sheet p { margin:6px 0; max-width:100%; position:relative; overflow-x:auto; padding-block:2px }
  .sheet .katex { font-size:1.1em }
}
@media (max-width:480px) {
  .dialogfoot { flex-wrap:wrap }
  .dialogfoot .btn { flex:1 1 auto; min-height:42px }
  .notebox { max-height:42vh }
}
</style>""")
    policy = ("default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src 'self' data:; "
              "font-src 'self'; object-src 'none'; base-uri 'none'; frame-src 'none'; "
              "connect-src 'none'; form-action 'none'")
    replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="' + policy + '">')
    write("index.html", src)
    print("已打入 64 张题图、20 个字体文件、单页 PDF 和分享版复习内容。")

if __name__ == "__main__":
    render_assets(ROOT / "build/check")

