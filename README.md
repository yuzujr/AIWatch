# AI 图片 / 视频编辑 Demo 骨架

基于 **Vue 3 + Vite + Pinia + Vue Router** 与 **Flask + SQLAlchemy + Pillow** 的前后端分离项目骨架。

## 功能范围
- 图片项目 / 视频项目创建
- 图片 / 视频上传
- 视频抽帧（占位实现，可接 ffmpeg）
- 图片画布选区工具：
  - 矩形框选
  - 画笔涂抹（不规则区域）
- 视频帧列表与单帧编辑
- 聊天记录持久化
- 图片 / 帧局部编辑占位接口（`fake_ai_edit`）
- 节点切换时恢复该节点对应选区（包含涂抹轨迹）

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
python init_db.py           # 初始化数据库
python app.py
```

默认后端地址：`http://127.0.0.1:5000`

## 数据库（SQLite + Flask-SQLAlchemy）

后端已改为使用 `pathlib` + 绝对路径，数据库文件固定为：
- `backend/database/app.db`

应用启动时会自动执行：
- `mkdir(parents=True, exist_ok=True)` 创建 `backend/database` 目录
- 打印数据库调试信息（最终 URI、目录是否存在、路径是否正确）

`SQLALCHEMY_DATABASE_URI` 实际格式为：
- `sqlite:////absolute/path/to/backend/database/app.db`

说明：
- 这是标准 SQLite 绝对路径写法（4 个 `/`，其中前 3 个属于协议，最后 1 个是绝对路径开头）。
- 不依赖当前工作目录，避免 `python init_db.py` 与 `python app.py` 在不同 cwd 下指向不同文件。

## 常见报错排查

当出现：
- `sqlite3.OperationalError: unable to open database file`

优先检查：
1. `SQLALCHEMY_DATABASE_URI` 是否为绝对路径
2. 数据库父目录是否存在（本项目会自动创建）
3. 当前用户对数据库目录是否有写权限
4. 路径是否写到了错误目录（如误把 `database` 和 `instance` 混用）

## 如何确认 SQLite 本身是否正常

进入 `backend` 目录后执行：

```bash
python - << 'PY'
import sqlite3
from pathlib import Path

p = Path('database') / 'sqlite_self_test.db'
p.parent.mkdir(parents=True, exist_ok=True)
conn = sqlite3.connect(p)
conn.execute('CREATE TABLE IF NOT EXISTS t (id INTEGER PRIMARY KEY, name TEXT)')
conn.execute("INSERT INTO t(name) VALUES ('ok')")
conn.commit()
rows = conn.execute('SELECT COUNT(*) FROM t').fetchone()
conn.close()
print('sqlite3 self test ok, rows =', rows[0], 'path =', p.resolve())
PY
```

如果该脚本成功，说明 sqlite3 模块和文件系统写入都正常，问题通常在 Flask 配置路径或目录权限。

## 说明
- 当前视频抽帧实现为占位：上传视频后会自动生成几张示例帧图，便于前端流程演示。
- 真实接入时，你可以在 `backend/services/frame_service.py` 中替换为 ffmpeg 抽帧。
- AI 编辑能力当前通过 `fake_ai_edit` 模拟，可在 `backend/services/image_edit_service.py` 中替换成真实模型或远端推理服务。
- `selection` 支持两种类型：
  - `type: "rect"`：规则矩形选区（`x/y/width/height`）
  - `type: "brush"`：不规则涂抹选区（`x/y/width/height` + `points` + `brush_radius`）
