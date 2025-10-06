<template>
  <div id="app">
    <Sidebar />
    <div class="main-content" :class="{ 'sidebar-collapsed': !sidebarOpen }">
      <Header />
      <router-view />
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, provide } from 'vue'
import Sidebar from '@/components/common/Sidebar.vue'
import Header from '@/components/common/Header.vue'

export default defineComponent({
  name: 'App',
  components: {
    Sidebar,
    Header
  },
  setup() {
    const sidebarOpen = ref(true)
    
    const toggleSidebar = () => {
      sidebarOpen.value = !sidebarOpen.value
    }
    
    provide('toggleSidebar', toggleSidebar)
    
    return {
      sidebarOpen,
      toggleSidebar
    }
  }
})
</script>