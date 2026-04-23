from __future__ import annotations

import time
from pathlib import Path
from uuid import uuid4
from werkzeug.utils import secure_filename
from config import UPLOAD_DIR, FRAME_DIR, OUTPUT_DIR


ALLOWED_IMAGE_EXTS = {'.png', '.jpg', '.jpeg', '.webp'}
ALLOWED_VIDEO_EXTS = {'.mp4', '.mov', '.webm'}


for directory in (UPLOAD_DIR, FRAME_DIR, OUTPUT_DIR):
    directory.mkdir(parents=True, exist_ok=True)


def build_static_url(kind: str, filename: str) -> str:
    return f'/static/{kind}/{filename}'


def save_upload(file_storage, project_id: int, kind: str) -> tuple[Path, str]:
    original_name = secure_filename(file_storage.filename or '')
    ext = Path(original_name).suffix.lower()
    filename = f'project_{project_id}_{int(time.time())}_{uuid4().hex[:8]}{ext}'

    if kind == 'image':
      target_dir = UPLOAD_DIR
    else:
      target_dir = UPLOAD_DIR

    target_path = target_dir / filename
    file_storage.save(target_path)
    return target_path, build_static_url('uploads', filename)


def output_path(project_id: int, frame_id: int | None = None, ext: str = '.png') -> tuple[Path, str]:
    suffix = f'{project_id}_{frame_id or "img"}_{int(time.time())}_{uuid4().hex[:8]}{ext}'
    filename = f'result_{suffix}'
    path = OUTPUT_DIR / filename
    return path, build_static_url('outputs', filename)
