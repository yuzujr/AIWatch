from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / 'static'
UPLOAD_DIR = STATIC_DIR / 'uploads'
FRAME_DIR = STATIC_DIR / 'frames'
OUTPUT_DIR = STATIC_DIR / 'outputs'
DATABASE_DIR = BASE_DIR / 'database'
DATABASE_PATH = DATABASE_DIR / 'app.db'


class Config:
    SQLALCHEMY_DATABASE_URI = f"sqlite:///{DATABASE_PATH.resolve().as_posix()}"
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    MAX_CONTENT_LENGTH = 200 * 1024 * 1024
    JSON_AS_ASCII = False
