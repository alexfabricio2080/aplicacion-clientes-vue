<template>
  <div>
    <div class="nav-tabs">
      <router-link 
        v-for="tab in tabs" 
        :key="tab.name" 
        :to="tab.path" 
        class="nav-tab" 
        :class="{ active: $route.name === tab.name }"
      >
        <i :class="tab.icon"></i> {{ tab.label }}
      </router-link>
    </div>

    <div class="tab-content">
      <div class="calendar-container">
        <div class="calendar-header">
          <h2 class="calendar-title" id="calendarTitle">Mes Actual</h2>
          <div class="calendar-nav">
            <button class="btn btn-light" id="todayBtn" @click="goToToday">
              <i class="fas fa-calendar-day"></i> Hoy
            </button>
            <button class="btn btn-light" id="prevMonthBtn" @click="changeMonth(-1)">
              <i class="fas fa-chevron-left"></i>
            </button>
            <select class="form-control" id="monthSelect" v-model="currentMonth" style="width: auto; display: inline-block;">
              <option value="0">Enero</option>
              <option value="1">Febrero</option>
              <option value="2">Marzo</option>
              <option value="3">Abril</option>
              <option value="4">Mayo</option>
              <option value="5">Junio</option>
              <option value="6">Julio</option>
              <option value="7">Agosto</option>
              <option value="8">Septiembre</option>
              <option value="9">Octubre</option>
              <option value="10">Noviembre</option>
              <option value="11">Diciembre</option>
            </select>
            <select class="form-control" id="yearSelect" v-model="currentYear" style="width: auto; display: inline-block;">
              <option v-for="year in years" :key="year" :value="year">{{ year }}</option>
            </select>
            <button class="btn btn-light" id="nextMonthBtn" @click="changeMonth(1)">
              <i class="fas fa-chevron-right"></i>
            </button>
            <button class="btn btn-primary" id="addEventBtn" @click="openAddEventModal">
              <i class="fas fa-plus"></i> Agregar Evento
            </button>
          </div>
        </div>
        <div class="calendar-grid" id="calendarGrid">
          <!-- El calendario se generará dinámicamente -->
          <div v-for="day in calendarDays" :key="day.date" 
               class="calendar-day" 
               :class="{ 
                 'calendar-today': day.isToday, 
                 'calendar-other-month': day.isOtherMonth 
               }"
               @click="selectDate(day)">
            <div class="calendar-day-number">{{ day.dayNumber }}</div>
            <div class="calendar-day-events">
              <div v-for="(event, index) in day.events.slice(0, 3)" :key="index" 
                   class="calendar-event" 
                   @click.stop="openEditEventModal(event.id)">
                {{ event.title }}
              </div>
              <div v-if="day.events.length > 3" class="calendar-event">
                +{{ day.events.length - 3 }} más
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <EventModal 
      v-if="showEventModal" 
      :event="currentEvent" 
      :clients="clients"
      @close="closeEventModal" 
      @save="saveEvent" 
      @delete="deleteEvent"
    />
  </div>
</template>

<script>
import { mapState, mapGetters } from 'vuex'
import EventModal from '@/components/calendar/EventModal.vue'

export default {
  name: 'Calendar',
  components: {
    EventModal
  },
  data() {
    return {
      tabs: [
        { name: 'Clients', path: '/', label: 'Clientes', icon: 'fas fa-users' },
        { name: 'Calendar', path: '/calendar', label: 'Calendario', icon: 'fas fa-calendar-alt' },
        { name: 'Reports', path: '/reports', label: 'Reportes', icon: 'fas fa-chart-bar' }
      ],
      showEventModal: false,
      currentEvent: null,
      currentDate: new Date(),
      currentMonth: new Date().getMonth(),
      currentYear: new Date().getFullYear(),
      years: []
    }
  },
  computed: {
    ...mapState('events', ['events']),
    ...mapState('clients', ['clients']),
    calendarDays() {
      const year = this.currentYear
      const month = this.currentMonth
      
      // Primer día del mes
      const firstDay = new Date(year, month, 1)
      // Último día del mes
      const lastDay = new Date(year, month + 1, 0)
      // Día de la semana del primer día (0 = Domingo, 6 = Sábado)
      const firstDayOfWeek = firstDay.getDay()
      
      const days = []
      
      // Agregar días del mes anterior
      const prevMonthLastDay = new Date(year, month, 0).getDate()
      for (let i = firstDayOfWeek - 1; i >= 0; i--) {
        const day = prevMonthLastDay - i
        const date = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
        days.push({
          dayNumber: day,
          date,
          isOtherMonth: true,
          isToday: false,
          events: this.getEventsByDate(date)
        })
      }
      
      // Agregar días del mes actual
      const today = new Date()
      for (let i = 1; i <= lastDay.getDate(); i++) {
        const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`
        const isToday = today.getDate() === i && 
                        today.getMonth() === month && 
                        today.getFullYear() === year
        days.push({
          dayNumber: i,
          date,
          isOtherMonth: false,
          isToday,
          events: this.getEventsByDate(date)
        })
      }
      
      // Agregar días del siguiente mes para completar la cuadrícula
      const totalCells = 42 // 6 semanas × 7 días
      const remainingCells = totalCells - days.length
      for (let i = 1; i <= remainingCells; i++) {
        const date = `${year}-${String(month + 2).padStart(2, '0')}-${String(i).padStart(2, '0')}`
        days.push({
          dayNumber: i,
          date,
          isOtherMonth: true,
          isToday: false,
          events: this.getEventsByDate(date)
        })
      }
      
      return days
    }
  },
  methods: {
    ...mapGetters('events', ['getEventsByDate']),
    goToToday() {
      this.currentDate = new Date()
      this.currentMonth = this.currentDate.getMonth()
      this.currentYear = this.currentDate.getFullYear()
    },
    changeMonth(direction) {
      this.currentMonth += direction
      if (this.currentMonth < 0) {
        this.currentMonth = 11
        this.currentYear--
      } else if (this.currentMonth > 11) {
        this.currentMonth = 0
        this.currentYear++
      }
    },
    selectDate(day) {
      this.openAddEventModal(day.date)
    },
    openAddEventModal(date) {
      this.currentEvent = null
      this.showEventModal = true
      if (date) {
        // Establecer la fecha en el modal
        this.$nextTick(() => {
          if (this.$refs.eventModal) {
            this.$refs.eventModal.setDate(date)
          }
        })
      }
    },
    openEditEventModal(eventId) {
      const event = this.events.find(e => e.id === eventId)
      if (event) {
        this.currentEvent = { ...event }
        this.showEventModal = true
      }
    },
    closeEventModal() {
      this.showEventModal = false
      this.currentEvent = null
    },
    saveEvent(eventData) {
      this.$store.dispatch('events/saveEvent', eventData)
      this.closeEventModal()
    },
    deleteEvent(eventId) {
      if (confirm('¿Está seguro de que desea eliminar este evento?')) {
        this.$store.dispatch('events/deleteEvent', eventId)
        this.closeEventModal()
      }
    }
  },
  created() {
    // Generar años para el selector
    const currentYear = new Date().getFullYear()
    for (let year = currentYear - 5; year <= currentYear + 5; year++) {
      this.years.push(year)
    }
    
    // Cargar eventos
    this.$store.dispatch('events/fetchEvents')
  }
}
</script>