<template>
  <div>
    <div class="nav-tabs">
      <router-link 
        v-for="tab in tabs" 
        :key="tab.name" 
        :to="tab.path" 
        class="nav-tab" 
        :class="{ active: $route.name === tab.name }"
      >
        <i :class="tab.icon"></i> {{ tab.label }}
      </router-link>
    </div>

    <div class="tab-content">
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Lista de Clientes</h2>
        </div>
        <div class="card-body">
          <div v-if="filteredClients.length > 0" class="clients-grid">
            <ClientCard 
              v-for="client in filteredClients" 
              :key="client.id" 
              :client="client" 
              @view-client="viewClient"
              @edit-client="editClient"
            />
          </div>
          <div v-else class="empty-state">
            <i class="fas fa-users"></i>
            <h3 class="empty-state-title">No hay clientes registrados</h3>
            <p class="empty-state-text">Agrega tu primer cliente para comenzar</p>
          </div>
        </div>
      </div>
    </div>

    <ClientModal 
      v-if="showClientModal" 
      :client="currentClient" 
      @close="closeClientModal" 
      @save="saveClient" 
      @delete="deleteClient"
      @add-job="addJob"
      @view-job="viewJob"
      @edit-job="editJob"
    />
  </div>
</template>

<script>
import { mapState, mapGetters } from 'vuex'
import ClientCard from '@/components/clients/ClientCard.vue'
import ClientModal from '@/components/clients/ClientModal.vue'

export default {
  name: 'Clients',
  components: {
    ClientCard,
    ClientModal
  },
  data() {
    return {
      tabs: [
        { name: 'Clients', path: '/', label: 'Clientes', icon: 'fas fa-users' },
        { name: 'Calendar', path: '/calendar', label: 'Calendario', icon: 'fas fa-calendar-alt' },
        { name: 'Reports', path: '/reports', label: 'Reportes', icon: 'fas fa-chart-bar' }
      ],
      showClientModal: false,
      currentClient: null,
      filters: {
        search: '',
        company: '',
        status: '',
        material: '',
        order: ''
      }
    }
  },
  computed: {
    ...mapState('clients', ['clients']),
    ...mapGetters('jobs', ['getJobsByClient']),
    filteredClients() {
      let result = [...this.clients]
      
      // Filtro de búsqueda
      if (this.filters.search) {
        const searchLower = this.filters.search.toLowerCase()
        result = result.filter(client => 
          client.name.toLowerCase().includes(searchLower) ||
          client.phone.toLowerCase().includes(searchLower) ||
          (client.authorizedPersons && client.authorizedPersons.some(person => 
            person.id && person.id.toLowerCase().includes(searchLower)
          ))
        )
      }
      
      // Filtro de empresa
      if (this.filters.company) {
        result = result.filter(client => client.company === this.filters.company)
      }
      
      // Filtro de estado
      if (this.filters.status) {
        result = result.filter(client => client.status === this.filters.status)
      }
      
      // Filtro de material (basado en trabajos)
      if (this.filters.material) {
        result = result.filter(client => {
          const clientJobs = this.getJobsByClient(client.id)
          return clientJobs.some(job => job.material === this.filters.material)
        })
      }
      
      // Ordenamiento
      if (this.filters.order === 'asc') {
        result.sort((a, b) => a.name.localeCompare(b.name))
      } else if (this.filters.order === 'desc') {
        result.sort((a, b) => b.name.localeCompare(a.name))
      } else {
        result.sort((a, b) => new Date(b.lastUpdated || b.createdAt) - new Date(a.lastUpdated || a.createdAt))
      }
      
      return result
    }
  },
  methods: {
    addClient() {
      this.currentClient = null
      this.showClientModal = true
    },
    viewClient(clientId) {
      const client = this.clients.find(c => c.id === clientId)
      if (client) {
        this.currentClient = { ...client, readOnly: true }
        this.showClientModal = true
      }
    },
    editClient(clientId) {
      const client = this.clients.find(c => c.id === clientId)
      if (client) {
        this.currentClient = { ...client, readOnly: false }
        this.showClientModal = true
      }
    },
    closeClientModal() {
      this.showClientModal = false
      this.currentClient = null
    },
    saveClient(clientData) {
      this.$store.dispatch('clients/saveClient', clientData)
      this.closeClientModal()
    },
    deleteClient(clientId) {
      if (confirm('¿Está seguro de que desea eliminar este cliente? Todos los trabajos asociados también serán eliminados.')) {
        this.$store.dispatch('clients/deleteClient', clientId)
        this.closeClientModal()
      }
    },
    addJob(clientId) {
      this.$router.push({ name: 'Clients', query: { addJob: clientId } })
    },
    viewJob(jobId) {
      this.$router.push({ name: 'Clients', query: { viewJob: jobId } })
    },
    editJob(jobId) {
      this.$router.push({ name: 'Clients', query: { editJob: jobId } })
    }
  },
  created() {
    this.$store.dispatch('clients/fetchClients')
  },
  mounted() {
    // Escuchar eventos del sidebar
    this.$root.$on('search', (term) => {
      this.filters.search = term
    })
    
    this.$root.$on('filter', (filters) => {
      this.filters = { ...this.filters, ...filters }
    })
    
    // Escuchar eventos del header
    this.$root.$on('add-client', () => {
      this.addClient()
    })
    
    // Manejar parámetros de la URL
    if (this.$route.query.addJob) {
      this.currentClient = { id: parseInt(this.$route.query.addJob) }
      this.showClientModal = true
    }
  }
}
</script>