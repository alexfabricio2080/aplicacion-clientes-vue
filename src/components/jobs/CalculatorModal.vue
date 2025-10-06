<template>
  <div class="modal active">
    <div class="modal-content calculator-modal">
      <div class="modal-header">
        <h3 class="modal-title">Calculadora de Costos y Precios</h3>
        <button class="modal-close" @click="close">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="modal-body">
        <div class="calculator-section">
          <h4 class="calculator-title">Componentes Fijos</h4>
          <div class="calculator-row">
            <label class="calculator-label">Publicidad:</label>
            <input type="number" class="calculator-input" v-model="calculator.publicity">
          </div>
          <div class="calculator-row">
            <label class="calculator-label">Servicios Luz/Agua:</label>
            <input type="number" class="calculator-input" v-model="calculator.services">
          </div>
          <div class="calculator-row">
            <label class="calculator-label">Transporte:</label>
            <input type="number" class="calculator-input" v-model="calculator.transport">
          </div>
        </div>
        
        <div class="calculator-section">
          <h4 class="calculator-title">Componentes Variables</h4>
          <div class="calculator-row">
            <label class="calculator-label">Costo Proveedor:</label>
            <input type="number" class="calculator-input" v-model="calculator.providerCost">
          </div>
          <div class="calculator-row">
            <label class="calculator-label">Costo de Empaque:</label>
            <input type="number" class="calculator-input" v-model="calculator.packagingCost">
          </div>
          <div class="calculator-row">
            <label class="calculator-label">Diseño:</label>
            <input type="number" class="calculator-input" v-model="calculator.designCost">
          </div>
          <div class="calculator-row">
            <label class="calculator-label">Instalación:</label>
            <input type="number" class="calculator-input" v-model="calculator.installationCost">
          </div>
        </div>
        
        <div class="calculator-section">
          <h4 class="calculator-title">Cálculos</h4>
          <div class="calculator-row">
            <label class="calculator-label">Costo Total:</label>
            <div class="calculator-result result-costo">₡{{ totalCost }}</div>
          </div>
          <div class="calculator-row">
            <label class="calculator-label">Margen de Ganancia:</label>
            <select class="calculator-input" v-model="calculator.profitMargin" style="width: auto;">
              <option value="5">5%</option>
              <option value="10">10%</option>
              <option value="15">15%</option>
              <option value="20">20%</option>
              <option value="25">25%</option>
              <option value="30">30%</option>
              <option value="40">40%</option>
              <option value="50">50%</option>
              <option value="75">75%</option>
              <option value="100">100%</option>
            </select>
          </div>
          <div class="calculator-row">
            <label class="calculator-label">Precio Sin IVA:</label>
            <input type="number" class="calculator-input" v-model="calculator.priceWithoutIva">
          </div>
          <div class="calculator-row">
            <label class="calculator-label">IVA:</label>
            <select class="calculator-input" v-model="calculator.iva" style="width: auto;">
              <option value="13">13%</option>
            </select>
          </div>
          <div class="calculator-row">
            <label class="calculator-label">Precio Final:</label>
            <input type="number" class="calculator-input" v-model="calculator.finalPrice">
          </div>
          <div class="calculator-row">
            <label class="calculator-label">Ganancia Obtenida:</label>
            <div class="calculator-result">{{ profitText }}</div>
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
  name: 'CalculatorModal',
  props: {
    job: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      calculator: {
        publicity: 400,
        services: 200,
        transport: 1000,
        providerCost: 0,
        packagingCost: 0,
        designCost: 0,
        installationCost: 0,
        profitMargin: 20,
        priceWithoutIva: 0,
        iva: 13,
        finalPrice: 0
      }
    }
  },
  computed: {
    totalCost() {
      return (this.calculator.publicity || 0) + 
             (this.calculator.services || 0) + 
             (this.calculator.transport || 0) + 
             (this.calculator.providerCost || 0) + 
             (this.calculator.packagingCost || 0) + 
             (this.calculator.designCost || 0) + 
             (this.calculator.installationCost || 0)
    },
    profit() {
      return this.calculator.finalPrice - this.totalCost
    },
    profitPercentage() {
      if (this.totalCost > 0) {
        return (this.profit / this.totalCost * 100)
      }
      return 0
    },
    profitText() {
      return `₡${this.profit.toFixed(2)} (${this.profitPercentage.toFixed(2)}%)`
    }
  },
  watch: {
    job: {
      immediate: true,
      handler(newVal) {
        if (newVal && newVal.calculator) {
          this.calculator = { ...newVal.calculator }
        } else {
          this.calculator = {
            publicity: 400,
            services: 200,
            transport: 1000,
            providerCost: 0,
            packagingCost: 0,
            designCost: 0,
            installationCost: 0,
            profitMargin: 20,
            priceWithoutIva: 0,
            iva: 13,
            finalPrice: 0
          }
        }
      }
    },
    totalCost(newVal) {
      // Si el precio sin IVA no está definido, calcularlo automáticamente
      if (!this.calculator.priceWithoutIva && newVal > 0) {
        this.calculator.priceWithoutIva = newVal * (1 + this.calculator.profitMargin / 100)
      }
    },
    'calculator.priceWithoutIva': {
      handler(newVal) {
        // Si el precio final no está definido, calcularlo automáticamente
        if (!this.calculator.finalPrice && newVal > 0) {
          this.calculator.finalPrice = newVal * (1 + this.calculator.iva / 100)
        }
      }
    },
    'calculator.profitMargin': {
      handler() {
        // Recalcular precio sin IVA si el costo total está definido
        if (this.totalCost > 0) {
          this.calculator.priceWithoutIva = this.totalCost * (1 + this.calculator.profitMargin / 100)
        }
      }
    },
    'calculator.iva': {
      handler() {
        // Recalcular precio final si el precio sin IVA está definido
        if (this.calculator.priceWithoutIva > 0) {
          this.calculator.finalPrice = this.calculator.priceWithoutIva * (1 + this.calculator.iva / 100)
        }
      }
    }
  },
  methods: {
    close() {
      this.$emit('close')
    },
    save() {
      this.$emit('save', this.calculator)
    }
  }
}
</script>