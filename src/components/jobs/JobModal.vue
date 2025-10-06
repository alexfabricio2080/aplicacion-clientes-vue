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
        <div class="form-group">
          <label class="form-label">Nombre del Producto/Trabajo</label>
          <input type="text" class="form-control" v-model="jobData.name">
        </div>
        <div class="form-group">
          <label class="form-label">Material</label>
          <select class="form-control" v-model="jobData.material">
            <option value="">Seleccionar material</option>
            <option v-for="material in materials" :key="material" :value="material">{{ material }}</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Medidas</label>
          <input type="text" class="form-control" v-model="jobData.measures">
        </div>
        <div class="form-group">
          <label class="form-label">Estado</label>
          <select class="form-control" v-model="jobData.status">
            <option value="seguimiento">Seguimiento</option>
            <option value="cerrado">Cerrado</option>
            <option value="pendiente">Pendiente</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Detalles</label>
          <div class="rich-editor">
            <div class="editor-toolbar">
              <button class="editor-btn" @click="execCommand('bold')"><i class="fas fa-bold"></i></button>
              <button class="editor-btn" @click="execCommand('italic')"><i class="fas fa-italic"></i></button>
              <button class="editor-btn" @click="execCommand('underline')"><i class="fas fa-underline"></i></button>
              <button class="editor-btn" @click="execCommand('insertUnorderedList')"><i class="fas fa-list-ul"></i></button>
              <button class="editor-btn" @click="execCommand('insertOrderedList')"><i class="fas fa-list-ol"></i></button>
            </div>
            <div class="editor-content" contenteditable="true" v-html="jobData.details" @input="updateDetails"></div>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Notas de Seguimiento</label>
          <div class="rich-editor">
            <div class="editor-toolbar">
              <button class="editor-btn" @click="execCommand('bold')"><i class="fas fa-bold"></i></button>
              <button class="editor-btn" @click="execCommand('italic')"><i class="fas fa-italic"></i></button>
              <button class="editor-btn" @click="execCommand('underline')"><i class="fas fa-underline"></i></button>
              <button class="editor-btn" @click="execCommand('insertUnorderedList')"><i class="fas fa-list-ul"></i></button>
              <button class="editor-btn" @click="execCommand('insertOrderedList')"><i class="fas fa-list-ol"></i></button>
            </div>
            <div class="editor-content" contenteditable="true" v-html="jobData.followUpNotes" @input="updateFollowUpNotes"></div>
          </div>
        </div>
        
        <div class="files-section">
          <div class="card-header">
            <h4>Archivos</h4>
            <button class="btn btn-primary btn-sm" @click="selectFiles">
              <i class="fas fa-plus"></i> Agregar Archivo
            </button>
            <input type="file" ref="fileInput" accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx" multiple style="display: none;" @change="handleFileSelect">
          </div>
          <div class="form-group">
            <label class="form-label">Agregar Archivo por URL</label>
            <div style="display: flex; gap: 10px;">
              <input type="text" class="form-control" v-model="fileUrl" placeholder="https://ejemplo.com/archivo.jpg">
              <select class="form-control" v-model="fileType" style="width: auto;">
                <option value="image">Imagen</option>
                <option value="video">Video</option>
                <option value="pdf">PDF</option>
                <option value="document">Documento</option>
              </select>
              <button class="btn btn-primary" @click="addFileByUrl">
                <i class="fas fa-plus"></i> Agregar
              </button>
            </div>
          </div>
          <div v-if="files.length > 0" class="files-grid">
            <div v-for="(file, index) in files" :key="index" class="file-item" @click="openLightbox(index)">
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
              <button class="file-remove" @click.stop="removeFile(index)">
                <i class="fas fa-times"></i>
              </button>
            </div>
          </div>
          <div v-else>
            <p>No hay archivos adjuntos</p>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-light" @click="close">Cancelar</button>
        <button class="btn btn-primary" @click="save">Guardar</button>
      </div>
    </div>
    
    <Lightbox 
      v-if="showLightbox" 
      :files="files" 
      :initialIndex="lightboxIndex" 
      @close="closeLightbox"
    />
  </div>
</template>

<script>
import { mapState } from 'vuex'
import Lightbox from '../common/Lightbox.vue'

