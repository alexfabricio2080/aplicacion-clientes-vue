<template>
  <aside class="sidebar" :class="{ 'sidebar-collapsed': !isOpen }">
    <div class="sidebar-header">
      <div class="sidebar-logo">
        <i class="fas fa-briefcase"></i>
        Gestión de Clientes
      </div>
      <button class="sidebar-toggle" @click="toggleSidebar">
        <i class="fas fa-times"></i>
      </button>
    </div>
    <div class="sidebar-content">
      <div class="sidebar-section">
        <div class="search-box">
          <i class="fas fa-search search-icon"></i>
          <input type="text" class="search-input" v-model="searchTerm" placeholder="Buscar clientes...">
        </div>
      </div>
      
      <div class="sidebar-section">
        <h3 class="sidebar-title">
          <i class="fas fa-filter"></i>
          Filtros
        </h3>
        
        <div class="filter-group">
          <label class="filter-label">Empresa</label>
          <select class="filter-select" v-model="filters.company">
            <option value="">Todas las empresas</option>
            <option v-for="company in companies" :key="company" :value="company">{{ company }}</option>
          </select>
        </div>
        
        <div class="filter-group">
          <label class="filter-label">Estado</label>
          <select class="filter-select" v-model="filters.status">
            <option value="">Todos los estados</option>
            <option value="seguimiento">Seguimiento</option>
            <option value="cerrado">Cerrado</option>
            <option value="pendiente">Pendiente</option>
          </select>
        </div>
        
        <div class="filter-group">
          <label class="filter-label">Material</label>
          <select class="filter-select" v-model="filters.material">
            <option value="">Todos los materiales</option>
            <option v-for="material in materials" :key="material" :value="material">{{ material }}</option>
          </select>
        </div>
        
        <div class="filter-group">
          <label class="filter-label">Orden</label>
          <select class="filter-select" v-model="filters.order">
            <option value="">Más recientes</option>
            <option value="asc">A-Z</option>
            <option value="desc">Z-A</option>
          </select>
        </div>
        
        <div class="filter-actions">
          <button class="btn btn-light btn-sm" @click="clearFilters">
            <i class="fas fa-times"></i> Limpiar Filtros
          </button>
        </div>
      </div>
      
      <div class="sidebar-section">
        <h3 class="sidebar-title">
          <i class="fas fa-cog"></i>
          Acciones
        </h3>
        <div class="sidebar-actions">
          <button class="btn btn-danger" @click="createNewDatabase">
            <i class="fas fa-database"></i> Nueva BD
          </button>
          <button class="btn btn-light" @click="exportDatabase">
            <i class="fas fa-download"></i> Exportar BD
          </button>
          <button class="btn btn-light" @click="importDatabase">
            <i class="fas fa-upload"></i> Importar BD
          </button>
          <input type="file" ref="databaseFileInput" accept=".json" style="display: none;" @change="handleFileImport">
          <button class="btn btn-light" @click="openFilterModal">
            <i class="fas fa-filter"></i> Administrar Filtros
          </button>
        </div>
      </div>
    </div>
  </aside>
</template>

<script>
import { defineComponent, ref, computed, watch } from 'vue'
import { useStore } from 'vuex'

export default defineComponent({
  name: 'Sidebar',
  setup() {
    const store = useStore()
    const isOpen = ref(true)
    const searchTerm = ref('')
    const filters = ref({
      company: '',
      status: '',
      material: '',
      order: ''
    })
    
    const materials = computed(() => store.state.filters.filters.materials.map(m => m.name))
    const companies = computed(() => store.state.filters.filters.companies.map(c => c.name))
    
    const toggleSidebar = () => {
      isOpen.value = !isOpen.value
    }
    
    const clearFilters = () => {
      filters.value = {
        company: '',
        status: '',
        material: '',
        order: ''
      }
    }
    
    const createNewDatabase = () => {
      if (confirm('¿Está seguro de que desea crear una nueva base de datos? Todos los datos actuales se perderán.')) {
        localStorage.removeItem('clientManagementDatabase')
        store.dispatch('clients/fetchClients')
        store.dispatch('jobs/fetchJobs')
        store.dispatch('events/fetchEvents')
        store.dispatch('filters/fetchFilters')
      }
    }
    
    const exportDatabase = () => {
      const database = {
        clients: store.state.clients.clients,
        jobs: store.state.jobs.jobs,
        events: store.state.events.events,
        filters: store.state.filters.filters
      }
      const dataStr = JSON.stringify(database, null, 2)
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
      const exportFileDefaultName = `database_${new Date().toISOString().slice(0, 10)}.json`
      const linkElement = document.createElement('a')
      linkElement.setAttribute('href', dataUri)
      linkElement.setAttribute('download', exportFileDefaultName)
      linkElement.click()
    }
    
    const importDatabase = () => {
      document.querySelector('#databaseFileInput').click()
    }
    
    const handleFileImport = (event) => {
      const file = event.target.files[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (e) => {
          try {
            const database = JSON.parse(e.target.result)
            localStorage.setItem('clientManagementDatabase', JSON.stringify(database))
            store.dispatch('clients/fetchClients')
            store.dispatch('jobs/fetchJobs')
            store.dispatch('events/fetchEvents')
            store.dispatch('filters/fetchFilters')
          } catch (error) {
            console.error('Error al cargar el archivo de base de datos:', error)
          }
        }
        reader.readAsText(file)
      }
    }
    
    const openFilterModal = () => {
      store.commit('SET_FILTER_MODAL_OPEN', true)
    }
    
    // Emitir eventos de filtro
    watch(searchTerm, (newVal) => {
      store.commit('SET_SEARCH_TERM', newVal)
    })
    
    watch(filters, (newVal) => {
      store.commit('SET_FILTERS', newVal)
    }, { deep: true })
    
    return {
      isOpen,
      searchTerm,
      filters,
      materials,
      companies,
      toggleSidebar,
      clearFilters,
      createNewDatabase,
      exportDatabase,
      importDatabase,
      handleFileImport,
      openFilterModal
    }
  }
})
</script>