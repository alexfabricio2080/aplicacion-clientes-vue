<template>
  <header>
    <h1 class="header-title">
      <i class="fas fa-briefcase"></i>
      Sistema de Gestión de Clientes
    </h1>
    <div class="header-actions">
      <button class="btn btn-primary" @click="addClient">
        <i class="fas fa-plus"></i> Agregar Cliente
      </button>
    </div>
  </header>
</template>

<script>
export default {
  name: 'Header',
  methods: {
    addClient() {
      this.$emit('add-client')
    }
  }
}
</script>