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
          <label class="form-label">Título</label>
          <input type="text" class="form-control" v-model="eventData.title">
        </div>
        <div class="form-group">
          <label class="form-label">Descripción</label>
          <textarea class="form-control" v-model="eventData.description" rows="3"></textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Fecha</label>
          <input type="date" class="form-control" v-model="eventData.date">
        </div>
        <div class="form-group">
          <label class="form-label">Hora</label>
          <input type="time" class="form-control" v-model="eventData.time">
        </div>
        <div class="form-group">
          <label class="form-label">Cliente</label>
          <select class="form-control" v-model="eventData.clientId">
            <option value="">Seleccionar cliente</option>
            <option v-for="client in clients" :key="client.id" :value="client.id">{{ client.name }}</option>
          </select>
        </div>
      </div>
      <div class="modal-footer">
        <button v-if="eventData.id" class="btn btn-danger" @click="deleteEvent">
          <i class="fas fa-trash"></i> Eliminar
        </button>
        <button class="btn btn-light" @click="close">Cancelar</button>
        <button class="btn btn-primary" @click="save">Guardar</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'EventModal',
  props: {
    event: {
      type: Object,
      default: null
    },
    clients: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      eventData: {
        title: '',
        description: '',
        date: '',
        time: '',
        clientId: ''
      }
    }
  },
  computed: {
    modalTitle() {
      return this.event ? 'Editar Evento' : 'Agregar Evento'
    }
  },
  watch: {
    event: {
      immediate: true,
      handler(newVal) {
        if (newVal) {
          this.eventData = { ...newVal }
        } else {
          this.eventData = {
            title: '',
            description: '',
            date: '',
            time: '',
            clientId: ''
          }
        }
      }
    }
  },
  methods: {
    close() {
      this.$emit('close')
    },
    save() {
      if (!this.eventData.title.trim()) {
        alert('Por favor, ingrese el título del evento')
        return
      }
      
      if (!this.eventData.date) {
        alert('Por favor, seleccione una fecha')
        return
      }
      
      this.$emit('save', this.eventData)
    },
    deleteEvent() {
      this.$emit('delete', this.eventData.id)
    }
  }
}
</script>