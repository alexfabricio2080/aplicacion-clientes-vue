<template>
  <div class="modal active">
    <div class="modal-content job-details-modal">
      <div class="modal-header">
        <h3 class="modal-title">Detalles del Trabajo</h3>
        <button class="modal-close" @click="close">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="modal-body">
        <div class="job-details-content">
          <div class="job-info-section">
            <h4>Información del Trabajo</h4>
            <div class="info-row">
              <span class="info-label">Nombre:</span>
              <span class="info-value">{{ job.name }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Material:</span>
              <span class="info-value">{{ job.material || 'No especificado' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Medidas:</span>
              <span class="info-value">{{ job.measures || 'No especificado' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Estado:</span>
              <span class="info-value">{{ job.status }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Detalles:</span>
            </div>
            <div v-html="job.details" style="padding: 10px; background-color: #f8f9fa; border-radius: 5px; margin-bottom: 10px;"></div>
            <div class="info-row">
              <span class="info-label">Notas:</span>
            </div>
            <div v-html="job.followUpNotes" style="padding: 10px; background-color: #f8f9fa; border-radius: 5px;"></div>
          </div>
          
          <div class="job-calculator-section">
            <h4>Calculadora de Costos</h4>
            <div class="calculator-section">
              <div class="calculator-row">
                <span class="calculator-label">Costo Total:</span>
                <span class="calculator-result result-costo">₡{{ totalCost }}</span>
              </div>
              <div class="calculator-row">
                <span class="calculator-label">Precio Sin IVA:</span>
                <span class="calculator-result result-precio-sin-iva">₡{{ priceWithoutIva }}</span>
              </div>
              <div class="calculator-row">
                <span class="calculator-label">Precio Final:</span>
                <span class="calculator-result result-precio-final">₡{{ finalPrice }}</span>
              </div>
              <div class="calculator-row">
                <span class="calculator-label">Ganancia:</span>
                <span class="calculator-result">{{ profitText }}</span>
              </div>
            </div>
            <button class="btn btn-info" @click="openCalculator" style="width: 100%; margin-top: 10px;">
              <i class="fas fa-calculator"></i> Abrir Calculadora
            </button>
          </div>
        </div>
        
        <div class="job-files-section">
          <h4>Archivos Adjuntos</h4>
          <div class="files-grid">
            <div v-for="(file, index) in job.files" :key="index" class="file-item" @click="openLightbox(index)">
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
      <div class="modal-footer">
        <button class="btn btn-danger" @click="deleteJob">
          <i class="fas fa-trash"></i> Eliminar
        </button>
        <button class="btn btn-warning" @click="editJob">
          <i class="fas fa-edit"></i> Editar
        </button>
        <button class="btn btn-light" @click="close">Cerrar</button>
      </div>
    </div>
    
    <Lightbox 
      v-if="showLightbox" 
      :files="job.files" 
      :initialIndex="lightboxIndex" 
      @close="closeLightbox"
    />
    
    <CalculatorModal 
      v-if="showCalculator" 
      :job="job" 
      @close="closeCalculator"
      @save="saveCalculator"
    />
  </div>
</template>

<script>
import Lightbox from '../common/Lightbox.vue'
import CalculatorModal from './CalculatorModal.vue'

export default {
  name: 'JobDetailsModal',
  components: {
    Lightbox,
    CalculatorModal
  },
  props: {
    job: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      showLightbox: false,
      lightboxIndex: 0,
      showCalculator: false
    }
  },
  computed: {
    totalCost() {
      if (!this.job.calculator) return '0'
      return (this.job.calculator.providerCost || 0) + 
             (this.job.calculator.packagingCost || 0) + 
             (this.job.calculator.publicity || 0) + 
             (this.job.calculator.services || 0) + 
             (this.job.calculator.installationCost || 0) + 
             (this.job.calculator.transport || 0)
    },
    priceWithoutIva() {
      if (!this.job.calculator) return '0'
      return this.job.calculator.priceWithoutIva || 0
    },
    finalPrice() {
      if (!this.job.calculator) return '0'
      return this.job.calculator.finalPrice || 0
    },
    profit() {
      return this.finalPrice - this.totalCost
    },
    profitPercentage() {
      if (this.finalPrice > 0) {
        return (this.profit / this.finalPrice * 100)
      }
      return 0
    },
    profitText() {
      return `₡${this.profit.toFixed(2)} (${this.profitPercentage.toFixed(2)}%)`
    }
  },
  methods: {
    close() {
      this.$emit('close')
    },
    editJob() {
      this.$emit('edit-job', this.job.id)
    },
    deleteJob() {
      this.$emit('delete-job', this.job.id)
    },
    openLightbox(index) {
      this.lightboxIndex = index
      this.showLightbox = true
    },
    closeLightbox() {
      this.showLightbox = false
    },
    openCalculator() {
      this.showCalculator = true
    },
    closeCalculator() {
      this.showCalculator = false
    },
    saveCalculator(calculatorData) {
      this.$emit('save-calculator', {
        jobId: this.job.id,
        calculator: calculatorData
      })
      this.closeCalculator()
    }
  }
}
</script>