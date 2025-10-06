<template>
  <div class="modal active">
    <div class="modal-content">
      <div class="modal-header">
        <h3 class="modal-title">{{ modalTitle }}</h3>
        <button class="modal-close" @click="close">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="modal-body">
        <div class="client-details-container">
          <div class="client-details-left">
            <div class="client-avatar-section">
              <img :src="avatarPreview" alt="Avatar del cliente" class="client-avatar-large">
              <input type="file" ref="avatarInput" accept="image/*" style="display: none;" @change="previewAvatar">
              <button v-if="!readOnly" class="btn btn-light" @click="changeAvatar">
                <i class="fas fa-camera"></i> Cambiar Foto
              </button>
            </div>
            
            <div class="client-info-section">
              <h4>Información del Cliente</h4>
              <div class="info-row">
                <span class="info-label">Nombre:</span>
                <span class="info-value">{{ displayName }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Teléfono:</span>
                <span class="info-value">{{ displayPhone }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Correo:</span>
                <span class="info-value">{{ displayEmail }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Dirección:</span>
                <span class="info-value">{{ displayAddress }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Empresa:</span>
                <span class="info-value">{{ displayCompany }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Estado:</span>
                <span class="info-value" :style="{ color: statusColor }">{{ displayStatus }}</span>
              </div>
            </div>
          </div>
          
          <div class="client-details-right">
            <div class="form-group">
              <label class="form-label">Nombre</label>
              <input type="text" class="form-control" v-model="clientData.name" :disabled="readOnly">
            </div>
            <div class="form-group">
              <label class="form-label">Teléfono</label>
              <input type="tel" class="form-control" v-model="clientData.phone" :disabled="readOnly">
            </div>
            <div class="form-group">
              <label class="form-label">Correo</label>
              <input type="email" class="form-control" v-model="clientData.email" :disabled="readOnly">
            </div>
            <div class="form-group">
              <label class="form-label">Dirección</label>
              <input type="text" class="form-control" v-model="clientData.address" :disabled="readOnly">
            </div>
            <div class="form-group">
              <label class="form-label">Empresa</label>
              <input type="text" class="form-control" v-model="clientData.company" :disabled="readOnly" list="companiesList">
              <datalist id="companiesList">
                <option v-for="company in companies" :key="company" :value="company">{{ company }}</option>
              </datalist>
            </div>
            <div class="form-group">
              <label class="form-label">Estado</label>
              <select class="form-control" v-model="clientData.status" :disabled="readOnly">
                <option value="seguimiento">Seguimiento</option>
                <option value="cerrado">Cerrado</option>
                <option value="pendiente">Pendiente</option>
              </select>
            </div>
          </div>
        </div>
        
        <div class="authorized-persons">
          <div class="card-header">
            <h4>Personas Autorizadas</h4>
            <button v-if="!readOnly" class="btn btn-primary btn-sm" @click="addAuthorizedPerson">
              <i class="fas fa-plus"></i> Agregar
            </button>
          </div>
          <div v-if="authorizedPersons.length > 0">
            <div v-for="(person, index) in authorizedPersons" :key="index" class="authorized-person">
              <div class="authorized-person-header">
                <h4 class="authorized-person-name">{{ person.name }}</h4>
                <button v-if="!readOnly" class="btn btn-danger btn-sm" @click="removeAuthorizedPerson(index)">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
              <p class="authorized-person-info"><i class="fas fa-phone"></i> {{ person.phone || 'No especificado' }}</p>
              <p class="authorized-person-info"><i class="fas fa-id-card"></i> {{ person.id || 'No especificado' }}</p>
              <div class="authorized-person-note" v-html="person.note || ''"></div>
            </div>
          </div>
          <div v-else>
            <p>No hay personas autorizadas registradas</p>
          </div>
        </div>
        
        <div class="jobs-section">
          <div class="jobs-header">
            <h4>Trabajos del Cliente</h4>
            <button v-if="!readOnly" class="btn btn-primary btn-sm" @click="addJob">
              <i class="fas fa-plus"></i> Agregar Trabajo
            </button>
          </div>
          <div v-if="jobs.length > 0" class="jobs-list">
            <div v-for="job in jobs" :key="job.id" class="job-item">
              <div class="job-header">
                <h4 class="job-name">{{ job.name }}</h4>
                <div :class="['job-status', `status-${job.status}`]"></div>
              </div>
              <p class="job-material">{{ job.material || 'Sin material' }}</p>
              <p class="job-measures">{{ job.measures || 'Sin medidas' }}</p>
              <div class="job-actions">
                <button class="btn btn-primary btn-sm" @click="viewJob(job.id)">
                  <i class="fas fa-eye"></i> Ver
                </button>
                <button v-if="!readOnly" class="btn btn-warning btn-sm" @click="editJob(job.id)">
                  <i class="fas fa-edit"></i> Editar
                </button>
              </div>
            </div>
          </div>
          <div v-else>
            <p>No hay trabajos registrados</p>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button v-if="!readOnly && clientData.id" class="btn btn-danger" @click="deleteClient">
          <i class="fas fa-trash"></i> Eliminar
        </button>
        <button class="btn btn-light" @click="close">Cancelar</button>
        <button v-if="!readOnly" class="btn btn-primary" @click="save">Guardar</button>
      </div>
    </div>
    
    <AuthorizedPersonModal 
      v-if="showAuthorizedPersonModal" 
      @save="saveAuthorizedPerson" 
      @close="closeAuthorizedPersonModal"
    />
  </div>
</template>

<script>
import { mapState, mapGetters } from 'vuex'
import AuthorizedPersonModal from './AuthorizedPersonModal.vue'

export default {
  name: 'ClientModal',
  components: {
    AuthorizedPersonModal
  },
  props: {
    client: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      clientData: {
        name: '',
        phone: '',
        email: '',
        address: '',
        company: '',
        status: 'seguimiento',
        avatar: 'https://picsum.photos/seed/avatar/150/150.jpg',
        authorizedPersons: []
      },
      avatarPreview: 'https://picsum.photos/seed/avatar/150/150.jpg',
      showAuthorizedPersonModal: false
    }
  },
  computed: {
    ...mapState('filters', ['companies']),
    ...mapGetters('jobs', ['getJobsByClient']),
    modalTitle() {
      return this.client ? (this.readOnly ? 'Detalles del Cliente' : 'Editar Cliente') : 'Agregar Cliente'
    },
    readOnly() {
      return this.client && this.client.readOnly
    },
    displayName() {
      return this.clientData.name || '-'
    },
    displayPhone() {
      return this.clientData.phone || '-'
    },
    displayEmail() {
      return this.clientData.email || '-'
    },
    displayAddress() {
      return this.clientData.address || '-'
    },
    displayCompany() {
      return this.clientData.company || '-'
    },
    displayStatus() {
      return this.clientData.status.charAt(0).toUpperCase() + this.clientData.status.slice(1)
    },
    statusColor() {
      switch (this.clientData.status) {
        case 'seguimiento': return 'var(--seguimiento-color)'
        case 'cerrado': return 'var(--cerrado-color)'
        case 'pendiente': return 'var(--pendiente-color)'
        default: return 'var(--dark-color)'
      }
    },
    authorizedPersons() {
      return this.clientData.authorizedPersons || []
    },
    jobs() {
      return this.getJobsByClient(this.clientData.id)
    }
  },
  watch: {
    client: {
      immediate: true,
      handler(newVal) {
        if (newVal) {
          this.clientData = { ...newVal }
          this.avatarPreview = newVal.avatar || 'https://picsum.photos/seed/avatar/150/150.jpg'
        } else {
          this.clientData = {
            name: '',
            phone: '',
            email: '',
            address: '',
            company: '',
            status: 'seguimiento',
            avatar: 'https://picsum.photos/seed/avatar/150/150.jpg',
            authorizedPersons: []
          }
          this.avatarPreview = 'https://picsum.photos/seed/avatar/150/150.jpg'
        }
      }
    }
  },
  methods: {
    close() {
      this.$emit('close')
    },
    save() {
      this.$emit('save', this.clientData)
    },
    deleteClient() {
      this.$emit('delete', this.clientData.id)
    },
    changeAvatar() {
      this.$refs.avatarInput.click()
    },
    previewAvatar(event) {
      const file = event.target.files[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (e) => {
          this.avatarPreview = e.target.result
          this.clientData.avatar = e.target.result
        }
        reader.readAsDataURL(file)
      }
    },
    addAuthorizedPerson() {
      this.showAuthorizedPersonModal = true
    },
    saveAuthorizedPerson(person) {
      if (!this.clientData.authorizedPersons) {
        this.clientData.authorizedPersons = []
      }
      this.clientData.authorizedPersons.push(person)
      this.showAuthorizedPersonModal = false
    },
    closeAuthorizedPersonModal() {
      this.showAuthorizedPersonModal = false
    },
    removeAuthorizedPerson(index) {
      this.clientData.authorizedPersons.splice(index, 1)
    },
    addJob() {
      this.$emit('add-job', this.clientData.id)
    },
    viewJob(jobId) {
      this.$emit('view-job', jobId)
    },
    editJob(jobId) {
      this.$emit('edit-job', jobId)
    }
  }
}
</script>