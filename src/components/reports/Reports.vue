<template>
  <div class="reports-container">
    <div class="report-card">
      <div class="card-header">
        <h3 class="report-title">Clientes por Estado</h3>
        <div class="header-actions">
          <div class="dropdown">
            <button class="btn btn-light dropdown-toggle" type="button" @click="toggleDropdown('clientsByStatus')">
              <i class="fas fa-download"></i> Exportar
            </button>
            <div class="dropdown-menu" v-if="dropdowns.clientsByStatus">
              <a class="dropdown-item" href="#" @click.prevent="exportReport('clientsByStatus', 'pdf')">PDF</a>
              <a class="dropdown-item" href="#" @click.prevent="exportReport('clientsByStatus', 'html')">HTML</a>
              <a class="dropdown-item" href="#" @click.prevent="exportReport('clientsByStatus', 'image')">Imagen</a>
            </div>
          </div>
        </div>
      </div>
      <div class="chart-container">
        <canvas ref="clientsByStatusChart"></canvas>
      </div>
      <div class="report-stats">
        <div class="stat-item">
          <div class="stat-value">{{ totalClients }}</div>
          <div class="stat-label">Total Clientes</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ activeClients }}</div>
          <div class="stat-label">Activos</div>
        </div>
      </div>
    </div>
    
    <div class="report-card">
      <div class="card-header">
        <h3 class="report-title">Trabajos por Material</h3>
        <div class="header-actions">
          <div class="dropdown">
            <button class="btn btn-light dropdown-toggle" type="button" @click="toggleDropdown('jobsByMaterial')">
              <i class="fas fa-download"></i> Exportar
            </button>
            <div class="dropdown-menu" v-if="dropdowns.jobsByMaterial">
              <a class="dropdown-item" href="#" @click.prevent="exportReport('jobsByMaterial', 'pdf')">PDF</a>
              <a class="dropdown-item" href="#" @click.prevent="exportReport('jobsByMaterial', 'html')">HTML</a>
              <a class="dropdown-item" href="#" @click.prevent="exportReport('jobsByMaterial', 'image')">Imagen</a>
            </div>
          </div>
        </div>
      </div>
      <div class="chart-container">
        <canvas ref="jobsByMaterialChart"></canvas>
      </div>
      <div class="report-stats">
        <div class="stat-item">
          <div class="stat-value">{{ totalJobs }}</div>
          <div class="stat-label">Total Trabajos</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ completedJobs }}</div>
          <div class="stat-label">Completados</div>
        </div>
      </div>
    </div>
    
    <div class="report-card">
      <div class="card-header">
        <h3 class="report-title">Ingresos Mensuales</h3>
        <div class="header-actions">
          <div class="dropdown">
            <button class="btn btn-light dropdown-toggle" type="button" @click="toggleDropdown('monthlyIncome')">
              <i class="fas fa-download"></i> Exportar
            </button>
            <div class="dropdown-menu" v-if="dropdowns.monthlyIncome">
              <a class="dropdown-item" href="#" @click.prevent="exportReport('monthlyIncome', 'pdf')">PDF</a>
              <a class="dropdown-item" href="#" @click.prevent="exportReport('monthlyIncome', 'html')">HTML</a>
              <a class="dropdown-item" href="#" @click.prevent="exportReport('monthlyIncome', 'image')">Imagen</a>
            </div>
          </div>
        </div>
      </div>
      <div class="chart-container">
        <canvas ref="monthlyIncomeChart"></canvas>
      </div>
      <div class="report-stats">
        <div class="stat-item">
          <div class="stat-value">₡{{ totalIncome.toFixed(2) }}</div>
          <div class="stat-label">Ingreso Total</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">₡{{ avgIncome.toFixed(2) }}</div>
          <div class="stat-label">Promedio Mensual</div>
        </div>
      </div>
    </div>
    
    <div class="report-card">
      <div class="card-header">
        <h3 class="report-title">Ganancias</h3>
        <div class="header-actions">
          <div class="dropdown">
            <button class="btn btn-light dropdown-toggle" type="button" @click="toggleDropdown('profits')">
              <i class="fas fa-download"></i> Exportar
            </button>
            <div class="dropdown-menu" v-if="dropdowns.profits">
              <a class="dropdown-item" href="#" @click.prevent="exportReport('profits', 'pdf')">PDF</a>
              <a class="dropdown-item" href="#" @click.prevent="exportReport('profits', 'html')">HTML</a>
              <a class="dropdown-item" href="#" @click.prevent="exportReport('profits', 'image')">Imagen</a>
            </div>
          </div>
        </div>
      </div>
      <div class="chart-container">
        <canvas ref="profitsChart"></canvas>
      </div>
      <div class="report-stats">
        <div class="stat-item">
          <div class="stat-value">₡{{ totalProfit.toFixed(2) }}</div>
          <div class="stat-label">Ganancia Total</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ profitMargin.toFixed(2) }}%</div>
          <div class="stat-label">Margen Promedio</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, computed, onMounted, nextTick } from 'vue'
