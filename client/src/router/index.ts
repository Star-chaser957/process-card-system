import { createRouter, createWebHistory } from 'vue-router'
import ProcessCardList from '@/views/ProcessCardList.vue'
import ProcessCardForm from '@/views/ProcessCardForm.vue'

const routes = [
  {
    path: '/',
    name: 'List',
    component: ProcessCardList
  },
  {
    path: '/create',
    name: 'Create',
    component: ProcessCardForm
  },
  {
    path: '/edit/:id',
    name: 'Edit',
    component: ProcessCardForm
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
