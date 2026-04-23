# AI 图片 / 视频编辑 Demo 骨架

基于 **Vue 3 + Vite + Pinia + Vue Router** 与 **Flask + SQLAlchemy + Pillow** 的前后端分离项目骨架。

## 功能范围
- 图片项目 / 视频项目创建
- 图片 / 视频上传
- 视频抽帧（占位实现，可接 ffmpeg）
- 图片画布矩形选区
- 视频帧列表与单帧编辑
- 聊天记录持久化
- 图片 / 帧局部编辑占位接口（`fake_ai_edit`）

## 目录
- `frontend/` Vue3 前端
- `backend/` Flask 后端

## 前端启动
```bash
cd frontend
npm install
npm run dev
```

## 后端启动
```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows 用 .venv\\Scripts\\activate
pip install -r requirements.txt
python seed.py              # 初始化数据库
python app.py
```

默认后端地址：`http://127.0.0.1:5000`

## 说明
- 当前视频抽帧实现为占位：上传视频后会自动生成几张示例帧图，便于前端流程演示。
- 真实接入时，你可以在 `backend/services/frame_service.py` 中替换为 ffmpeg 抽帧。
- AI 编辑能力当前通过 `fake_ai_edit` 模拟，可在 `backend/services/image_edit_service.py` 中替换成真实模型或远端推理服务。
