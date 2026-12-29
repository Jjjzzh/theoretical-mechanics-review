"""用当前 Windows 用户的 DPAPI 保护独立的发布密钥口令，无须写入代码或命令行。"""
from ctypes import Structure, WinDLL, byref, c_uint32, c_void_p, create_string_buffer, addressof, string_at, WinError
from pathlib import Path
import os
import secrets
import subprocess
from tools import java

ALIAS = "mechanics-review"
SIGN_DIR = Path(os.environ["LOCALAPPDATA"]) / "MechanicsReview" / "signing"
STORE = SIGN_DIR / "release.p12"
PROTECTED = SIGN_DIR / "password.dpapi"
ENV_NAME = "MECHANICS_BUILD_SIGN_PASS"

class Blob(Structure):
    _fields_ = [("size", c_uint32), ("ptr", c_void_p)]

def dpapi(data, protect):
    library = WinDLL("crypt32", use_last_error=True)
    fn = library.CryptProtectData if protect else library.CryptUnprotectData
    buffer = create_string_buffer(data)
    inp = Blob(len(data), addressof(buffer))
    out = Blob()
    if not fn(byref(inp), None, None, None, None, 1, byref(out)):
        raise WinError()
    try:
        return string_at(out.ptr, out.size)
    finally:
        WinDLL("kernel32").LocalFree(c_void_p(out.ptr))

def credential(allow_new):
    SIGN_DIR.mkdir(parents=True, exist_ok=True)
    if STORE.exists() and not PROTECTED.exists():
        raise RuntimeError("签名口令文件缺失。为避免更换发布证书，已停止。")
    if PROTECTED.exists():
        password = dpapi(PROTECTED.read_bytes(), False).decode("ascii")
    elif allow_new:
        password = secrets.token_urlsafe(36)
        with PROTECTED.open("xb") as f:
            f.write(dpapi(password.encode("ascii"), True))
    else:
        raise RuntimeError("请在原 Windows 用户下使用原发布密钥，以保持覆盖安装能力。")
    env = os.environ.copy()
    env[ENV_NAME] = password
    if not STORE.exists():
        if not allow_new:
            raise RuntimeError("原发布密钥缺失，未生成替代密钥。")
        subprocess.run([java("keytool"), "-J-Duser.language=en", "-genkeypair", "-noprompt",
                        "-storetype", "PKCS12", "-alias", ALIAS, "-keyalg", "RSA",
                        "-keysize", "3072", "-validity", "12000",
                        "-dname", "CN=Mechanics Review,OU=Offline Study",
                        "-keystore", str(STORE), "-storepass:env", ENV_NAME,
                        "-keypass:env", ENV_NAME], env=env, check=True)
    return env

def sign(signer, unsigned, signed, allow_new):
    env = credential(allow_new)
    subprocess.run(signer + ["sign", "--ks", str(STORE), "--ks-key-alias", ALIAS,
                   "--ks-pass", "env:" + ENV_NAME, "--key-pass", "env:" + ENV_NAME,
                   "--min-sdk-version", "26", "--v2-signing-enabled", "true",
                   "--v3-signing-enabled", "true", "--v4-signing-enabled", "false",
                   "--out", str(signed), str(unsigned)], env=env, check=True)

