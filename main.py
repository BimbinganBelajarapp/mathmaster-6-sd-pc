import webview
import os
import sys
import shutil
import json
import zipfile
import urllib.request

# ==========================================
# KONFIGURASI (Ganti USERNAME dan NAMA-REPO)
# ==========================================
APP_NAME = "MathMaster 6 SD"
INITIAL_VERSION = "6.0"
VERSION_URL = "https://raw.githubusercontent.com/BimbinganBelajarapp/mathmaster-6-sd-pc/main/version.json"

# Lokasi penyimpanan lokal di Windows (AppData/Local/MathMaster6SD)
APP_DATA_DIR = os.path.join(os.environ.get('LOCALAPPDATA', os.path.expanduser('~')), 'MathMaster6SD')
LOCAL_WWW = os.path.join(APP_DATA_DIR, 'www')
LOCAL_VER_FILE = os.path.join(APP_DATA_DIR, 'version.txt')

def get_bundled_www():
    if getattr(sys, 'frozen', False):
        return os.path.join(sys._MEIPASS, 'www')
    return os.path.join(os.path.dirname(os.path.abspath(__file__)), 'www')

def init_local_files():
    """Salin file bawaan ke folder lokal saat pertama kali dijalankan."""
    if not os.path.exists(LOCAL_WWW):
        os.makedirs(APP_DATA_DIR, exist_ok=True)
        shutil.copytree(get_bundled_www(), LOCAL_WWW)
        with open(LOCAL_VER_FILE, 'w') as f:
            f.write(INITIAL_VERSION)

def check_ota_update():
    """Cek versi terbaru di GitHub. Jika offline, langsung lewati."""
    try:
        local_ver = INITIAL_VERSION
        if os.path.exists(LOCAL_VER_FILE):
            with open(LOCAL_VER_FILE, 'r') as f:
                local_ver = f.read().strip()

        req = urllib.request.Request(VERSION_URL, headers={'Cache-Control': 'no-cache'})
        with urllib.request.urlopen(req, timeout=4) as response:
            data = json.loads(response.read().decode('utf-8'))

        remote_ver = str(data.get('version', '')).strip()
        zip_url = data.get('url', '')

        if remote_ver and zip_url and remote_ver != local_ver:
            zip_path = os.path.join(APP_DATA_DIR, 'update.zip')
            urllib.request.urlretrieve(zip_url, zip_path)

            temp_dir = os.path.join(APP_DATA_DIR, 'www_temp')
            if os.path.exists(temp_dir):
                shutil.rmtree(temp_dir)
            os.makedirs(temp_dir, exist_ok=True)

            with zipfile.ZipFile(zip_path, 'r') as zip_ref:
                zip_ref.extractall(temp_dir)

            # Ganti folder www lama dengan yang baru
            shutil.rmtree(LOCAL_WWW)
            shutil.move(temp_dir, LOCAL_WWW)

            # Simpan versi baru & hapus file zip sementara
            with open(LOCAL_VER_FILE, 'w') as f:
                f.write(remote_ver)
            os.remove(zip_path)
    except Exception:
        # Jika tidak ada internet atau gagal update, tetap jalankan versi lokal
        pass

if __name__ == '__main__':
    init_local_files()
    check_ota_update()

    index_html = os.path.join(LOCAL_WWW, 'index.html')
    webview.create_window(
        title=APP_NAME,
        url=index_html,
        width=1200,
        height=768,
        resizable=True
    )
    webview.start()
