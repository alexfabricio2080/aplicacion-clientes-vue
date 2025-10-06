export default {
  namespaced: true,
  state() {
    return {
      clients: [],
      currentClient: null
    }
  },
  mutations: {
    SET_CLIENTS(state, clients) {
      state.clients = clients
    },
    SET_CURRENT_CLIENT(state, client) {
      state.currentClient = client
    },
    ADD_CLIENT(state, client) {
      state.clients.push(client)
    },
    UPDATE_CLIENT(state, updatedClient) {
      const index = state.clients.findIndex(c => c.id === updatedClient.id)
      if (index !== -1) {
        state.clients.splice(index, 1, updatedClient)
      }
    },
    DELETE_CLIENT(state, clientId) {
      state.clients = state.clients.filter(c => c.id !== clientId)
    }
  },
  actions: {
    fetchClients({ commit }) {
      const savedData = localStorage.getItem('clientManagementDatabase')
      if (savedData) {
        try {
          const database = JSON.parse(savedData)
          commit('SET_CLIENTS', database.clients || [])
        } catch (error) {
          console.error('Error al cargar los clientes:', error)
        }
      }
    },
    saveClient({ commit, state }, client) {
      if (client.id) {
        commit('UPDATE_CLIENT', client)
      } else {
        const newClient = {
          ...client,
          id: Date.now(),
          createdAt: new Date().toISOString()
        }
        commit('ADD_CLIENT', newClient)
      }
      
      // Guardar en localStorage
      const database = {
        clients: state.clients,
        jobs: this.state.jobs.jobs,
        events: this.state.events.events,
        filters: this.state.filters.filters
      }
      localStorage.setItem('clientManagementDatabase', JSON.stringify(database))
    },
    deleteClient({ commit, state }, clientId) {
      commit('DELETE_CLIENT', clientId)
      // Eliminar trabajos asociados
      this.dispatch('jobs/deleteJobsByClient', clientId)
      // Guardar en localStorage
      const database = {
        clients: state.clients,
        jobs: this.state.jobs.jobs,
        events: this.state.events.events,
        filters: this.state.filters.filters
      }
      localStorage.setItem('clientManagementDatabase', JSON.stringify(database))
    },
    setClients({ commit }, clients) {
      commit('SET_CLIENTS', clients)
    }
  },
  getters: {
    getClientById: (state) => (id) => {
      return state.clients.find(client => client.id === id)
    }
  }
}