export default {
  name: 'JobModal',
  components: {
    Lightbox
  },
  props: {
    job: {
      type: Object,
      default: null
    },
    clientId: {
      type: Number,
      default: null
    }
  },
  data() {
    return {
      jobData: {
        name: '',
        material: '',
        measures: '',
        status: 'seguimiento',
        details: '',
        followUpNotes: '',
        files: []
      },
      files: [],
      showLightbox: false,
      lightboxIndex: 0,
      fileUrl: '',
      fileType: 'image'
    }
  },
  computed: {
    ...mapState('filters', ['materials']),
    modalTitle() {
      return this.job ? 'Editar Trabajo' : 'Agregar Trabajo'
    }
  },
  watch: {
    job: {
      immediate: true,
      handler(newVal) {
        if (newVal) {
          this.jobData = { ...newVal }
          this.files = [...newVal.files]
        } else {
          this.jobData = {
            name: '',
            material: '',
            measures: '',
            status: 'seguimiento',
            details: '',
            followUpNotes: '',
            files: []
          }
          this.files = []
        }
      }
    }
  },
  methods: {
    close() {
      this.$emit('close')
    },
    save() {
      if (!this.jobData.name.trim()) {
        alert('Por favor, ingrese el nombre del trabajo')
        return
      }
      
      this.jobData.files = [...this.files]
      this.$emit('save', this.jobData)
    },
    execCommand(command) {
      document.execCommand(command, false, null)
    },
    updateDetails(event) {
      this.jobData.details = event.target.innerHTML
    },
    updateFollowUpNotes(event) {
      this.jobData.followUpNotes = event.target.innerHTML
    },
    selectFiles() {
      this.$refs.fileInput.click()
    },
    handleFileSelect(event) {
      const files = event.target.files
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        
        if (file.type.startsWith('image/')) {
          const reader = new FileReader()
          reader.onload = (e) => {
            const fileData = {
              id: Date.now() + i,
              name: file.name,
              type: file.type,
              url: e.target.result,
              thumbnail: e.target.result,
              isLocal: true
            }
            this.files.push(fileData)
          }
          reader.readAsDataURL(file)
        } else if (file.type.startsWith('video/')) {
          this.generateVideoThumbnail(file, (thumbnail) => {
            const reader = new FileReader()
            reader.onload = (e) => {
              const fileData = {
                id: Date.now() + i,
                name: file.name,
                type: file.type,
                url: e.target.result,
                thumbnail: thumbnail,
                isLocal: true
              }
              this.files.push(fileData)
            }
            reader.readAsDataURL(file)
          })
        } else {
          const reader = new FileReader()
          reader.onload = (e) => {
            const fileData = {
              id: Date.now() + i,
              name: file.name,
              type: file.type,
              url: e.target.result,
              thumbnail: null,
              isLocal: true
            }
            this.files.push(fileData)
          }
          reader.readAsDataURL(file)
        }
      }
    },
    generateVideoThumbnail(file, callback) {
      const video = document.createElement('video')
      video.preload = 'metadata'
      video.src = URL.createObjectURL(file)
      
      video.onloadeddata = () => {
        const canvas = document.createElement('canvas')
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        
        const ctx = canvas.getContext('2d')
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
        
        const thumbnail = canvas.toDataURL('image/jpeg')
        URL.revokeObjectURL(video.src)
        callback(thumbnail)
      }
      
      video.onerror = () => {
        URL.revokeObjectURL(video.src)
        callback(null)
      }
    },
    addFileByUrl() {
      if (!this.fileUrl.trim()) {
        alert('Por favor, ingrese una URL válida')
        return
      }
      
      let mimeType = ''
      if (this.fileType === 'image') {
        mimeType = 'image/jpeg'
      } else if (this.fileType === 'video') {
        mimeType = 'video/mp4'
      } else if (this.fileType === 'pdf') {
        mimeType = 'application/pdf'
      } else {
        mimeType = 'application/octet-stream'
      }
      
      const fileData = {
        id: Date.now(),
        name: this.fileUrl.split('/').pop() || 'Archivo externo',
        type: mimeType,
        url: this.fileUrl,
        isLocal: false
      }
      
      if (this.fileType === 'image') {
        fileData.thumbnail = this.fileUrl
      } else if (this.fileType === 'video') {
        if (this.fileUrl.includes('youtube.com') || this.fileUrl.includes('youtu.be')) {
          const videoId = this.extractYouTubeId(this.fileUrl)
          if (videoId) {
            fileData.thumbnail = `https://img.youtube.com/vi/${videoId}/0.jpg`
          }
        }
      }
      
      this.files.push(fileData)
      this.fileUrl = ''
    },
    extractYouTubeId(url) {
      const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
        /youtube\.com\/shorts\/([^&\n?#]+)/,
        /youtube\.com\/live\/([^&\n?#]+)/
      ]
      
      for (const pattern of patterns) {
        const match = url.match(pattern)
        if (match) {
          return match[1]
        }
      }
      
      return null
    },
    removeFile(index) {
      this.files.splice(index, 1)
    },
    openLightbox(index) {
      this.lightboxIndex = index
      this.showLightbox = true
    },
    closeLightbox() {
      this.showLightbox = false
    }
  }
}
</script>