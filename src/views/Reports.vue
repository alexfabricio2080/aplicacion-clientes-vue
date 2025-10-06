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
      <div class="reports-container">
        <div class="report-card">
          <div class="card-header">
            <h3 class="report-title">Clientes por Estado</h3>
            <div class="header-actions">
              <div class="dropdown">
                <button class="btn btn-light dropdown-toggle" type="button" id="exportClientStatusDropdown" data-toggle="dropdown" aria-expanded="false">
                  <i class="fas fa-download"></i> Exportar
                </button>
                <div class="dropdown-menu" aria-labelledby="exportClientStatusDropdown">
                  <a class="dropdown-item" href="#" @click.prevent="exportReport('clientsByStatus', 'pdf')">PDF</a>
                  <a class="dropdown-item" href="#" @click.prevent="exportReport('clientsByStatus', 'html')">HTML</a>
                  <a class="dropdown-item" href="#" @click.prevent="exportReport('clientsByStatus', 'image')">Imagen</a>
                </div>
              </div>
            </div>
          </div>
          <div class="chart-container">
            <canvas id="clientsByStatusChart"></canvas>
          </div>
          <div class="report-stats">
            <div class="stat-item">
              <div class="stat-value" id="totalClientsStat">{{ totalClients }}</div>
              <div class="stat-label">Total Clientes</div>
            </div>
            <div class="stat-item">
              <div class="stat-value" id="activeClientsStat">{{ activeClients }}</div>
              <div class="stat-label">Activos</div>
            </div>
          </div>
        </div>
        
        <div class="report-card">
          <div class="card-header">
            <h3 class="report-title">Trabajos por Material</h3>
            <div class="header-actions">
              <div class="dropdown">
                <button class="btn btn-light dropdown-toggle" type="button" id="exportJobsByMaterialDropdown" data-toggle="dropdown" aria-expanded="false">
                  <i class="fas fa-download"></i> Exportar
                </button>
                <div class="dropdown-menu" aria-labelledby="exportJobsByMaterialDropdown">
                  <a class="dropdown-item" href="#" @click.prevent="exportReport('jobsByMaterial', 'pdf')">PDF</a>
                  <a class="dropdown-item" href="#" @click.prevent="exportReport('jobsByMaterial', 'html')">HTML</a>
                  <a class="dropdown-item" href="#" @click.prevent="exportReport('jobsByMaterial', 'image')">Imagen</a>
                </div>
              </div>
            </div>
          </div>
          <div class="chart-container">
            <canvas id="jobsByMaterialChart"></canvas>
          </div>
          <div class="report-stats">
            <div class="stat-item">
              <div class="stat-value" id="totalJobsStat">{{ totalJobs }}</div>
              <div class="stat-label">Total Trabajos</div>
            </div>
            <div class="stat-item">
              <div class="stat-value" id="completedJobsStat">{{ completedJobs }}</div>
              <div class="stat-label">Completados</div>
            </div>
          </div>
        </div>
        
        <div class="report-card">
          <div class="card-header">
            <h3 class="report-title">Ingresos Mensuales</h3>
            <div class="header-actions">
              <div class="dropdown">
                <button class="btn btn-light dropdown-toggle" type="button" id="exportMonthlyIncomeDropdown" data-toggle="dropdown" aria-expanded="false">
                  <i class="fas fa-download"></i> Exportar
                </button>
                <div class="dropdown-menu" aria-labelledby="exportMonthlyIncomeDropdown">
                  <a class="dropdown-item" href="#" @click.prevent="exportReport('monthlyIncome', 'pdf')">PDF</a>
                  <a class="dropdown-item" href="#" @click.prevent="exportReport('monthlyIncome', 'html')">HTML</a>
                  <a class="dropdown-item" href="#" @click.prevent="exportReport('monthlyIncome', 'image')">Imagen</a>
                </div>
              </div>
            </div>
          </div>
          <div class="chart-container">
            <canvas id="monthlyIncomeChart"></canvas>
          </div>
          <div class="report-stats">
            <div class="stat-item">
              <div class="stat-value" id="totalIncomeStat">₡{{ totalIncome.toFixed(2) }}</div>
              <div class="stat-label">Ingreso Total</div>
            </div>
            <div class="stat-item">
              <div class="stat-value" id="avgIncomeStat">₡{{ avgIncome.toFixed(2) }}</div>
              <div class="stat-label">Promedio Mensual</div>
            </div>
          </div>
        </div>
        
        <div class="report-card">
          <div class="card-header">
            <h3 class="report-title">Ganancias</h3>
            <div class="header-actions">
              <div class="dropdown">
                <button class="btn btn-light dropdown-toggle" type="button" id="exportProfitsDropdown" data-toggle="dropdown" aria-expanded="false">
                  <i class="fas fa-download"></i> Exportar
                </button>
                <div class="dropdown-menu" aria-labelledby="exportProfitsDropdown">
                  <a class="dropdown-item" href="#" @click.prevent="exportReport('profits', 'pdf')">PDF</a>
                  <a class="dropdown-item" href="#" @click.prevent="exportReport('profits', 'html')">HTML</a>
                  <a class="dropdown-item" href="#" @click.prevent="exportReport('profits', 'image')">Imagen</a>
                </div>
              </div>
            </div>
          </div>
          <div class="chart-container">
            <canvas id="profitsChart"></canvas>
          </div>
          <div class="report-stats">
            <div class="stat-item">
              <div class="stat-value" id="totalProfitStat">₡{{ totalProfit.toFixed(2) }}</div>
              <div class="stat-label">Ganancia Total</div>
            </div>
            <div class="stat-item">
              <div class="stat-value" id="profitMarginStat">{{ profitMargin.toFixed(2) }}%</div>
              <div class="stat-label">Margen Promedio</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import Chart from 'chart.js/auto'
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'

