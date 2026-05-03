import logging

from flask import Flask, jsonify
from flask_cors import CORS
from sqlalchemy import inspect, text
from config import Config, BASE_DIR, DATABASE_DIR, DATABASE_PATH
from models import db
from routes.project_routes import project_bp
from routes.edit_routes import edit_bp
from routes.prompt_routes import prompt_bp

logger = logging.getLogger(__name__)


def ensure_edit_result_schema() -> None:
    inspector = inspect(db.engine)
    existing_tables = set(inspector.get_table_names())
    if 'edit_result' not in existing_tables:
        return

    columns = {item['name'] for item in inspector.get_columns('edit_result')}
    if 'parent_result_id' not in columns:
        db.session.execute(text('ALTER TABLE edit_result ADD COLUMN parent_result_id INTEGER'))
        db.session.commit()


def create_app() -> Flask:
    app = Flask(__name__, static_folder='static', static_url_path='/static')
    app.config.from_object(Config)

    # 统一用 pathlib 构建并确保目录存在（避免 sqlite 无法创建文件）
    DATABASE_DIR.mkdir(parents=True, exist_ok=True)

    sqlite_uri = f"sqlite:///{DATABASE_PATH.resolve().as_posix()}"
    app.config['SQLALCHEMY_DATABASE_URI'] = sqlite_uri

    # 调试信息：确认最终数据库路径和目录权限
    logger.debug(f"BASE_DIR={BASE_DIR}")
    logger.debug(f"DATABASE_DIR={DATABASE_DIR.resolve()}")
    logger.debug(f"DATABASE_PATH={DATABASE_PATH.resolve()}")
    logger.debug(f"SQLALCHEMY_DATABASE_URI={app.config['SQLALCHEMY_DATABASE_URI']}")
    logger.debug(f"DATABASE_DIR_EXISTS={DATABASE_DIR.exists()}")
    logger.debug(f"DATABASE_DIR_IS_DIR={DATABASE_DIR.is_dir()}")

    CORS(app)
    db.init_app(app)

    app.register_blueprint(project_bp)
    app.register_blueprint(edit_bp)
    app.register_blueprint(prompt_bp)

    with app.app_context():
        db.create_all()
        ensure_edit_result_schema()

    @app.get('/api/health')
    def health_check():
        return jsonify({'code': 0, 'message': 'ok', 'data': {'status': 'healthy'}})

    @app.errorhandler(404)
    def handle_not_found(_):
        return jsonify({'code': 1, 'message': 'not found', 'data': None}), 404

    @app.errorhandler(Exception)
    def handle_exception(error):
        return jsonify({'code': 1, 'message': str(error), 'data': None}), 500

    return app


app = create_app()

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(host='127.0.0.1', port=5000, debug=True)
