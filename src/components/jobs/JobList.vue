<template>
  <div class="jobs-list">
    <div v-if="jobs.length > 0" class="jobs-grid">
      <JobCard 
        v-for="job in jobs" 
        :key="job.id" 
        :job="job" 
        @view-job="viewJob"
        @edit-job="editJob"
      />
    </div>
    <div v-else class="empty-state">
      <i class="fas fa-briefcase"></i>
      <h3 class="empty-state-title">No hay trabajos registrados</h3>
      <p class="empty-state-text">Agrega tu primer trabajo para comenzar</p>
    </div>
  </div>
</template>

<script>
import JobCard from './JobCard.vue'

export default {
  name: 'JobList',
  components: {
    JobCard
  },
  props: {
    jobs: {
      type: Array,
      default: () => []
    }
  },
  methods: {
    viewJob(jobId) {
      this.$emit('view-job', jobId)
    },
    editJob(jobId) {
      this.$emit('edit-job', jobId)
    }
  }
}
</script>