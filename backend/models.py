from datetime import datetime, timezone

from flask_sqlalchemy import SQLAlchemy


db = SQLAlchemy()


def _utcnow():
    return datetime.now(timezone.utc)


class TimestampMixin:
    created_at = db.Column(db.DateTime, default=_utcnow)
    updated_at = db.Column(db.DateTime, default=_utcnow, onupdate=_utcnow)


class Project(db.Model, TimestampMixin):
    __tablename__ = 'project'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    type = db.Column(db.String(32), nullable=False)
    cover_url = db.Column(db.String(500))
    source_url = db.Column(db.String(500))
    status = db.Column(db.String(32), default='ready')


class Frame(db.Model):
    __tablename__ = 'frame'

    id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey('project.id'), nullable=False, index=True)
    frame_index = db.Column(db.Integer, nullable=False)
    frame_url = db.Column(db.String(500), nullable=False)
    created_at = db.Column(db.DateTime, default=_utcnow)


class EditResult(db.Model):
    __tablename__ = 'edit_result'

    id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey('project.id'), nullable=False, index=True)
    frame_id = db.Column(db.Integer, db.ForeignKey('frame.id'), nullable=True)
    parent_result_id = db.Column(db.Integer, db.ForeignKey('edit_result.id'), nullable=True, index=True)
    output_url = db.Column(db.String(500), nullable=False)
    prompt = db.Column(db.Text)
    selection_json = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=_utcnow)


class PromptTemplate(db.Model):
    __tablename__ = 'prompt_template'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    content = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=_utcnow)
