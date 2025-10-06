<template>
  <div class="report-card">
    <div class="card-header">
      <h3 class="report-title">{{ title }}</h3>
      <div class="header-actions">
        <div class="dropdown">
          <button class="btn btn-light dropdown-toggle" type="button" @click="toggleDropdown">
            <i class="fas fa-download"></i> Exportar
          </button>
          <div class="dropdown-menu" v-if="showDropdown">
            <a class="dropdown-item" href="#" @click.prevent="$emit('export', 'pdf')">PDF</a>
            <a class="dropdown-item" href="#" @click.prevent="$emit('export', 'html')">HTML</a>
            <a class="dropdown-item" href="#" @click.prevent="$emit('export', 'image')">Imagen</a>
          </div>
        </div>
      </div>
    </div>
    <div class="chart-container">
      <slot></slot>
    </div>
    <div class="report-stats">
      <div class="stat-item">
        <div class="stat-value">{{ stat1Value }}</div>
        <div class="stat-label">{{ stat1Label }}</div>
      </div>
      <div class="stat-item">
        <div class="stat-value">{{ stat2Value }}</div>
        <div class="stat-label">{{ stat2Label }}</div>
      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref } from 'vue'

export default defineComponent({
  name: 'ReportCard',
  props: {
    title: {
      type: String,
      required: true
    },
    stat1Value: {
      type: [String, Number],
      default: '0'
    },
    stat1Label: {
      type: String,
      default: 'Valor 1'
    },
    stat2Value: {
      type: [String, Number],
      default: '0'
    },
    stat2Label: {
      type: String,
      default: 'Valor 2'
    }
  },
  setup(props, { emit }) {
    const showDropdown = ref(false)
    
    function toggleDropdown() {
      showDropdown.value = !showDropdown.value
    }
    
    function handleExport(format) {
      emit('export', format)
      showDropdown.value = false
    }
    
    // Cerrar dropdown al hacer clic fuera
    function handleClickOutside(event) {
      if (!event.target.closest('.dropdown')) {
        showDropdown.value = false
      }
    }
    
    return {
      showDropdown,
      toggleDropdown,
      handleExport,
      handleClickOutside
    }
  },
  mounted() {
    document.addEventListener('click', this.handleClickOutside)
  },
  beforeUnmount() {
    document.removeEventListener('click', this.handleClickOutside)
  }
})
</script>