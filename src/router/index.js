import { createRouter, createWebHistory } from 'vue-router'
import Clients from '@/views/Clients.vue'
import Calendar from '@/views/Calendar.vue'
import Reports from '@/views/Reports.vue'

const routes = [
  {
    path: '/',
    name: 'Clients',
    component: Clients
  },
  {
    path: '/calendar',
    name: 'Calendar',
    component: Calendar
  },
  {
    path: '/reports',
    name: 'Reports',
    component: Reports
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router