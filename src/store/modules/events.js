export default {
  namespaced: true,
  state: {
    events: [],
    currentEvent: null
  },
  mutations: {
    SET_EVENTS(state, events) {
      state.events = events
    },
    SET_CURRENT_EVENT(state, event) {
      state.currentEvent = event
    },
    ADD_EVENT(state, event) {
      state.events.push(event)
    },
    UPDATE_EVENT(state, updatedEvent) {
      const index = state.events.findIndex(e => e.id === updatedEvent.id)
      if (index !== -1) {
        state.events.splice(index, 1, updatedEvent)
      }
    },
    DELETE_EVENT(state, eventId) {
      state.events = state.events.filter(e => e.id !== eventId)
    }
  },
  actions: {
    fetchEvents({ commit }) {
      const savedData = localStorage.getItem('clientManagementDatabase')
      if (savedData) {
        try {
          const database = JSON.parse(savedData)
          commit('SET_EVENTS', database.events || [])
        } catch (error) {
          console.error('Error al cargar los eventos:', error)
        }
      }
    },
    saveEvent({ commit, state }, event) {
      if (event.id) {
        commit('UPDATE_EVENT', event)
      } else {
        const newEvent = {
          ...event,
          id: Date.now(),
          createdAt: new Date().toISOString()
        }
        commit('ADD_EVENT', newEvent)
      }
      // Guardar en localStorage
      const database = {
        clients: this.state.clients.clients,
        jobs: this.state.jobs.jobs,
        events: state.events,
        filters: this.state.filters.filters
      }
      localStorage.setItem('clientManagementDatabase', JSON.stringify(database))
    },
    deleteEvent({ commit, state }, eventId) {
      commit('DELETE_EVENT', eventId)
      // Guardar en localStorage
      const database = {
        clients: this.state.clients.clients,
        jobs: this.state.jobs.jobs,
        events: state.events,
        filters: this.state.filters.filters
      }
      localStorage.setItem('clientManagementDatabase', JSON.stringify(database))
    }
  },
  getters: {
    getEventsByDate: (state) => (date) => {
      return state.events.filter(event => event.date === date)
    }
  }
}