import { useStore } from 'vuex'
import Chart from 'chart.js/auto'
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'

export default defineComponent({
  name: 'Reports',
  setup() {
    const store = useStore()
    const clientsByStatusChart = ref(null)
    const jobsByMaterialChart = ref(null)
    const monthlyIncomeChart = ref(null)
    const profitsChart = ref(null)
    
    const dropdowns = ref({
      clientsByStatus: false,
      jobsByMaterial: false,
      monthlyIncome: false,
      profits: false
    })
    
    const clients = computed(() => store.state.clients.clients)
    const jobs = computed(() => store.state.jobs.jobs)
    
    const totalClients = computed(() => clients.value.length)
    const activeClients = computed(() => clients.value.filter(client => client.status === 'seguimiento').length)
    const totalJobs = computed(() => jobs.value.length)
    const completedJobs = computed(() => jobs.value.filter(job => job.status === 'cerrado').length)
    
    const totalIncome = computed(() => {
      return jobs.value.reduce((total, job) => {
        if (job.calculator && job.calculator.finalPrice) {
          return total + job.calculator.finalPrice
        }
        return total
      }, 0)
    })
    
    const avgIncome = computed(() => {
      const monthlyIncomes = getMonthlyIncomes()
      const total = Object.values(monthlyIncomes).reduce((sum, income) => sum + income, 0)
      const count = Object.keys(monthlyIncomes).length
      return count > 0 ? total / count : 0
    })
    
    const totalProfit = computed(() => {
      return jobs.value.reduce((total, job) => {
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
    })
    
    const profitMargin = computed(() => {
      if (totalIncome.value > 0) {
        return (totalProfit.value / totalIncome.value) * 100
      }
      return 0
    })
    
    function getMonthlyIncomes() {
      const monthlyIncomes = {}
      
      jobs.value.forEach(job => {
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
    }
    
    function toggleDropdown(dropdownName) {
      dropdowns.value[dropdownName] = !dropdowns.value[dropdownName]
      
      // Cerrar otros dropdowns
      Object.keys(dropdowns.value).forEach(key => {
        if (key !== dropdownName) {
          dropdowns.value[key] = false
        }
      })
    }
    
    function renderCharts() {
      // Renderizar gráfico de clientes por estado
      if (clientsByStatusChart.value) {
        const ctx = clientsByStatusChart.value.getContext('2d')
        
        const statusCounts = {
          seguimiento: 0,
          cerrado: 0,
          pendiente: 0
        }
        
        clients.value.forEach(client => {
          if (statusCounts.hasOwnProperty(client.status)) {
            statusCounts[client.status]++
          }
        })
        
        new Chart(ctx, {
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
              }
            }
          }
        })
      }
      
      // Renderizar gráfico de trabajos por material
      if (jobsByMaterialChart.value) {
        const ctx = jobsByMaterialChart.value.getContext('2d')
        
        const materialCounts = {}
        
        jobs.value.forEach(job => {
          if (job.material) {
            materialCounts[job.material] = (materialCounts[job.material] || 0) + 1
          }
        })
        
        new Chart(ctx, {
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
              }
            }
          }
        })
      }
      
      // Renderizar gráfico de ingresos mensuales
      if (monthlyIncomeChart.value) {
        const ctx = monthlyIncomeChart.value.getContext('2d')
        
        const monthlyIncome = getMonthlyIncomes()
        const sortedMonths = Object.keys(monthlyIncome).sort()
        const labels = sortedMonths.map(month => {
          const [year, monthNum] = month.split('-')
          const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
          return `${monthNames[parseInt(monthNum) - 1]} ${year}`
        })
        const data = sortedMonths.map(month => monthlyIncome[month])
        
        new Chart(ctx, {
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
              }
            }
          }
        })
      }
      
      // Renderizar gráfico de ganancias
      if (profitsChart.value) {
        const ctx = profitsChart.value.getContext('2d')
        
        const profitRanges = {
          'Negativa': 0,
          '0-10%': 0,
          '10-25%': 0,
          '25-50%': 0,
          '50%+': 0
        }
        
        jobs.value.forEach(job => {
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
        
        new Chart(ctx, {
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
              }
            }
          }
        })
      }
    }
    
    function exportReport(reportType, format) {
      const now = new Date()
      const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
      const timeStr = `${String(now.getHours()).padStart(2, '0')}-${String(now.getMinutes()).padStart(2, '0')}`
      const fileName = `reporte_${reportType}_${dateStr}_${timeStr}`
      
      if (format === 'pdf') {
        exportReportAsPDF(reportType, fileName)
      } else if (format === 'html') {
        exportReportAsHTML(reportType, fileName)
      } else if (format === 'image') {
        exportReportAsImage(reportType, fileName)
      }
    }
    
    function exportReportAsPDF(reportType, fileName) {
      const doc = new jsPDF()
      
      const reportData = getReportData(reportType)
      
      // Agregar título
      doc.setFontSize(18)
      doc.text(reportData.title, 105, 20, { align: 'center' })
      
      // Agregar fecha
      doc.setFontSize(12)
      doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 20, 30)
      
      // Agregar datos
      let yPosition = 50
      
      if (reportType === 'clientsByStatus' || reportType === 'profits') {
        Object.entries(reportData.data).forEach(([key, value]) => {
          doc.text(`${key}: ${value}`, 20, yPosition)
          yPosition += 10
        })
      } else if (reportType === 'jobsByMaterial') {
        Object.entries(reportData.data).forEach(([material, count]) => {
          doc.text(`${material}: ${count} trabajos`, 20, yPosition)
          yPosition += 10
        })
      } else if (reportType === 'monthlyIncome') {
        Object.entries(reportData.data).forEach(([month, income]) => {
          doc.text(`${month}: ₡${income.toFixed(2)}`, 20, yPosition)
          yPosition += 10
        })
      }
      
      // Agregar total
      doc.text(`Total: ${reportData.total}`, 20, yPosition + 10)
      
      // Guardar el PDF
      doc.save(`${fileName}.pdf`)
    }
    
    function exportReportAsHTML(reportType, fileName) {
      const reportData = getReportData(reportType)
      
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
        Object.entries(reportData.data).forEach(([key, value]) => {
          htmlContent += `
                <tr>
                    <td>${key}</td>
                    <td>${value}</td>
                </tr>
          `
        })
      } else if (reportType === 'jobsByMaterial') {
        Object.entries(reportData.data).forEach(([material, count]) => {
          htmlContent += `
                <tr>
                    <td>${material}</td>
                    <td>${count} trabajos</td>
                </tr>
          `
        })
      } else if (reportType === 'monthlyIncome') {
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
    }
    
    function exportReportAsImage(reportType, fileName) {
      let reportCard
      
      switch (reportType) {
        case 'clientsByStatus':
          reportCard = clientsByStatusChart.value.closest('.report-card')
          break
        case 'jobsByMaterial':
          reportCard = jobsByMaterialChart.value.closest('.report-card')
          break
        case 'monthlyIncome':
          reportCard = monthlyIncomeChart.value.closest('.report-card')
          break
        case 'profits':
          reportCard = profitsChart.value.closest('.report-card')
          break
      }
      
      if (reportCard) {
        html2canvas(reportCard).then(canvas => {
          const link = document.createElement('a')
          link.download = `${fileName}.png`
          link.href = canvas.toDataURL()
          link.click()
        })
      }
    }
    
    function getReportData(reportType) {
      switch (reportType) {
        case 'clientsByStatus':
          const statusCounts = {
            seguimiento: 0,
            cerrado: 0,
            pendiente: 0
          }
          
          clients.value.forEach(client => {
            if (statusCounts.hasOwnProperty(client.status)) {
              statusCounts[client.status]++
            }
          })
          
          return {
            title: 'Clientes por Estado',
            data: statusCounts,
            total: clients.value.length
          }
          
        case 'jobsByMaterial':
          const materialCounts = {}
          
          jobs.value.forEach(job => {
            if (job.material) {
              materialCounts[job.material] = (materialCounts[job.material] || 0) + 1
            }
          })
          
          return {
            title: 'Trabajos por Material',
            data: materialCounts,
            total: jobs.value.length
          }
          
        case 'monthlyIncome':
          return {
            title: 'Ingresos Mensuales',
            data: getMonthlyIncomes(),
            total: totalIncome.value
          }
          
        case 'profits':
          const profitRanges = {
            'Negativa': 0,
            '0-10%': 0,
            '10-25%': 0,
            '25-50%': 0,
            '50%+': 0
          }
          
          jobs.value.forEach(job => {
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
            total: jobs.value.length
          }
          
        default:
          return null
      }
    }
    
    // Cerrar dropdowns al hacer clic fuera
    function handleClickOutside(event) {
      if (!event.target.closest('.dropdown')) {
        Object.keys(dropdowns.value).forEach(key => {
          dropdowns.value[key] = false
        })
      }
    }
    
    onMounted(() => {
      // Cargar datos necesarios
      store.dispatch('clients/fetchClients')
      store.dispatch('jobs/fetchJobs')
      
      // Renderizar gráficos después de que los datos se carguen
      nextTick(() => {
        renderCharts()
      })
      
      // Agregar event listener para cerrar dropdowns
      document.addEventListener('click', handleClickOutside)
    })
    
    return {
      clientsByStatusChart,
      jobsByMaterialChart,
      monthlyIncomeChart,
      profitsChart,
      dropdowns,
      totalClients,
      activeClients,
      totalJobs,
      completedJobs,
      totalIncome,
      avgIncome,
      totalProfit,
      profitMargin,
      toggleDropdown,
      exportReport
    }
  }
})
</script>