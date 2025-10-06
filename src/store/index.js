import { createStore } from 'vuex'
import clients from './modules/clients'
import jobs from './modules/jobs'
import events from './modules/events'
import filters from './modules/filters'
import sync from './modules/sync'

export default createStore({
  modules: {
    clients,
    jobs,
    events,
    filters,
    sync
  }
})