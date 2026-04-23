<template>
  <section class="create-layout">
    <article class="section-panel create-intro">
      <div class="hero-kicker">新建项目</div>
      <h1 class="page-title">创建新的编辑项目</h1>
      <p class="page-lead">先创建项目并上传素材，随后进入工作台继续编辑。</p>

      <div class="create-steps">
        <div class="create-step">
          <span>01</span>
          <div>
            <strong>命名项目</strong>
            <p>用一个清晰名称区分当前任务。</p>
          </div>
        </div>
        <div class="create-step">
          <span>02</span>
          <div>
            <strong>选择模式</strong>
            <p>图片适合单图编辑，视频会进入抽帧流程。</p>
          </div>
        </div>
        <div class="create-step">
          <span>03</span>
          <div>
            <strong>上传主素材</strong>
            <p>上传成功后会直接进入项目工作台。</p>
          </div>
        </div>
      </div>
    </article>

    <section class="section-panel create-form-panel">
      <div class="section-heading" style="margin-bottom: 18px;">
        <div>
          <div class="hero-kicker">基础设置</div>
          <h2>项目配置</h2>
        </div>
        <router-link to="/projects" class="secondary-btn">返回</router-link>
      </div>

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

      <div class="split-actions" style="margin-top: 8px;">
        <button class="primary-btn" :disabled="submitting" @click="submit">
          {{ submitting ? '创建中...' : '创建并进入' }}
        </button>
        <router-link to="/projects" class="secondary-btn">取消</router-link>
      </div>
    </section>
  </section>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useProjectStore } from '../stores/project'
import { uploadImage, uploadVideo } from '../api/project'

const router = useRouter()
const store = useProjectStore()
const submitting = ref(false)
const error = ref('')
const fileRef = ref(null)

const form = reactive({
  name: '',
  type: 'image'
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
    error.value = err.message
  } finally {
    submitting.value = false
  }
}
</script>
