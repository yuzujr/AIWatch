# AIWatch — AIGC 图片 / 视频编辑工作台

基于 **Vue 3 + Vite + Pinia + Vue Router** 与 **Flask + SQLAlchemy + Pillow** 的前后端分离 AIGC 编辑工作台。

**首页**
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/0533a547-771e-4b42-b931-1409bcf9065a" />

**新建项目**
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/f91fea25-95b9-4115-826b-3e05de4fe99d" />

**编辑区**
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/eb3a1b1f-0b7e-4fa9-baa1-6f406ac8e30c" />


## 功能范围

### 核心编辑
- 图片 / 视频项目创建、重命名、删除
- 图片 / 视频上传（PNG/JPG/WEBP、MP4/MOV/WEBM）
- 视频抽帧（占位实现，可接 ffmpeg）
- 画布选区工具：矩形框选 / 画笔涂抹（不规则区域）
- 非破坏性编辑树：分支式节点管理，支持多级回溯
- 节点切换时恢复该节点对应选区（包含涂抹轨迹）
- 前后对比滑块（Before/After）

### 编辑树管理
- 编辑结果节点删除（有子节点时阻止，保护下游工作）
- 编辑结果导出 / 下载（浏览器直接保存文件）

### 提示词系统
- 提示词历史：自动从编辑记录中提取去重，按时间倒序
- 提示词模板：保存常用提示词，一键复用，支持删除管理
- 面板折叠设计，不干扰主编辑流程

### 项目管理
- 项目列表 / 搜索 / 类型筛选
- 项目重命名（模态框编辑）
- 项目封面自动展示

## 目录结构

```
AIWatch/
├── frontend/               # Vue 3 前端
│   ├── src/
│   │   ├── api/            # HTTP 客户端 (edit, project, prompts)
│   │   ├── components/
│   │   │   ├── editor/     # 编辑器组件 (EditorShell, CanvasStage,
│   │   │   │               #   InspectorPanel, BranchComposer, NodeTreePanel...)
│   │   │   └── projects/   # 项目管理组件 (ProjectGallery, ProjectLaunchHero)
│   │   ├── composables/    # 组合式函数 (useNodeTree, useCanvasSelection, useEditorLayout)
│   │   ├── stores/         # Pinia 状态 (project, projectGraph, editorSession)
│   │   ├── styles/         # 全局样式
│   │   ├── utils/          # 工具函数 (format, coordinate, projectDeck)
│   │   └── views/          # 页面视图 (EditorViewV2, ProjectListView, ProjectCreateView)
│   └── tests/
├── backend/                # Flask 后端
│   ├── app.py              # 应用入口
│   ├── config.py           # 路径与配置
│   ├── models.py           # 数据模型 (Project, Frame, EditResult, PromptTemplate)
│   ├── utils.py            # 共享工具 (success/fail/local_path_from_url)
│   ├── init_db.py          # 数据库初始化脚本
│   ├── routes/
│   │   ├── project_routes.py  # 项目 CRUD + 上传
│   │   ├── edit_routes.py     # 编辑操作 + 下载 + 删除
│   │   └── prompt_routes.py   # 提示词历史与模板
│   ├── services/
│   │   ├── image_edit_service.py  # AI 图片编辑（当前为模拟实现）
│   │   ├── frame_service.py       # 视频抽帧
│   │   └── storage_service.py     # 文件存储
│   ├── static/             # 上传文件、输出结果、视频帧
│   ├── database/           # SQLite 数据库
│   └── tests/
└── README.md
```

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

## API 端点

### 项目管理
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/projects` | 项目列表 |
| GET | `/api/projects/<id>` | 项目详情 |
| POST | `/api/projects` | 创建项目 |
| PATCH | `/api/projects/<id>` | 重命名项目 |
| DELETE | `/api/projects/<id>` | 删除项目（级联清理文件） |
| POST | `/api/projects/<id>/upload-image` | 上传图片 |
| POST | `/api/projects/<id>/upload-video` | 上传视频（自动抽帧） |
| GET | `/api/projects/<id>/frames` | 视频帧列表 |
| GET | `/api/projects/<id>/results` | 编辑结果列表 |

### 编辑操作
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/edit/image` | 图片编辑 |
| POST | `/api/edit/frame` | 视频帧编辑 |
| GET | `/api/edit/results/<id>/download` | 下载编辑结果 |
| DELETE | `/api/edit/results/<id>` | 删除编辑节点（有子节点时返回 409） |

### 提示词
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/prompts/history?project_id=X` | 提示词历史（去重，最近 20 条） |
| GET | `/api/prompts/templates` | 模板列表 |
| POST | `/api/prompts/templates` | 创建模板 `{name, content}` |
| DELETE | `/api/prompts/templates/<id>` | 删除模板 |

### 其他
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/health` | 健康检查 |

## 数据库

SQLite + Flask-SQLAlchemy，数据库文件：`backend/database/app.db`

应用启动时自动：
- 创建 `backend/database` 目录
- 创建所有数据表（幂等，已存在则跳过）
- 通过 logging 输出调试信息（DEBUG 级别）

### 数据模型
- **Project**: 项目（name, type, cover_url, source_url, status）
- **Frame**: 视频帧（project_id, frame_index, frame_url）
- **EditResult**: 编辑结果节点（project_id, frame_id, parent_result_id, output_url, prompt, selection_json）
- **PromptTemplate**: 提示词模板（name, content）

## 选区格式

`selection` 支持两种类型：
- `type: "rect"` — 矩形选区 `{x, y, width, height}`
- `type: "brush"` — 不规则涂抹选区 `{x, y, width, height, points, brush_radius}`

## 常见报错排查

**`sqlite3.OperationalError: unable to open database file`**

优先检查：
1. `SQLALCHEMY_DATABASE_URI` 是否为绝对路径
2. 数据库父目录是否存在（本项目会自动创建）
3. 当前用户对数据库目录是否有写权限

## 说明

- 当前视频抽帧为占位实现：上传后自动生成示例帧图，可替换为 ffmpeg（`backend/services/frame_service.py`）
- AI 编辑通过 `fake_ai_edit` 模拟，可替换为真实模型或远端推理服务（`backend/services/image_edit_service.py`）
