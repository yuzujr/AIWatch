import { createRouter, createWebHistory } from 'vue-router'
import ProjectListView from '../views/ProjectListView.vue'
import ProjectCreateView from '../views/ProjectCreateView.vue'
import EditorViewV2 from '../views/EditorViewV2.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/projects' },
    { path: '/projects', component: ProjectListView },
    { path: '/projects/new', component: ProjectCreateView },
    {
      path: '/projects/:id/editor',
      component: EditorViewV2,
      props: true,
      meta: { layout: 'editor' }
    },
    { path: '/:pathMatch(.*)*', redirect: '/projects' }
  ]
})

export default router
