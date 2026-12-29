"""在本目录编译、签名、核验 APK，再生成仅含该 APK 的转发压缩包。"""
import hashlib
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED

from mobile import render_assets
from tools import ROOT, BT, JAR, prepare, java
from signing import sign

OUTPUT = ROOT.parent / "dist"
APK = OUTPUT / "理论力学复习.apk"
ARCHIVE = OUTPUT / "理论力学复习-安卓版.zip"
CERT = ROOT / "signer.sha256"
BUILD = ROOT / "build"
APP = Path("app/src/main")

def rel(p):
    return str(Path(p).relative_to(ROOT)) if Path(p).is_absolute() else str(p)

def run(*args, capture=False):
    cmd = [str(a) for a in args]
    return subprocess.run(cmd, check=True, stdout=subprocess.PIPE if capture else None,
                          encoding="utf-8", errors="replace").stdout

def build():
    os.chdir(ROOT)
    prepare()
    OUTPUT.mkdir(exist_ok=True)
    BUILD.mkdir(exist_ok=True)
    aapt = rel(BT / "aapt2.exe")
    align = rel(BT / "zipalign.exe")
    android = rel(JAR)
    base_java = [java(), "-Xmx320m", "-Duser.language=en", "-Dfile.encoding=UTF-8"]
    signer = base_java + ["-jar", rel(BT / "lib/apksigner.jar")]
    with tempfile.TemporaryDirectory(prefix="release-", dir=BUILD) as tmp:
        out = Path(tmp).relative_to(ROOT)
        assets = out / "assets"
        classes = out / "classes"
        classes.mkdir()
        render_assets(assets)
        run(aapt, "compile", "--dir", APP / "res", "-o", out / "res.zip")
        run(aapt, "link", "-I", android, "--manifest", APP / "AndroidManifest.xml",
            "-A", assets, "-o", out / "base.apk", out / "res.zip")
        boot = rel(BT / "core-lambda-stubs.jar") + os.pathsep + android
        run(java("javac"), "-J-Xmx256m", "-J-Duser.language=en", "-encoding", "UTF-8",
            "-source", "8", "-target", "8", "-Xlint:-options", "-g:none",
            "-bootclasspath", boot, "-d", classes, *sorted((APP / "java").rglob("*.java")))
        run(*base_java, "-cp", rel(BT / "lib/d8.jar"), "com.android.tools.r8.D8",
            "--release", "--min-api", "26", "--lib", android, "--output", out,
            *sorted(classes.rglob("*.class")))
        with ZipFile(out / "base.apk", "a", ZIP_DEFLATED) as archive:
            archive.write(out / "classes.dex", "classes.dex")
        unsigned = out / "aligned.apk"
        signed = out / "release.apk"
        run(align, "-f", "4", out / "base.apk", unsigned)
        sign(signer, unsigned, signed, not CERT.exists() and not APK.exists())
        run(align, "-c", "4", signed)
        verification = run(*signer, "verify", "--verbose", "--print-certs", signed, capture=True)
        expected = ["Verified using v2 scheme (APK Signature Scheme v2): true",
                    "Verified using v3 scheme (APK Signature Scheme v3): true"]
        if not all(x in verification for x in expected):
            raise ValueError(verification)
        sha = re.search(r"certificate SHA-256 digest: ([0-9a-fA-F]{64})", verification)[1].lower()
        if CERT.exists() and CERT.read_text("ascii").strip().lower() != sha:
            raise ValueError("签名证书与首次发布不一致。")
        if not CERT.exists():
            CERT.write_text(sha + "\n", encoding="ascii")
        info = run(aapt, "dump", "badging", signed, capture=True)
        if ("package: name='cn.mec2201a.review'" not in info or "uses-permission" in info or
                "application-debuggable" in info or "launchable-activity:" not in info):
            raise ValueError(info[:2000])
        with ZipFile(signed) as archive:
            names = archive.namelist()
            if archive.testzip() or len(set(names)) != len(names):
                raise ValueError("APK 归档错误")
            if any(n.endswith((".dpapi", ".p12", ".jks", ".keystore", ".json")) for n in names):
                raise ValueError("存在不应发布的文件")
            for file in assets.iterdir():
                if file.read_bytes() != archive.read("assets/" + file.name):
                    raise ValueError(file.name)
            if archive.read("assets/formula.pdf") != (ROOT.parent / "docs/review-a4.pdf").read_bytes():
                raise ValueError("速记表不一致")
        wrapped = out / "share.zip"
        with ZipFile(wrapped, "w", ZIP_STORED) as package:
            package.write(signed, arcname=APK.name)
        payload = signed.read_bytes()
        with ZipFile(wrapped) as package:
            if package.namelist() != [APK.name] or package.read(APK.name) != payload:
                raise ValueError("ZIP 核验失败")
        shutil.copyfile(signed, APK)
        shutil.copyfile(wrapped, ARCHIVE)
        print(info.splitlines()[0])
        print("v2 + v3 验签通过，无额外权限，资源校验通过。")
        print("签名证书 SHA-256", sha)
        print("APK SHA-256", hashlib.sha256(payload).hexdigest())
        print(APK, len(payload))
        print(ARCHIVE, ARCHIVE.stat().st_size)

if __name__ == "__main__":
    build()

