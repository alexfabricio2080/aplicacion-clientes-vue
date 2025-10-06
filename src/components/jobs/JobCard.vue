<template>
  <div class="job-card" @click="viewJob">
    <div class="job-header">
      <h4 class="job-name">{{ job.name }}</h4>
      <div :class="['job-status', `status-${job.status}`]"></div>
    </div>
    <p class="job-material">{{ job.material || 'Sin material' }}</p>
    <p class="job-measures">{{ job.measures || 'Sin medidas' }}</p>
    <div class="job-actions">
      <button class="btn btn-primary btn-sm" @click.stop="viewJob">
        <i class="fas fa-eye"></i> Ver
      </button>
      <button class="btn btn-warning btn-sm" @click.stop="editJob">
        <i class="fas fa-edit"></i> Editar
      </button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'JobCard',
  props: {
    job: {
      type: Object,
      required: true
    }
  },
  methods: {
    viewJob() {
      this.$emit('view-job', this.job.id)
    },
    editJob() {
      this.$emit('edit-job', this.job.id)
    }
  }
}
</script>