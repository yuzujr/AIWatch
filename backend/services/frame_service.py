from __future__ import annotations

import subprocess
from pathlib import Path
from PIL import Image, ImageDraw
from config import FRAME_DIR
from models import db, Frame
from services.storage_service import build_static_url


class FrameExtractionError(RuntimeError):
    """Base class for frame extraction failures."""


class FrameExtractionDependencyError(FrameExtractionError):
    """Raised when the local ffmpeg dependency is unavailable."""


class InvalidVideoSourceError(FrameExtractionError):
    """Raised when the uploaded file is not a decodable video."""


def generate_demo_frames(project_id: int, count: int = 5) -> list[Frame]:
    frames = []
    for index in range(count):
        filename = f'project_{project_id}_frame_{index}.png'
        path = FRAME_DIR / filename
        image = Image.new('RGB', (960, 540), (25 + index * 20, 40 + index * 18, 90 + index * 10))
        draw = ImageDraw.Draw(image)
        draw.rectangle((80 + index * 18, 90, 320 + index * 12, 360), outline=(255, 255, 255), width=6)
        draw.ellipse((430, 120 + index * 10, 700, 390 + index * 10), outline=(79, 140, 255), width=8)
        draw.text((40, 28), f'Demo Frame #{index}', fill=(255, 255, 255))
        image.save(path)
        frame = Frame(project_id=project_id, frame_index=index, frame_url=build_static_url('frames', filename))
        db.session.add(frame)
        frames.append(frame)
    db.session.commit()
    return frames


def extract_video_frames(project_id: int, video_path: Path, fps: int = 1) -> list[Frame]:
    pattern = FRAME_DIR / f'project_{project_id}_frame_%04d.png'
    command = [
        'ffmpeg',
        '-y',
        '-i',
        video_path.as_posix(),
        '-vf',
        f'fps={fps}',
        '-start_number',
        '0',
        pattern.as_posix(),
    ]
    try:
        result = subprocess.run(command, capture_output=True, text=True)
    except OSError as exc:
        raise FrameExtractionDependencyError(f'ffmpeg 调用失败: {exc}') from exc
    if result.returncode != 0:
        stderr = (result.stderr or '').lower()
        invalid_video_markers = (
            'invalid data found when processing input',
            'moov atom not found',
            'could not find codec parameters',
            'error reading header',
            'end of file',
        )
        if any(marker in stderr for marker in invalid_video_markers):
            raise InvalidVideoSourceError('视频文件无效或已损坏')
        raise FrameExtractionError(result.stderr.strip() or 'ffmpeg 抽帧失败')

    frame_paths = sorted(FRAME_DIR.glob(f'project_{project_id}_frame_*.png'))
    if not frame_paths:
        raise InvalidVideoSourceError('视频文件无效或已损坏')

    frames = []
    for index, path in enumerate(frame_paths):
        frame = Frame(
            project_id=project_id,
            frame_index=index,
            frame_url=build_static_url('frames', path.name),
        )
        db.session.add(frame)
        frames.append(frame)

    db.session.commit()
    return frames


def clear_existing_frames(project_id: int) -> None:
    Frame.query.filter_by(project_id=project_id).delete()
    for path in FRAME_DIR.glob(f'project_{project_id}_frame_*.png'):
        path.unlink(missing_ok=True)
    db.session.commit()
