export default {
  namespaced: true,
  state: {
    jobs: [],
    currentJob: null
  },
  mutations: {
    SET_JOBS(state, jobs) {
      state.jobs = jobs
    },
    SET_CURRENT_JOB(state, job) {
      state.currentJob = job
    },
    ADD_JOB(state, job) {
      state.jobs.push(job)
    },
    UPDATE_JOB(state, updatedJob) {
      const index = state.jobs.findIndex(j => j.id === updatedJob.id)
      if (index !== -1) {
        state.jobs.splice(index, 1, updatedJob)
      }
    },
    DELETE_JOB(state, jobId) {
      state.jobs = state.jobs.filter(j => j.id !== jobId)
    }
  },
  actions: {
    fetchJobs({ commit }) {
      const savedData = localStorage.getItem('clientManagementDatabase')
      if (savedData) {
        try {
          const database = JSON.parse(savedData)
          commit('SET_JOBS', database.jobs || [])
        } catch (error) {
          console.error('Error al cargar los trabajos:', error)
        }
      }
    },
    saveJob({ commit, state }, job) {
      if (job.id) {
        commit('UPDATE_JOB', job)
      } else {
        const newJob = {
          ...job,
          id: Date.now(),
          createdAt: new Date().toISOString()
        }
        commit('ADD_JOB', newJob)
      }
      // Actualizar estado del cliente
      this.dispatch('clients/updateClientStatusFromJobs', job.clientId)
      // Guardar en localStorage
      const database = {
        clients: this.state.clients.clients,
        jobs: state.jobs,
        events: this.state.events.events,
        filters: this.state.filters.filters
      }
      localStorage.setItem('clientManagementDatabase', JSON.stringify(database))
    },
    deleteJob({ commit, state }, jobId) {
      const job = state.jobs.find(j => j.id === jobId)
      if (job) {
        commit('DELETE_JOB', jobId)
        // Actualizar estado del cliente
        this.dispatch('clients/updateClientStatusFromJobs', job.clientId)
        // Guardar en localStorage
        const database = {
          clients: this.state.clients.clients,
          jobs: state.jobs,
          events: this.state.events.events,
          filters: this.state.filters.filters
        }
        localStorage.setItem('clientManagementDatabase', JSON.stringify(database))
      }
    },
    deleteJobsByClient({ commit, state }, clientId) {
      commit('SET_JOBS', state.jobs.filter(job => job.clientId !== clientId))
    }
  },
  getters: {
    getJobsByClient: (state) => (clientId) => {
      return state.jobs.filter(job => job.clientId === clientId)
    },
    getJobById: (state) => (id) => {
      return state.jobs.find(job => job.id === id)
    }
  }
}