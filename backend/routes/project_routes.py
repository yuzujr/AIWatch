import os
from urllib.parse import unquote, urlparse
from flask import Blueprint, jsonify, request
from config import BASE_DIR, STATIC_DIR
from models import db, Project, Frame, EditResult
from services.frame_service import (
    FrameExtractionDependencyError,
    FrameExtractionError,
    InvalidVideoSourceError,
    clear_existing_frames,
    extract_video_frames,
    generate_demo_frames,
)
from services.storage_service import save_upload, ALLOWED_IMAGE_EXTS, ALLOWED_VIDEO_EXTS

project_bp = Blueprint('project', __name__)


def success(data=None, message='ok'):
    return jsonify({'code': 0, 'message': message, 'data': data})


def fail(message='error', status=400):
    return jsonify({'code': 1, 'message': message, 'data': None}), status


def get_project_or_404(project_id: int):
    project = db.session.get(Project, project_id)
    if not project:
        return None, fail('项目不存在', 404)
    return project, None


def local_path_from_url(url: str):
    relative = unquote(urlparse(url).path).lstrip('/')
    candidate = (BASE_DIR / relative).resolve()
    static_root = STATIC_DIR.resolve()
    if not candidate.is_relative_to(static_root):
        return None
    return candidate


def remove_project_files(project: Project) -> None:
    file_urls = set()
    for value in (project.source_url, project.cover_url):
        if value:
            file_urls.add(value)

    frames = Frame.query.filter_by(project_id=project.id).all()
    for frame in frames:
        if frame.frame_url:
            file_urls.add(frame.frame_url)

    results = EditResult.query.filter_by(project_id=project.id).all()
    for result in results:
        if result.output_url:
            file_urls.add(result.output_url)

    for url in file_urls:
        path = local_path_from_url(url)
        if path:
            path.unlink(missing_ok=True)


@project_bp.post('/api/projects')
def create_project():
    payload = request.get_json(force=True)
    name = (payload.get('name') or '').strip()
    project_type = payload.get('type')
    if not name:
        return fail('项目名称不能为空')
    if project_type not in {'image', 'video'}:
        return fail('项目类型非法')

    project = Project(name=name, type=project_type, status='ready')
    db.session.add(project)
    db.session.commit()
    return success({'id': project.id, 'name': project.name, 'type': project.type})


@project_bp.get('/api/projects')
def list_projects():
    projects = Project.query.order_by(Project.id.desc()).all()
    return success([
        {
            'id': p.id,
            'name': p.name,
            'type': p.type,
            'cover_url': p.cover_url,
            'source_url': p.source_url,
            'status': p.status,
            'created_at': p.created_at.isoformat() if p.created_at else None,
        }
        for p in projects
    ])


@project_bp.get('/api/projects/<int:project_id>')
def get_project(project_id: int):
    project, error = get_project_or_404(project_id)
    if error:
        return error

    latest_result = EditResult.query.filter_by(project_id=project_id).order_by(EditResult.id.desc()).first()
    return success({
        'id': project.id,
        'name': project.name,
        'type': project.type,
        'cover_url': project.cover_url,
        'source_url': project.source_url,
        'status': project.status,
        'latest_output_url': latest_result.output_url if latest_result else None,
    })


@project_bp.post('/api/projects/<int:project_id>/upload-image')
def upload_image(project_id: int):
    project, error = get_project_or_404(project_id)
    if error:
        return error
    if project.type != 'image':
        return fail('当前项目不是图片项目')

    file = request.files.get('file')
    if not file or not file.filename:
        return fail('未找到上传文件')

    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_IMAGE_EXTS:
        return fail('图片类型不支持')

    _, source_url = save_upload(file, project_id, 'image')
    project.source_url = source_url
    project.cover_url = source_url
    db.session.commit()
    return success({'source_url': source_url})


@project_bp.post('/api/projects/<int:project_id>/upload-video')
def upload_video(project_id: int):
    project, error = get_project_or_404(project_id)
    if error:
        return error
    if project.type != 'video':
        return fail('当前项目不是视频项目')

    file = request.files.get('file')
    if not file or not file.filename:
        return fail('未找到上传文件')

    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_VIDEO_EXTS:
        return fail('视频类型不支持')

    source_path, source_url = save_upload(file, project_id, 'video')
    project.source_url = source_url
    project.status = 'processing'
    db.session.commit()

    clear_existing_frames(project_id)
    used_demo_frames = False
    try:
        frames = extract_video_frames(project_id, source_path)
    except FrameExtractionDependencyError:
        frames = generate_demo_frames(project_id)
        used_demo_frames = True
    except InvalidVideoSourceError as exc:
        source_path.unlink(missing_ok=True)
        project.source_url = None
        project.cover_url = None
        project.status = 'failed'
        db.session.commit()
        return fail(str(exc))
    except FrameExtractionError as exc:
        project.cover_url = None
        project.status = 'failed'
        db.session.commit()
        return fail(str(exc), 500)

    project.cover_url = frames[0].frame_url if frames else None
    project.status = 'ready'
    db.session.commit()

    return success({
        'source_url': source_url,
        'frame_count': len(frames),
        'status': project.status,
        'used_demo_frames': used_demo_frames,
    })


@project_bp.get('/api/projects/<int:project_id>/frames')
def list_frames(project_id: int):
    project, error = get_project_or_404(project_id)
    if error:
        return error

    frames = Frame.query.filter_by(project_id=project.id).order_by(Frame.frame_index.asc()).all()
    return success([
        {'id': f.id, 'frame_index': f.frame_index, 'frame_url': f.frame_url}
        for f in frames
    ])


@project_bp.get('/api/projects/<int:project_id>/results')
def list_results(project_id: int):
    project, error = get_project_or_404(project_id)
    if error:
        return error

    results = EditResult.query.filter_by(project_id=project.id).order_by(EditResult.id.desc()).all()
    return success([
        {
            'id': r.id,
            'frame_id': r.frame_id,
            'parent_result_id': r.parent_result_id,
            'output_url': r.output_url,
            'prompt': r.prompt,
            'selection_json': r.selection_json,
            'created_at': r.created_at.isoformat() if r.created_at else None,
        }
        for r in results
    ])


@project_bp.delete('/api/projects/<int:project_id>')
def delete_project(project_id: int):
    project, error = get_project_or_404(project_id)
    if error:
        return error

    remove_project_files(project)
    EditResult.query.filter_by(project_id=project.id).delete()
    Frame.query.filter_by(project_id=project.id).delete()
    db.session.delete(project)
    db.session.commit()
    return success({'id': project_id}, '项目已删除')
