<template>
  <div class="clients-list">
    <div v-if="clients.length > 0" class="clients-grid">
      <ClientCard 
        v-for="client in clients" 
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
</template>

<script>
import { mapState } from 'vuex'
import ClientCard from './ClientCard.vue'

export default {
  name: 'ClientList',
  components: {
    ClientCard
  },
  props: {
    clients: {
      type: Array,
      default: () => []
    }
  },
  methods: {
    viewClient(clientId) {
      this.$emit('view-client', clientId)
    },
    editClient(clientId) {
      this.$emit('edit-client', clientId)
    }
  }
}
</script>