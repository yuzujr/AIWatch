<template>
  <section class="page-stack page-stack--wide">
    <section class="section-panel create-page">
      <div class="section-heading create-page__header">
        <div>
          <div class="hero-kicker">Create</div>
          <h1 class="page-title">新建项目</h1>
        </div>
        <router-link to="/projects" class="secondary-btn">返回首页</router-link>
      </div>

      <div class="create-page__grid">
        <section class="create-page__form">
          <div class="form-group">
            <label>项目名称</label>
            <input v-model="form.name" placeholder="例如：冬景修复" />
          </div>

          <div class="form-group">
            <label>项目类型</label>
            <div class="type-switcher">
              <button
                class="type-chip"
                :class="{ active: form.type === 'image' }"
                @click="form.type = 'image'"
              >
                图片
              </button>
              <button
                class="type-chip"
                :class="{ active: form.type === 'video' }"
                @click="form.type = 'video'"
              >
                视频
              </button>
            </div>
          </div>

          <div class="form-group">
            <label>上传素材</label>
            <label class="upload-dropzone">
              <input type="file" :accept="acceptType" @change="handleFileChange" />
              <div class="upload-dropzone-copy">
                <strong>{{ fileRef?.name || '拖拽文件到此处或点击选择' }}</strong>
                <span class="muted">
                  {{ form.type === 'image' ? '支持 png / jpg / webp' : '建议使用 mp4 / mov / webm' }}
                </span>
              </div>
            </label>
          </div>

          <div v-if="error" class="inline-error">{{ error }}</div>

          <div class="split-actions">
            <button class="primary-btn" :disabled="submitting" @click="submit">
              {{ submitting ? '创建中...' : '创建并进入' }}
            </button>
            <router-link to="/projects" class="secondary-btn">取消</router-link>
          </div>
        </section>

        <aside class="create-page__aside">
          <article class="create-page__note">
            <div class="hero-kicker">接下来</div>
            <h2>上传后会发生什么</h2>
            <p class="workspace-project-description">
              {{ form.type === 'image' ? '图片项目会直接进入局部编辑工作台。' : '视频项目会先抽帧，再进入逐帧编辑工作台。' }}
            </p>
          </article>

          <article class="create-page__note">
            <div class="hero-kicker">模式差异</div>
            <h2>{{ form.type === 'image' ? '图片模式' : '视频模式' }}</h2>
            <p class="workspace-project-description">
              {{ form.type === 'image' ? '适合单图修复、替换、局部生成。' : '适合按帧扩展同一段视频的分支编辑。' }}
            </p>
          </article>

          <article class="create-page__note create-page__note--accent">
            <div class="hero-kicker">当前选择</div>
            <div class="create-page__selection">
              <span class="badge">{{ form.type === 'image' ? '图片项目' : '视频项目' }}</span>
              <span class="badge">{{ fileRef?.name || '未选择文件' }}</span>
            </div>
          </article>
        </aside>
      </div>
    </section>
  </section>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProjectStore } from '../stores/project'
import { uploadImage, uploadVideo } from '../api/project'

const route = useRoute()
const router = useRouter()
const store = useProjectStore()
const submitting = ref(false)
const error = ref('')
const fileRef = ref(null)

const form = reactive({
  name: '',
  type: route.query.type === 'video' ? 'video' : 'image'
})

const acceptType = computed(() => (form.type === 'image' ? 'image/*' : 'video/*'))

function handleFileChange(event) {
  fileRef.value = event.target.files?.[0] || null
}

async function submit() {
  error.value = ''

  if (!form.name.trim()) {
    error.value = '项目名称不能为空'
    return
  }

  if (!fileRef.value) {
    error.value = '请先选择素材文件'
    return
  }

  submitting.value = true

  try {
    const project = await store.create({ name: form.name, type: form.type })
    const formData = new FormData()
    formData.append('file', fileRef.value)

    if (form.type === 'image') {
      await uploadImage(project.id, formData)
    } else {
      await uploadVideo(project.id, formData)
    }

    await store.fetchProjects()
    router.push(`/projects/${project.id}/editor`)
  } catch (err) {
    error.value = err.message || '创建失败'
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.page-stack--wide {
  width: min(1480px, 100%);
  max-width: none;
}

.create-page {
  display: grid;
  gap: 24px;
}

.create-page__header {
  align-items: flex-start;
}

.create-page__grid {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(280px, 0.95fr);
  gap: 18px;
}

.create-page__form,
.create-page__aside {
  display: grid;
  align-content: start;
  gap: 16px;
}

.create-page__form {
  padding: 20px;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.03);
}

.create-page__note {
  padding: 18px;
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.03);
}

.create-page__note h2 {
  margin: 8px 0 10px;
  font-size: 22px;
}

.create-page__note--accent {
  background: linear-gradient(135deg, rgba(76, 141, 255, 0.14), rgba(255, 255, 255, 0.04));
}

.create-page__selection {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

@media (max-width: 1199px) {
  .create-page__grid {
    grid-template-columns: 1fr;
  }
}
</style>
