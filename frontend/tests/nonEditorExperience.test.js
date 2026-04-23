import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

test('buildProjectDeckModel adds a create card for sparse default home view', async () => {
  const { buildProjectDeckModel } = await import('../src/utils/projectDeck.js')

  const model = buildProjectDeckModel([
    { id: 3, name: 'video', type: 'video', created_at: '2026-04-23T04:32:00' },
    { id: 2, name: 'beluga', type: 'image', created_at: '2026-04-23T01:30:00' }
  ], { query: '', filter: 'all' })

  assert.equal(model.latestProject.id, 3)
  assert.equal(model.imageCount, 1)
  assert.equal(model.videoCount, 1)
  assert.deepEqual(
    model.items.map((item) => item.kind),
    ['project', 'project', 'create']
  )
})

test('non-editor shell removes the sidebar and old repeated view copy', async () => {
  const [appSource, listViewSource, createViewSource, launchHeroSource, gallerySource, globalCssSource] = await Promise.all([
    readFile(new URL('../src/App.vue', import.meta.url), 'utf8'),
    readFile(new URL('../src/views/ProjectListView.vue', import.meta.url), 'utf8'),
    readFile(new URL('../src/views/ProjectCreateView.vue', import.meta.url), 'utf8'),
    readFile(new URL('../src/components/projects/ProjectLaunchHero.vue', import.meta.url), 'utf8'),
    readFile(new URL('../src/components/projects/ProjectGallery.vue', import.meta.url), 'utf8'),
    readFile(new URL('../src/styles/global.css', import.meta.url), 'utf8')
  ])

  assert.doesNotMatch(appSource, /ProjectSidebar/)
  assert.match(appSource, /\.app-content--editor\s*\{[\s\S]*display:\s*block;/)
  assert.doesNotMatch(listViewSource, /项目总览/)
  assert.doesNotMatch(listViewSource, /打开最近项目/)
  assert.doesNotMatch(listViewSource, /<h2>最近项目<\/h2>/)
  assert.doesNotMatch(createViewSource, /创建新的编辑项目/)
  assert.doesNotMatch(createViewSource, /create-steps/)
  assert.doesNotMatch(createViewSource, /<span>01<\/span>/)
  assert.doesNotMatch(launchHeroSource, /非编辑页只保留一份项目内容/)
  assert.doesNotMatch(gallerySource, /上传视频后进入抽帧编辑流程。/)
  assert.doesNotMatch(gallerySource, /上传图片后直接进入局部编辑流程。/)
  assert.match(gallerySource, /\.project-gallery__grid\s*\{[^}]*justify-content:\s*start;/)
  assert.doesNotMatch(gallerySource, /\.project-gallery__grid--sparse\s*\{[^}]*1fr/)
  assert.doesNotMatch(globalCssSource, /\.project-sidebar\s*\{/)
  assert.doesNotMatch(globalCssSource, /\.sidebar-brand\s*\{/)
  assert.doesNotMatch(globalCssSource, /\.sidebar-section-heading\s*\{/)
  assert.doesNotMatch(globalCssSource, /\.sidebar-project-list\s*\{/)
  assert.doesNotMatch(globalCssSource, /\.create-steps\s*\{/)
  assert.doesNotMatch(globalCssSource, /\.create-step\s*\{/)
  assert.match(globalCssSource, /\.sidebar-filter\s*,/)
})

test('editor toolbar uses a custom frame selector without the extra label', async () => {
  const [toolbarSource, frameSelectSource] = await Promise.all([
    readFile(new URL('../src/components/editor/EditorToolbar.vue', import.meta.url), 'utf8'),
    readFile(new URL('../src/components/editor/FrameSelect.vue', import.meta.url), 'utf8')
  ])

  assert.match(toolbarSource, /import FrameSelect from '\.\/FrameSelect\.vue'/)
  assert.doesNotMatch(toolbarSource, /editor-toolbar__field-label/)
  assert.doesNotMatch(toolbarSource, /<select class="editor-toolbar__select"/)
  assert.match(frameSelectSource, /frame-select__menu/)
  assert.doesNotMatch(frameSelectSource, />帧</)
})
