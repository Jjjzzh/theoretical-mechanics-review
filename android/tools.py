"""Android SDK 的最小 Windows 工具集。缓存只供本机编译使用，不会打入 APK。"""
from pathlib import Path
import hashlib
import os
import shutil
import subprocess
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent
TOOLS = ROOT / ".tools"
SDK = TOOLS / "sdk"
BT = SDK / "build-tools/36.0.0"
PLATFORM = SDK / "platforms/android-36"
JAR = PLATFORM / "android.jar"
PACKAGES = {
    "platform": ("platform-36_r02.zip", "37607369A28C5B640B3A7998868D45898EBCB777565A0E85F9ACF36F29631D2E",
                 PLATFORM, ["android.jar", "source.properties"]),
    "tools": ("build-tools_r36_windows.zip", "AA1095CB14D83E483818A748A2C06FAAEB8E601561B06A356A119A1B2CA280D3",
              BT, ["aapt2.exe", "zipalign.exe", "lib/d8.jar", "lib/apksigner.jar",
                   "core-lambda-stubs.jar", "libwinpthread-1.dll", "lib64/libwinpthread-1.dll",
                   "NOTICE.txt", "source.properties"]),
}

def prepare():
    TOOLS.mkdir(exist_ok=True)
    for cache, (name, digest, dest, keep) in PACKAGES.items():
        if all((dest / n).is_file() for n in keep):
            continue
        archive = TOOLS / (cache + ".zip")
        if not archive.is_file():
            subprocess.run(["curl.exe", "--fail", "--location", "--retry", "3",
                            "https://dl.google.com/android/repository/" + name,
                            "-o", str(archive)], check=True)
        with archive.open("rb") as src:
            hasher = hashlib.sha256()
            for buf in iter(lambda: src.read(1024 * 1024), b""):
                hasher.update(buf)
        if hasher.hexdigest().upper() != digest:
            raise RuntimeError(f"{archive.name} 校验失败，请重新下载。")
        with ZipFile(archive) as z:
            folder = z.namelist()[0].split("/")[0]
            for n in keep:
                out = dest / n
                out.parent.mkdir(parents=True, exist_ok=True)
                with z.open(folder + "/" + n) as src, out.open("wb") as dst:
                    shutil.copyfileobj(src, dst)

def java(name="java"):
    exe = name + ".exe"
    if os.getenv("JAVA_HOME"):
        path = Path(os.environ["JAVA_HOME"]) / "bin" / exe
        if path.is_file():
            return str(path)
    path = shutil.which(exe)
    if not path:
        raise RuntimeError("请将 JAVA_HOME 指向带 javac 和 keytool 的 JDK 17 或 21。")
    return path

if __name__ == "__main__":
    prepare()
    subprocess.run([str(BT / "aapt2.exe"), "version"], check=True)
    subprocess.run([java(), "-jar", str(BT / "lib/apksigner.jar"), "version"], check=True)

