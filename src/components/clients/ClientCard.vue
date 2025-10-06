<template>
  <div class="client-card" @click="viewClient">
    <div class="client-actions">
      <button class="btn btn-primary btn-sm" @click.stop="editClient" title="Editar">
        <i class="fas fa-edit"></i>
      </button>
    </div>
    <div class="client-header">
      <img :src="client.avatar || 'https://picsum.photos/seed/avatar/150/150.jpg'" :alt="client.name" class="client-avatar">
      <div :class="['client-status', `status-${client.status}`]"></div>
    </div>
    <div class="client-body">
      <h3 class="client-name">{{ client.name }}</h3>
      <p class="client-company">{{ client.company || 'Sin empresa' }}</p>
      <p class="client-info"><i class="fas fa-phone"></i> {{ client.phone || 'No especificado' }}</p>
      <p class="client-info"><i class="fas fa-envelope"></i> {{ client.email || 'No especificado' }}</p>
      <div style="display: flex; gap: 5px; margin-top: 10px;">
        <span class="client-jobs-count">{{ jobsCount }} trabajo{{ jobsCount !== 1 ? 's' : '' }}</span>
        <span :class="['client-status-text', `status-text-${client.status}`]">{{ client.status.charAt(0).toUpperCase() + client.status.slice(1) }}</span>
      </div>
      <div v-if="previewFiles.length > 0" class="job-files-preview">
        <div v-for="(file, index) in previewFiles" :key="index" class="file-preview">
          <img v-if="file.type.startsWith('image/')" :src="file.thumbnail || file.url" alt="Archivo" loading="lazy">
          <div v-else-if="file.type.startsWith('video/')" class="video-thumbnail">
            <img v-if="file.thumbnail" :src="file.thumbnail" alt="Video" loading="lazy">
            <i v-else class="fas fa-video"></i>
          </div>
          <div v-else-if="file.type === 'application/pdf'" class="pdf-thumbnail">
            <i class="fas fa-file-pdf" style="color: #ff0000;"></i>
          </div>
          <div v-else class="file-thumbnail">
            <i class="fas fa-file"></i>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'

export default {
  name: 'ClientCard',
  props: {
    client: {
      type: Object,
      required: true
    }
  },
  computed: {
    ...mapGetters('jobs', ['getJobsByClient']),
    jobsCount() {
      return this.getJobsByClient(this.client.id).length
    },
    previewFiles() {
      const clientJobs = this.getJobsByClient(this.client.id)
      const jobFiles = []
      
      clientJobs.forEach(job => {
        if (job.files && job.files.length > 0) {
          job.files.forEach(file => {
            jobFiles.push(file)
          })
        }
      })
      
      return jobFiles.slice(0, 4)
    }
  },
  methods: {
    viewClient() {
      this.$emit('view-client', this.client.id)
    },
    editClient() {
      this.$emit('edit-client', this.client.id)
    }
  }
}
</script>