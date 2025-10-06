<template>
  <div class="modal active">
    <div class="modal-content">
      <div class="modal-header">
        <h3 class="modal-title">Agregar Persona Autorizada</h3>
        <button class="modal-close" @click="close">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label class="form-label">Nombre</label>
          <input type="text" class="form-control" v-model="personData.name">
        </div>
        <div class="form-group">
          <label class="form-label">Teléfono</label>
          <input type="tel" class="form-control" v-model="personData.phone">
        </div>
        <div class="form-group">
          <label class="form-label">Cédula</label>
          <input type="text" class="form-control" v-model="personData.id">
        </div>
        <div class="form-group">
          <label class="form-label">Nota</label>
          <div class="rich-editor">
            <div class="editor-toolbar">
              <button class="editor-btn" @click="execCommand('bold')"><i class="fas fa-bold"></i></button>
              <button class="editor-btn" @click="execCommand('italic')"><i class="fas fa-italic"></i></button>
              <button class="editor-btn" @click="execCommand('underline')"><i class="fas fa-underline"></i></button>
              <button class="editor-btn" @click="execCommand('insertUnorderedList')"><i class="fas fa-list-ul"></i></button>
              <button class="editor-btn" @click="execCommand('insertOrderedList')"><i class="fas fa-list-ol"></i></button>
            </div>
            <div class="editor-content" contenteditable="true" v-html="personData.note" @input="updateNote"></div>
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
export default {
  name: 'AuthorizedPersonModal',
  data() {
    return {
      personData: {
        name: '',
        phone: '',
        id: '',
        note: ''
      }
    }
  },
  methods: {
    close() {
      this.$emit('close')
    },
    save() {
      if (!this.personData.name.trim()) {
        alert('Por favor, ingrese el nombre de la persona autorizada')
        return
      }
      this.$emit('save', this.personData)
      this.personData = {
        name: '',
        phone: '',
        id: '',
        note: ''
      }
    },
    execCommand(command) {
      document.execCommand(command, false, null)
    },
    updateNote(event) {
      this.personData.note = event.target.innerHTML
    }
  }
}
</script>