<template>
  <div class="modal active">
    <div class="modal-content">
      <div class="modal-header">
        <h3 class="modal-title">Administrar Filtros</h3>
        <button class="modal-close" @click="close">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="modal-body">
        <div class="card">
          <div class="card-header">
            <h4 class="card-title">Materiales</h4>
            <button class="btn btn-primary btn-sm" @click="addMaterial">
              <i class="fas fa-plus"></i> Agregar
            </button>
          </div>
          <div class="filters-list">
            <div v-for="(material, index) in materials" :key="index" class="filter-item">
              <input type="text" class="form-control" v-model="material.name">
              <button class="btn btn-danger btn-sm" @click="removeMaterial(index)">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
        
        <div class="card">
          <div class="card-header">
            <h4 class="card-title">Estados</h4>
            <button class="btn btn-primary btn-sm" @click="addStatus">
              <i class="fas fa-plus"></i> Agregar
            </button>
          </div>
          <div class="filters-list">
            <div v-for="(status, index) in statuses" :key="index" class="filter-item">
              <input type="text" class="form-control" v-model="status.name">
              <button class="btn btn-danger btn-sm" @click="removeStatus(index)">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
        
        <div class="card">
          <div class="card-header">
            <h4 class="card-title">Empresas</h4>
            <button class="btn btn-primary btn-sm" @click="addCompany">
              <i class="fas fa-plus"></i> Agregar
            </button>
          </div>
          <div class="filters-list">
            <div v-for="(company, index) in companies" :key="index" class="filter-item">
              <input type="text" class="form-control" v-model="company.name">
              <button class="btn btn-danger btn-sm" @click="removeCompany(index)">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-light" @click="close">Cancelar</button>
        <button class="btn btn-primary" @click="save">Guardar</button>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'

export default {
  name: 'FilterModal',
  data() {
    return {
      materials: [],
      statuses: [],
      companies: []
    }
  },
  computed: {
    ...mapState('filters', ['filters'])
  },
  watch: {
    filters: {
      immediate: true,
      handler(newVal) {
        this.materials = JSON.parse(JSON.stringify(newVal.materials || []))
        this.statuses = JSON.parse(JSON.stringify(newVal.statuses || []))
        this.companies = JSON.parse(JSON.stringify(newVal.companies || []))
      }
    }
  },
  methods: {
    close() {
      this.$emit('close')
    },
    save() {
      const filters = {
        materials: this.materials.filter(m => m.name.trim() !== ''),
        statuses: this.statuses.filter(s => s.name.trim() !== ''),
        companies: this.companies.filter(c => c.name.trim() !== '')
      }
      
      this.$store.dispatch('filters/saveFilters', filters)
      this.close()
    },
    addMaterial() {
      this.materials.push({
        id: Date.now(),
        name: ''
      })
    },
    addStatus() {
      this.statuses.push({
        id: Date.now(),
        name: ''
      })
    },
    addCompany() {
      this.companies.push({
        id: Date.now(),
        name: ''
      })
    },
    removeMaterial(index) {
      this.materials.splice(index, 1)
    },
    removeStatus(index) {
      this.statuses.splice(index, 1)
    },
    removeCompany(index) {
      this.companies.splice(index, 1)
    }
  }
}
</script>