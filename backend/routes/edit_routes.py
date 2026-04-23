import json
from pathlib import Path
from urllib.parse import unquote, urlparse
from flask import Blueprint, jsonify, request
from config import BASE_DIR, STATIC_DIR
from models import db, Project, Frame, EditResult
from services.image_edit_service import fake_ai_edit

edit_bp = Blueprint('edit', __name__)


def success(data=None, message='ok'):
    return jsonify({'code': 0, 'message': message, 'data': data})


def fail(message='error', status=400):
    return jsonify({'code': 1, 'message': message, 'data': None}), status


def local_path_from_url(url: str) -> Path:
    relative = unquote(urlparse(url).path).lstrip('/')
    candidate = (BASE_DIR / relative).resolve()
    static_root = STATIC_DIR.resolve()
    if not candidate.is_relative_to(static_root):
        raise ValueError('图片地址非法')
    return candidate


def resolve_image_source_url(project: Project, parent_result_id: int | None) -> str:
    if parent_result_id is None:
        if not project.source_url:
            raise ValueError('项目原图不存在')
        return project.source_url

    parent = db.session.get(EditResult, parent_result_id)
    if not parent or parent.project_id != project.id or parent.frame_id is not None:
        raise ValueError('父节点不属于当前图片项目')
    return parent.output_url


def resolve_frame_source_url(project: Project, frame: Frame, parent_result_id: int | None) -> str:
    if parent_result_id is None:
        return frame.frame_url

    parent = db.session.get(EditResult, parent_result_id)
    if not parent or parent.project_id != project.id or parent.frame_id != frame.id:
        raise ValueError('父节点不属于当前视频帧')
    return parent.output_url


@edit_bp.post('/api/edit/image')
def edit_image():
    payload = request.get_json(force=True)
    project_id = payload.get('project_id')
    parent_result_id = payload.get('parent_result_id')
    selection = payload.get('selection') or {}
    prompt = (payload.get('prompt') or '').strip()

    project = db.session.get(Project, project_id)
    if not project:
        return fail('项目不存在', 404)
    if project.type != 'image':
        return fail('当前项目不是图片项目')
    if not prompt:
        return fail('prompt 不能为空')

    try:
        source_url = resolve_image_source_url(project, parent_result_id)
        input_path = local_path_from_url(source_url)
    except ValueError as exc:
        return fail(str(exc))
    if not input_path.exists():
        return fail('源图片不存在', 404)

    try:
        output_url = fake_ai_edit(input_path, selection, prompt, project_id)
    except ValueError as exc:
        return fail(str(exc))

    result = EditResult(
        project_id=project_id,
        frame_id=None,
        parent_result_id=parent_result_id,
        output_url=output_url,
        prompt=prompt,
        selection_json=json.dumps(selection, ensure_ascii=False),
    )
    db.session.add(result)
    db.session.commit()
    return success({
        'id': result.id,
        'parent_result_id': result.parent_result_id,
        'output_url': output_url,
    })


@edit_bp.post('/api/edit/frame')
def edit_frame():
    payload = request.get_json(force=True)
    project_id = payload.get('project_id')
    frame_id = payload.get('frame_id')
    parent_result_id = payload.get('parent_result_id')
    selection = payload.get('selection') or {}
    prompt = (payload.get('prompt') or '').strip()

    project = db.session.get(Project, project_id)
    frame = db.session.get(Frame, frame_id)
    if not project:
        return fail('项目不存在', 404)
    if project.type != 'video':
        return fail('当前项目不是视频项目')
    if not frame:
        return fail('帧不存在', 404)
    if frame.project_id != project_id:
        return fail('帧不属于当前项目')
    if not prompt:
        return fail('prompt 不能为空')

    try:
        source_url = resolve_frame_source_url(project, frame, parent_result_id)
        input_path = local_path_from_url(source_url)
    except ValueError as exc:
        return fail(str(exc))
    if not input_path.exists():
        return fail('源帧不存在', 404)

    try:
        output_url = fake_ai_edit(input_path, selection, prompt, project_id, frame_id=frame_id)
    except ValueError as exc:
        return fail(str(exc))

    result = EditResult(
        project_id=project_id,
        frame_id=frame_id,
        parent_result_id=parent_result_id,
        output_url=output_url,
        prompt=prompt,
        selection_json=json.dumps(selection, ensure_ascii=False),
    )
    db.session.add(result)
    db.session.commit()
    return success({
        'id': result.id,
        'parent_result_id': result.parent_result_id,
        'output_url': output_url,
    })
