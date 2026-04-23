from flask import Flask, jsonify
from flask_cors import CORS
from sqlalchemy import inspect, text
from config import Config
from models import db
from routes.project_routes import project_bp
from routes.edit_routes import edit_bp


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

    CORS(app)
    db.init_app(app)

    app.register_blueprint(project_bp)
    app.register_blueprint(edit_bp)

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