export default {
  name: 'Reports',
  data() {
    return {
      tabs: [
        { name: 'Clients', path: '/', label: 'Clientes', icon: 'fas fa-users' },
        { name: 'Calendar', path: '/calendar', label: 'Calendario', icon: 'fas fa-calendar-alt' },
        { name: 'Reports', path: '/reports', label: 'Reportes', icon: 'fas fa-chart-bar' }
      ],
      charts: {}
    }
  },
  computed: {
    ...mapState({
      clients: state => state.clients.clients,
      jobs: state => state.jobs.jobs
    }),
    totalClients() {
      return this.clients.length
    },
    activeClients() {
      return this.clients.filter(client => client.status === 'seguimiento').length
    },
    totalJobs() {
      return this.jobs.length
    },
    completedJobs() {
      return this.jobs.filter(job => job.status === 'cerrado').length
    },
    totalIncome() {
      return this.jobs.reduce((total, job) => {
        if (job.calculator && job.calculator.finalPrice) {
          return total + job.calculator.finalPrice
        }
        return total
      }, 0)
    },
    avgIncome() {
      const monthlyIncomes = this.getMonthlyIncomes()
      const total = Object.values(monthlyIncomes).reduce((sum, income) => sum + income, 0)
      const count = Object.keys(monthlyIncomes).length
      return count > 0 ? total / count : 0
    },
    totalProfit() {
      return this.jobs.reduce((total, job) => {
        if (job.calculator && job.calculator.finalPrice) {
          const cost = (job.calculator.providerCost || 0) + 
                     (job.calculator.packagingCost || 0) + 
                     (job.calculator.publicity || 0) + 
                     (job.calculator.services || 0) + 
                     (job.calculator.installationCost || 0) + 
                     (job.calculator.transport || 0)
          return total + (job.calculator.finalPrice - cost)
        }
        return total
      }, 0)
    },
    profitMargin() {
      if (this.totalIncome > 0) {
        return (this.totalProfit / this.totalIncome) * 100
      }
      return 0
    }
  },
  methods: {
    getMonthlyIncomes() {
      const monthlyIncomes = {}
      
      this.jobs.forEach(job => {
        if (job.calculator && job.calculator.finalPrice) {
          const date = new Date(job.createdAt)
          const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
          
          if (!monthlyIncomes[monthKey]) {
            monthlyIncomes[monthKey] = 0
          }
          
          monthlyIncomes[monthKey] += job.calculator.finalPrice
        }
      })
      
      return monthlyIncomes
    },
    renderCharts() {
      this.renderClientsByStatusChart()
      this.renderJobsByMaterialChart()
      this.renderMonthlyIncomeChart()
      this.renderProfitsChart()
    },
    renderClientsByStatusChart() {
      const ctx = document.getElementById('clientsByStatusChart').getContext('2d')
      
      // Contar clientes por estado
      const statusCounts = {
        seguimiento: 0,
        cerrado: 0,
        pendiente: 0
      }
      
      this.clients.forEach(client => {
        if (statusCounts.hasOwnProperty(client.status)) {
          statusCounts[client.status]++
        }
      })
      
      // Destruir gráfico existente si hay uno
      if (this.charts.clientsByStatus) {
        this.charts.clientsByStatus.destroy()
      }
      
      // Crear nuevo gráfico
      this.charts.clientsByStatus = new Chart(ctx, {
        type: 'pie',
        data: {
          labels: ['Seguimiento', 'Cerrado', 'Pendiente'],
          datasets: [{
            data: [statusCounts.seguimiento, statusCounts.cerrado, statusCounts.pendiente],
            backgroundColor: [
              'rgba(23, 162, 184, 0.7)',
              'rgba(40, 167, 69, 0.7)',
              'rgba(255, 193, 7, 0.7)'
            ],
            borderColor: [
              'rgba(23, 162, 184, 1)',
              'rgba(40, 167, 69, 1)',
              'rgba(255, 193, 7, 1)'
            ],
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
            },
            title: {
              display: true,
              text: 'Distribución de Clientes por Estado'
            },
            tooltip: {
              callbacks: {
                label: function(context) {
                  const label = context.label || ''
                  const value = context.raw || 0
                  const total = context.dataset.data.reduce((a, b) => a + b, 0)
                  const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0
                  return `${label}: ${value} (${percentage}%)`
                }
              }
            }
          }
        }
      })
    },
    renderJobsByMaterialChart() {
      const ctx = document.getElementById('jobsByMaterialChart').getContext('2d')
      
      // Contar trabajos por material
      const materialCounts = {}
      
      this.jobs.forEach(job => {
        if (job.material) {
          materialCounts[job.material] = (materialCounts[job.material] || 0) + 1
        }
      })
      
      // Destruir gráfico existente si hay uno
      if (this.charts.jobsByMaterial) {
        this.charts.jobsByMaterial.destroy()
      }
      
      // Crear nuevo gráfico
      this.charts.jobsByMaterial = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: Object.keys(materialCounts),
          datasets: [{
            label: 'Cantidad de Trabajos',
            data: Object.values(materialCounts),
            backgroundColor: 'rgba(74, 111, 220, 0.7)',
            borderColor: 'rgba(74, 111, 220, 1)',
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                precision: 0
              }
            }
          },
          plugins: {
            legend: {
              display: false
            },
            title: {
              display: true,
              text: 'Trabajos por Material'
            },
            tooltip: {
              callbacks: {
                label: function(context) {
                  const label = context.dataset.label || ''
                  const value = context.raw || 0
                  const total = context.dataset.data.reduce((a, b) => a + b, 0)
                  const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0
                  return `${label}: ${value} (${percentage}%)`
                }
              }
            }
          }
        }
      })
    },
    renderMonthlyIncomeChart() {
      const ctx = document.getElementById('monthlyIncomeChart').getContext('2d')
      
      // Agrupar trabajos por mes y calcular ingresos
      const monthlyIncome = this.getMonthlyIncomes()
      
      // Preparar datos para el gráfico
      const sortedMonths = Object.keys(monthlyIncome).sort()
      const labels = sortedMonths.map(month => {
        const [year, monthNum] = month.split('-')
        const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
        return `${monthNames[parseInt(monthNum) - 1]} ${year}`
      })
      const data = sortedMonths.map(month => monthlyIncome[month])
      
      // Destruir gráfico existente si hay uno
      if (this.charts.monthlyIncome) {
        this.charts.monthlyIncome.destroy()
      }
      
      // Crear nuevo gráfico
      this.charts.monthlyIncome = new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: 'Ingresos (₡)',
            data: data,
            backgroundColor: 'rgba(74, 111, 220, 0.2)',
            borderColor: 'rgba(74, 111, 220, 1)',
            borderWidth: 2,
            tension: 0.3,
            fill: true
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: function(value) {
                  return '₡' + value.toLocaleString()
                }
              }
            }
          },
          plugins: {
            legend: {
              display: false
            },
            title: {
              display: true,
              text: 'Ingresos Mensuales'
            },
            tooltip: {
              callbacks: {
                label: function(context) {
                  const label = context.dataset.label || ''
                  const value = context.raw || 0
                  return `${label}: ₡${value.toLocaleString()}`
                }
              }
            }
          }
        }
      })
    },
    renderProfitsChart() {
      const ctx = document.getElementById('profitsChart').getContext('2d')
      
      // Calcular ganancias por trabajo
      const profitRanges = {
        'Negativa': 0,
        '0-10%': 0,
        '10-25%': 0,
        '25-50%': 0,
        '50%+': 0
      }
      
      this.jobs.forEach(job => {
        if (job.calculator && job.calculator.finalPrice) {
          const totalCost = (job.calculator.providerCost || 0) + 
                           (job.calculator.packagingCost || 0) + 
                           (job.calculator.publicity || 0) + 
                           (job.calculator.services || 0) + 
                           (job.calculator.installationCost || 0) + 
                           (job.calculator.transport || 0)
          
          const profit = job.calculator.finalPrice - totalCost
          const profitPercentage = job.calculator.finalPrice > 0 ? (profit / job.calculator.finalPrice * 100) : 0
          
          if (profit < 0) {
            profitRanges['Negativa']++
          } else if (profitPercentage < 10) {
            profitRanges['0-10%']++
          } else if (profitPercentage < 25) {
            profitRanges['10-25%']++
          } else if (profitPercentage < 50) {
            profitRanges['25-50%']++
          } else {
            profitRanges['50%+']++
          }
        }
      })
      
      // Destruir gráfico existente si hay uno
      if (this.charts.profits) {
        this.charts.profits.destroy()
      }
      
      // Crear nuevo gráfico
      this.charts.profits = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: Object.keys(profitRanges),
          datasets: [{
            data: Object.values(profitRanges),
            backgroundColor: [
              'rgba(220, 53, 69, 0.7)',
              'rgba(255, 193, 7, 0.7)',
              'rgba(32, 201, 151, 0.7)',
              'rgba(23, 162, 184, 0.7)',
              'rgba(40, 167, 69, 0.7)'
            ],
            borderColor: [
              'rgba(220, 53, 69, 1)',
              'rgba(255, 193, 7, 1)',
              'rgba(32, 201, 151, 1)',
              'rgba(23, 162, 184, 1)',
              'rgba(40, 167, 69, 1)'
            ],
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
            },
            title: {
              display: true,
              text: 'Distribución de Ganancias'
            },
            tooltip: {
              callbacks: {
                label: function(context) {
                  const label = context.label || ''
                  const value = context.raw || 0
                  const total = context.dataset.data.reduce((a, b) => a + b, 0)
                  const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0
                  return `${label}: ${value} (${percentage}%)`
                }
              }
            }
          }
        }
      })
    },
    exportReport(reportType, format) {
      const now = new Date()
      const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
      const timeStr = `${String(now.getHours()).padStart(2, '0')}-${String(now.getMinutes()).padStart(2, '0')}`
      const fileName = `reporte_${reportType}_${dateStr}_${timeStr}`
      
      if (format === 'pdf') {
        this.exportReportAsPDF(reportType, fileName)
      } else if (format === 'html') {
        this.exportReportAsHTML(reportType, fileName)
      } else if (format === 'image') {
        this.exportReportAsImage(reportType, fileName)
      }
    },
    exportReportAsPDF(reportType, fileName) {
      const { jsPDF } = window.jspdf
      const doc = new jsPDF()
      
      const reportData = this.getReportData(reportType)
      
      // Agregar título
      doc.setFontSize(18)
      doc.text(reportData.title, 105, 20, { align: 'center' })
      
      // Agregar fecha
      doc.setFontSize(12)
      doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 20, 30)
      
      // Agregar datos
      let yPosition = 50
      
      if (reportType === 'clientsByStatus' || reportType === 'profits') {
        // Para reportes de distribución
        Object.entries(reportData.data).forEach(([key, value]) => {
          doc.text(`${key}: ${value}`, 20, yPosition)
          yPosition += 10
        })
      } else if (reportType === 'jobsByMaterial') {
        // Para reportes de materiales
        Object.entries(reportData.data).forEach(([material, count]) => {
          doc.text(`${material}: ${count} trabajos`, 20, yPosition)
          yPosition += 10
        })
      } else if (reportType === 'monthlyIncome') {
        // Para reportes de ingresos mensuales
        Object.entries(reportData.data).forEach(([month, income]) => {
          doc.text(`${month}: ₡${income.toFixed(2)}`, 20, yPosition)
          yPosition += 10
        })
      }
      
      // Agregar total
      doc.text(`Total: ${reportData.total}`, 20, yPosition + 10)
      
      // Guardar el PDF
      doc.save(`${fileName}.pdf`)
    },
    exportReportAsHTML(reportType, fileName) {
      const reportData = this.getReportData(reportType)
      
      let htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>${reportData.title}</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                h1 { color: #333; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { padding: 10px; border: 1px solid #ddd; text-align: left; }
                th { background-color: #f2f2f2; }
                .total { font-weight: bold; margin-top: 20px; }
            </style>
        </head>
        <body>
            <h1>${reportData.title}</h1>
            <p>Fecha: ${new Date().toLocaleDateString()}</p>
            
            <table>
                <tr>
                    <th>Categoría</th>
                    <th>Valor</th>
                </tr>
      `
      
      if (reportType === 'clientsByStatus' || reportType === 'profits') {
        // Para reportes de distribución
        Object.entries(reportData.data).forEach(([key, value]) => {
          htmlContent += `
                <tr>
                    <td>${key}</td>
                    <td>${value}</td>
                </tr>
          `
        })
      } else if (reportType === 'jobsByMaterial') {
        // Para reportes de materiales
        Object.entries(reportData.data).forEach(([material, count]) => {
          htmlContent += `
                <tr>
                    <td>${material}</td>
                    <td>${count} trabajos</td>
                </tr>
          `
        })
      } else if (reportType === 'monthlyIncome') {
        // Para reportes de ingresos mensuales
        Object.entries(reportData.data).forEach(([month, income]) => {
          htmlContent += `
                <tr>
                    <td>${month}</td>
                    <td>₡${income.toFixed(2)}</td>
                </tr>
          `
        })
      }
      
      htmlContent += `
            </table>
            <div class="total">Total: ${reportData.total}</div>
        </body>
        </html>
      `
      
      // Crear un blob y descargar
      const blob = new Blob([htmlContent], { type: 'text/html' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${fileName}.html`
      a.click()
      URL.revokeObjectURL(url)
    },
    exportReportAsImage(reportType, fileName) {
      const reportCard = document.querySelector(`#${reportType}Chart`).closest('.report-card')
      
      html2canvas(reportCard).then(canvas => {
        const link = document.createElement('a')
        link.download = `${fileName}.png`
        link.href = canvas.toDataURL()
        link.click()
      })
    },
    getReportData(reportType) {
      switch (reportType) {
        case 'clientsByStatus':
          const statusCounts = {
            seguimiento: 0,
            cerrado: 0,
            pendiente: 0
          }
          
          this.clients.forEach(client => {
            if (statusCounts.hasOwnProperty(client.status)) {
              statusCounts[client.status]++
            }
          })
          
          return {
            title: 'Clientes por Estado',
            data: statusCounts,
            total: this.clients.length
          }
          
        case 'jobsByMaterial':
          const materialCounts = {}
          
          this.jobs.forEach(job => {
            if (job.material) {
              materialCounts[job.material] = (materialCounts[job.material] || 0) + 1
            }
          })
          
          return {
            title: 'Trabajos por Material',
            data: materialCounts,
            total: this.jobs.length
          }
          
        case 'monthlyIncome':
          return {
            title: 'Ingresos Mensuales',
            data: this.getMonthlyIncomes(),
            total: this.totalIncome
          }
          
        case 'profits':
          const profitRanges = {
            'Negativa': 0,
            '0-10%': 0,
            '10-25%': 0,
            '25-50%': 0,
            '50%+': 0
          }
          
          this.jobs.forEach(job => {
            if (job.calculator && job.calculator.finalPrice) {
              const totalCost = (job.calculator.providerCost || 0) + 
                               (job.calculator.packagingCost || 0) + 
                               (job.calculator.publicity || 0) + 
                               (job.calculator.services || 0) + 
                               (job.calculator.installationCost || 0) + 
                               (job.calculator.transport || 0)
              
              const profit = job.calculator.finalPrice - totalCost
              const profitPercentage = job.calculator.finalPrice > 0 ? (profit / job.calculator.finalPrice * 100) : 0
              
              if (profit < 0) {
                profitRanges['Negativa']++
              } else if (profitPercentage < 10) {
                profitRanges['0-10%']++
              } else if (profitPercentage < 25) {
                profitRanges['10-25%']++
              } else if (profitPercentage < 50) {
                profitRanges['25-50%']++
              } else {
                profitRanges['50%+']++
              }
            }
          })
          
          return {
            title: 'Distribución de Ganancias',
            data: profitRanges,
            total: this.jobs.length
          }
          
        default:
          return null
      }
    }
  },
  mounted() {
    // Cargar datos necesarios
    this.$store.dispatch('clients/fetchClients')
    this.$store.dispatch('jobs/fetchJobs')
    
    // Renderizar gráficos después de que los datos se carguen
    this.$nextTick(() => {
      this.renderCharts()
    })
    
    // Configurar dropdowns
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('dropdown-toggle')) {
        e.preventDefault()
        e.stopPropagation()
        const dropdownMenu = e.target.nextElementSibling
        dropdownMenu.classList.toggle('show')
      } else if (!e.target.closest('.dropdown-menu')) {
        document.querySelectorAll('.dropdown-menu').forEach(menu => {
          menu.classList.remove('show')
        })
      }
    })
  }
}
</script>