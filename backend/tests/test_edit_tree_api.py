import json
import unittest
from pathlib import Path
from uuid import uuid4

from PIL import Image

from app import create_app
from config import UPLOAD_DIR
from models import db, EditResult, Project
from services.storage_service import build_static_url


class EditTreeApiTestCase(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.app.config.update(TESTING=True)
        self.ctx = self.app.app_context()
        self.ctx.push()
        db.drop_all()
        db.create_all()
        self.client = self.app.test_client()

        self.project = Project(name='tree-image', type='image', status='ready')
        db.session.add(self.project)
        db.session.commit()

        self.upload_path = UPLOAD_DIR / f'tree_test_image_{uuid4().hex[:8]}.png'
        Image.new('RGB', (120, 120), (120, 130, 140)).save(self.upload_path)
        self.project.source_url = build_static_url('uploads', self.upload_path.name)
        self.project.cover_url = self.project.source_url
        db.session.commit()

    def tearDown(self):
        self.upload_path.unlink(missing_ok=True)
        db.session.remove()
        db.drop_all()
        db.engine.dispose()
        self.ctx.pop()

    def test_first_edit_creates_root_result_without_input_url(self):
        response = self.client.post('/api/edit/image', json={
            'project_id': self.project.id,
            'parent_result_id': None,
            'selection': {'x': 10, 'y': 10, 'width': 20, 'height': 20},
            'prompt': 'test'
        })
        self.assertEqual(response.status_code, 200)

        result = EditResult.query.order_by(EditResult.id.asc()).first()
        self.assertIsNotNone(result)
        self.assertIsNone(result.parent_result_id)

        list_response = self.client.get(f'/api/projects/{self.project.id}/results')
        payload = list_response.get_json()['data'][0]
        self.assertIn('parent_result_id', payload)
        self.assertNotIn('input_url', payload)

    def test_branch_edit_uses_parent_result_id(self):
        root = EditResult(
            project_id=self.project.id,
            frame_id=None,
            parent_result_id=None,
            output_url=self.project.source_url,
            prompt='root',
            selection_json=json.dumps({'x': 1, 'y': 1, 'width': 10, 'height': 10}, ensure_ascii=False),
        )
        db.session.add(root)
        db.session.commit()

        response = self.client.post('/api/edit/image', json={
            'project_id': self.project.id,
            'parent_result_id': root.id,
            'selection': {'x': 10, 'y': 10, 'width': 20, 'height': 20},
            'prompt': 'branch'
        })
        self.assertEqual(response.status_code, 200)

        child = EditResult.query.order_by(EditResult.id.desc()).first()
        self.assertEqual(child.parent_result_id, root.id)

    def test_results_endpoint_returns_full_tree_not_recent_twenty(self):
        for index in range(25):
            db.session.add(EditResult(
                project_id=self.project.id,
                frame_id=None,
                parent_result_id=None,
                output_url=self.project.source_url,
                prompt=f'node-{index}',
                selection_json=json.dumps({'x': 1, 'y': 1, 'width': 10, 'height': 10}, ensure_ascii=False),
            ))
        db.session.commit()

        response = self.client.get(f'/api/projects/{self.project.id}/results')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.get_json()['data']), 25)

    def test_brush_selection_can_create_edit_result(self):
        response = self.client.post('/api/edit/image', json={
            'project_id': self.project.id,
            'parent_result_id': None,
            'selection': {
                'type': 'brush',
                'x': 8,
                'y': 8,
                'width': 34,
                'height': 34,
                'brush_radius': 6,
                'points': [
                    {'x': 12, 'y': 12},
                    {'x': 20, 'y': 18},
                    {'x': 30, 'y': 24},
                ],
            },
            'prompt': 'blur'
        })
        self.assertEqual(response.status_code, 200)

        result = EditResult.query.order_by(EditResult.id.desc()).first()
        self.assertIsNotNone(result)
        payload = json.loads(result.selection_json)
        self.assertEqual(payload.get('type'), 'brush')
        self.assertGreaterEqual(len(payload.get('points', [])), 2)


if __name__ == '__main__':
    unittest.main()
