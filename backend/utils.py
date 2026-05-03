from pathlib import Path
from urllib.parse import unquote, urlparse

from flask import jsonify

from config import BASE_DIR, STATIC_DIR


def success(data=None, message='ok'):
    return jsonify({'code': 0, 'message': message, 'data': data})


def fail(message='error', status=400):
    return jsonify({'code': 1, 'message': message, 'data': None}), status


def local_path_from_url(url: str) -> Path:
    """将 static URL 还原为本地文件路径，含路径穿越校验。"""
    relative = unquote(urlparse(url).path).lstrip('/')
    candidate = (BASE_DIR / relative).resolve()
    static_root = STATIC_DIR.resolve()
    if not candidate.is_relative_to(static_root):
        raise ValueError('文件地址非法')
    return candidate
