<template>
  <div class="calendar">
    <div class="calendar-header">
      <h2 class="calendar-title">{{ currentMonthName }} {{ currentYear }}</h2>
      <div class="calendar-nav">
        <button class="btn btn-light" @click="previousMonth">
          <i class="fas fa-chevron-left"></i>
        </button>
        <button class="btn btn-light" @click="currentMonth = new Date().getMonth(); currentYear = new Date().getFullYear()">
          Hoy
        </button>
        <button class="btn btn-light" @click="nextMonth">
          <i class="fas fa-chevron-right"></i>
        </button>
        <button class="btn btn-primary" @click="openAddEventModal">
          <i class="fas fa-plus"></i> Agregar Evento
        </button>
      </div>
    </div>
    
    <div class="calendar-grid">
      <!-- Días de la semana -->
      <div v-for="day in weekDays" :key="day" class="calendar-day-header">
        {{ day }}
      </div>
      
      <!-- Días del mes -->
      <div 
        v-for="day in calendarDays" 
        :key="day.date" 
        class="calendar-day" 
        :class="{ 
          'calendar-today': day.isToday, 
          'calendar-other-month': day.isOtherMonth,
          'calendar-has-events': day.events.length > 0
        }"
        @click="selectDate(day)"
      >
        <div class="calendar-day-number">{{ day.day }}</div>
        <div class="calendar-day-events">
          <div 
            v-for="(event, index) in day.events.slice(0, 3)" 
            :key="index" 
            class="calendar-event" 
            @click.stop="openEditEventModal(event.id)"
          >
            {{ event.title }}
          </div>
          <div v-if="day.events.length > 3" class="calendar-event">
            +{{ day.events.length - 3 }} más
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
import { mapState } from 'vuex'
import EventModal from './EventModal.vue'

export default {
  name: 'Calendar',
  components: {
    EventModal
  },
  data() {
    return {
      currentMonth: new Date().getMonth(),
      currentYear: new Date().getFullYear(),
      showEventModal: false,
      currentEvent: null,
      selectedDate: null,
      weekDays: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
    }
  },
  computed: {
    ...mapState({
      events: state => state.events.events,
      clients: state => state.clients.clients
    }),
    currentMonthName() {
      const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
      return months[this.currentMonth]
    },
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
          day,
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
          day: i,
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
          day: i,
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
    getEventsByDate(date) {
      return this.events.filter(event => event.date === date)
    },
    previousMonth() {
      this.currentMonth--
      if (this.currentMonth < 0) {
        this.currentMonth = 11
        this.currentYear--
      }
    },
    nextMonth() {
      this.currentMonth++
      if (this.currentMonth > 11) {
        this.currentMonth = 0
        this.currentYear++
      }
    },
    selectDate(day) {
      this.selectedDate = day.date
      this.openAddEventModal(day.date)
    },
    openAddEventModal(date) {
      this.currentEvent = null
      this.selectedDate = date
      this.showEventModal = true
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
    this.$store.dispatch('events/fetchEvents')
  }
}
</script>