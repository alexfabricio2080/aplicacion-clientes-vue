export default {
  namespaced: true,
  state: {
    filters: {
      materials: [
        { id: 1, name: 'Acrílico' },
        { id: 2, name: 'Madera' },
        { id: 3, name: 'Rotulación' },
        { id: 4, name: 'Sublimación' },
        { id: 5, name: 'Impresión' }
      ],
      statuses: [
        { id: 1, name: 'seguimiento' },
        { id: 2, name: 'cerrado' },
        { id: 3, name: 'pendiente' }
      ],
      companies: []
    }
  },
  mutations: {
    SET_FILTERS(state, filters) {
      state.filters = filters
    },
    UPDATE_FILTERS(state, filters) {
      state.filters = { ...state.filters, ...filters }
    }
  },
  actions: {
    fetchFilters({ commit }) {
      const savedData = localStorage.getItem('clientManagementDatabase')
      if (savedData) {
        try {
          const database = JSON.parse(savedData)
          commit('SET_FILTERS', database.filters || {
            materials: [
              { id: 1, name: 'Acrílico' },
              { id: 2, name: 'Madera' },
              { id: 3, name: 'Rotulación' },
              { id: 4, name: 'Sublimación' },
              { id: 5, name: 'Impresión' }
            ],
            statuses: [
              { id: 1, name: 'seguimiento' },
              { id: 2, name: 'cerrado' },
              { id: 3, name: 'pendiente' }
            ],
            companies: []
          })
        } catch (error) {
          console.error('Error al cargar los filtros:', error)
        }
      }
    },
    saveFilters({ commit, state }) {
      // Guardar en localStorage
      const database = {
        clients: this.state.clients.clients,
        jobs: this.state.jobs.jobs,
        events: this.state.events.events,
        filters: state.filters
      }
      localStorage.setItem('clientManagementDatabase', JSON.stringify(database))
    }
  },
  getters: {
    materials: state => state.filters.materials.map(m => m.name),
    statuses: state => state.filters.statuses.map(s => s.name),
    companies: state => state.filters.companies.map(c => c.name)
  }
}