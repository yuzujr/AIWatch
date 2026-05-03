from flask import Blueprint, request

from models import db, EditResult, PromptTemplate
from utils import success, fail

prompt_bp = Blueprint('prompt', __name__)


@prompt_bp.get('/api/prompts/history')
def list_history():
    project_id = request.args.get('project_id', type=int)
    if not project_id:
        return fail('project_id 不能为空')

    results = (
        EditResult.query
        .filter_by(project_id=project_id)
        .filter(EditResult.prompt.isnot(None))
        .filter(EditResult.prompt != '')
        .order_by(EditResult.id.desc())
        .limit(50)
        .all()
    )

    seen = set()
    history = []
    for r in results:
        if r.prompt not in seen:
            seen.add(r.prompt)
            history.append({
                'id': r.id,
                'prompt': r.prompt,
                'created_at': r.created_at.isoformat() if r.created_at else None,
            })
        if len(history) >= 20:
            break

    return success(history)


@prompt_bp.get('/api/prompts/templates')
def list_templates():
    templates = PromptTemplate.query.order_by(PromptTemplate.id.desc()).all()
    return success([
        {
            'id': t.id,
            'name': t.name,
            'content': t.content,
            'created_at': t.created_at.isoformat() if t.created_at else None,
        }
        for t in templates
    ])


@prompt_bp.post('/api/prompts/templates')
def create_template():
    payload = request.get_json(force=True)
    name = (payload.get('name') or '').strip()
    content = (payload.get('content') or '').strip()

    if not name:
        return fail('模板名称不能为空')
    if not content:
        return fail('模板内容不能为空')

    template = PromptTemplate(name=name, content=content)
    db.session.add(template)
    db.session.commit()
    return success({
        'id': template.id,
        'name': template.name,
        'content': template.content,
    })


@prompt_bp.delete('/api/prompts/templates/<int:template_id>')
def delete_template(template_id: int):
    template = db.session.get(PromptTemplate, template_id)
    if not template:
        return fail('模板不存在', 404)

    db.session.delete(template)
    db.session.commit()
    return success({'id': template_id}, '模板已删除')
