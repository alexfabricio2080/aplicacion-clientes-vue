<template>
  <div class="lightbox active" @click="close">
    <button class="lightbox-close" @click="close">
      <i class="fas fa-times"></i>
    </button>
    <button class="lightbox-nav lightbox-prev" @click.stop="prev">
      <i class="fas fa-chevron-left"></i>
    </button>
    <button class="lightbox-nav lightbox-next" @click.stop="next">
      <i class="fas fa-chevron-right"></i>
    </button>
    
    <div class="lightbox-controls">
      <button class="lightbox-zoom-btn" @click.stop="zoomIn">
        <i class="fas fa-search-plus"></i>
      </button>
      <button class="lightbox-zoom-btn" @click.stop="zoomOut">
        <i class="fas fa-search-minus"></i>
      </button>
      <button class="lightbox-zoom-btn" @click.stop="zoomReset">
        <i class="fas fa-compress"></i>
      </button>
    </div>
    
    <div class="lightbox-content" id="lightboxContent">
      <img v-if="currentFile.type.startsWith('image/')" :src="currentFile.url" alt="Archivo" :style="{ transform: `scale(${zoom})` }">
      
      <div v-else-if="currentFile.type.startsWith('video/')" class="video-container">
        <iframe 
          v-if="isYouTube" 
          :src="youtubeEmbedUrl" 
          frameborder="0" 
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
          allowfullscreen
          :style="{ transform: `scale(${zoom})` }"
        ></iframe>
        <video 
          v-else 
          :src="currentFile.url" 
          controls 
          :style="{ transform: `scale(${zoom})` }"
        ></video>
      </div>
      
      <div v-else-if="currentFile.type === 'application/pdf'" class="pdf-container">
        <iframe :src="currentFile.url" :style="{ transform: `scale(${zoom})` }"></iframe>
      </div>
      
      <div v-else class="document-container">
        <i class="fas fa-file"></i>
        <p>{{ currentFile.name }}</p>
        <a :href="currentFile.url" :download="currentFile.name" class="btn btn-primary">
          <i class="fas fa-download"></i> Descargar
        </a>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Lightbox',
  props: {
    files: {
      type: Array,
      default: () => []
    },
    initialIndex: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      currentIndex: this.initialIndex,
      zoom: 1
    }
  },
  computed: {
    currentFile() {
      return this.files[this.currentIndex] || {}
    },
    isYouTube() {
      return this.currentFile.url && (
        this.currentFile.url.includes('youtube.com') || 
        this.currentFile.url.includes('youtu.be')
      )
    },
    youtubeEmbedUrl() {
      if (!this.currentFile.url) return ''
      
      const videoId = this.extractYouTubeId(this.currentFile.url)
      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}`
      }
      
      return ''
    }
  },
  methods: {
    close() {
      this.$emit('close')
    },
    prev() {
      if (this.currentIndex > 0) {
        this.currentIndex--
        this.zoom = 1
      }
    },
    next() {
      if (this.currentIndex < this.files.length - 1) {
        this.currentIndex++
        this.zoom = 1
      }
    },
    zoomIn() {
      this.zoom = Math.min(this.zoom + 0.2, 3)
    },
    zoomOut() {
      this.zoom = Math.max(this.zoom - 0.2, 0.5)
    },
    zoomReset() {
      this.zoom = 1
    },
    extractYouTubeId(url) {
      const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
        /youtube\.com\/shorts\/([^&\n?#]+)/,
        /youtube\.com\/live\/([^&\n?#]+)/
      ]
      
      for (const pattern of patterns) {
        const match = url.match(pattern)
        if (match) {
          return match[1]
        }
      }
      
      return null
    }
  }
}
</script>