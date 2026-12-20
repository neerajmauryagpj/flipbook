<template>
  <div
    class="flipbook-wrapper"
    :class="{ maximized: isMaximized }"
    ref="wrapperRef"
    @mousemove.capture="showControlsTemporarily"
    @mousedown.capture="showControlsTemporarily"
    @touchstart.capture="showControlsTemporarily"
    @wheel.capture="showControlsTemporarily"
  >
    <!-- Background Music -->
    <audio ref="audioRef" :src="`${base}wedding-music.mp3`" loop preload="none"></audio>

    <div v-if="isLoading" class="loading-state">
      Loading your flipbook...
    </div>

    <div
      v-else
      class="book-container"
      ref="bookContainerRef"
      :class="{ 'is-zoomed': zoomLevel > 1, 'is-panning': isPanning }"
      @wheel.prevent="handleWheel"
      @dblclick="handleDoubleClick"
      @mousedown.capture="handleMouseDownCapture"
      @mousemove.capture="handleMouseMoveCapture"
      @mouseup.capture="handleMouseUpCapture"
      @touchstart.capture="handleTouchStartCapture"
      @touchmove.capture="handleTouchMoveCapture"
      @touchend.capture="handleTouchEndCapture"
      @touchcancel.capture="handleTouchEndCapture"
    >
      <div
        class="book-zoom-layer"
        :class="{ 'no-transition': isPanning || isPinching }"
        :style="{ transform: zoomTransform }"
      >
        <div id="flipbook" ref="bookRef" :class="{ 'book-open': isBookOpen }" :style="{ transform: bookTransform }">
        <!-- Front Cover Outer -->
        <div class="page" data-density="hard">
          <div class="page-content">
            <img 
              v-if="bookData.covers.frontOuter"
              :src="isPageActivated(0) ? bookData.covers.frontOuter : undefined" 
              alt="Front Cover Outer"
              class="page-image"
              :loading="isPageActivated(0) ? 'eager' : 'lazy'"
              :fetchpriority="isCurrentSpread(0) ? 'high' : 'low'"
              decoding="async"
              @load="onImageLoad(0, $event)"
              @error="onImageError(0)"
            />
            <span v-else>Front Cover</span>
          </div>
        </div>

        <!-- Front Cover Inner -->
        <div class="page" data-density="hard">
          <div class="page-content">
            <img 
              v-if="bookData.covers.frontInner"
              :src="isPageActivated(1) ? bookData.covers.frontInner : undefined" 
              alt="Front Cover Inner"
              class="page-image"
              :loading="isPageActivated(1) ? 'eager' : 'lazy'"
              :fetchpriority="isCurrentSpread(1) ? 'high' : 'low'"
              decoding="async"
              @load="onImageLoad(1, $event)"
              @error="onImageError(1)"
            />
            <span v-else>Inside Front</span>
          </div>
        </div>

        <!-- Inner Pages (Dynamic) -->
        <div class="page" data-density="soft" v-for="(pageUrl, idx) in bookData.pages" :key="pageUrl">
          <div class="page-content">
            <img 
              :src="isPageActivated(idx + 2) ? pageUrl : undefined" 
              :alt="`Page ${idx + 1}`"
              class="page-image"
              :loading="isPageActivated(idx + 2) ? 'eager' : 'lazy'"
              :fetchpriority="isCurrentSpread(idx + 2) ? 'high' : 'low'"
              decoding="async"
              @load="onImageLoad(idx + 2, $event)"
              @error="onImageError(idx + 2)"
            />
          </div>
        </div>

        <!-- Back Cover Inner -->
        <div class="page" data-density="hard">
          <div class="page-content">
            <img 
              v-if="bookData.covers.backInner"
              :src="isPageActivated(bookData.pages.length + 2) ? bookData.covers.backInner : undefined" 
              alt="Back Cover Inner"
              class="page-image"
              :loading="isPageActivated(bookData.pages.length + 2) ? 'eager' : 'lazy'"
              :fetchpriority="isCurrentSpread(bookData.pages.length + 2) ? 'high' : 'low'"
              decoding="async"
              @load="onImageLoad(bookData.pages.length + 2, $event)"
              @error="onImageError(bookData.pages.length + 2)"
            />
            <span v-else>Inside Back</span>
          </div>
        </div>

        <!-- Back Cover Outer -->
        <div class="page" data-density="hard">
          <div class="page-content">
            <img 
              v-if="bookData.covers.backOuter"
              :src="isPageActivated(bookData.pages.length + 3) ? bookData.covers.backOuter : undefined" 
              alt="Back Cover Outer"
              class="page-image"
              :loading="isPageActivated(bookData.pages.length + 3) ? 'eager' : 'lazy'"
              :fetchpriority="isCurrentSpread(bookData.pages.length + 3) ? 'high' : 'low'"
              decoding="async"
              @load="onImageLoad(bookData.pages.length + 3, $event)"
              @error="onImageError(bookData.pages.length + 3)"
            />
            <span v-else>Back Cover</span>
          </div>
        </div>
        </div>
      </div>
    </div>

    <!-- Controls -->
    <div
      class="controls-container glass-panel"
      :class="{ 'controls-hidden': !controlsVisible }"
      @mouseenter="handleControlsMouseEnter"
      @mouseleave="handleControlsMouseLeave"
      @click="showControlsTemporarily"
    >
      <!-- <button @click="goToFirst" title="First Page" class="control-btn">
        <IconFirst />
      </button> -->
      <button @click="goToPrev" title="Previous Page" class="control-btn">
        <IconPrev />
      </button>
      
      <div class="divider"></div>
      
      <button @click="toggleAutoPlay" :title="isAutoPlaying ? 'Pause' : 'Auto Play'" class="control-btn play-btn" :class="{ active: isAutoPlaying }">
        <IconPause v-if="isAutoPlaying" />
        <IconPlay v-else />
      </button>
      
      <div class="divider"></div>
      
      <button @click="goToNext" title="Next Page" class="control-btn">
        <IconNext />
      </button>
      <!-- <button @click="goToLast" title="Last Page" class="control-btn">
        <IconLast />
      </button> -->
      
      <div class="divider"></div>

      <button
        @click="zoomOut"
        :disabled="zoomLevel <= MIN_ZOOM"
        title="Zoom Out (-)"
        class="control-btn"
      >
        <IconZoomOut />
      </button>

      <button
        @click="resetZoom"
        :disabled="zoomLevel <= MIN_ZOOM"
        title="Reset Zoom (100%)"
        class="zoom-reset-btn"
        :class="{ 'is-zoomed': zoomLevel > MIN_ZOOM }"
      >
        {{ Math.round(zoomLevel * 100) }}%
      </button>

      <button
        @click="zoomIn"
        :disabled="zoomLevel >= MAX_ZOOM"
        title="Zoom In (+)"
        class="control-btn"
      >
        <IconZoomIn />
      </button>

      <div class="divider"></div>
      
      <button @click="toggleMusic" :title="isMusicPlaying ? 'Mute Music' : 'Play Music'" class="control-btn music-btn" :class="{ 'music-on': isMusicPlaying }">
        <IconVolume2 v-if="isMusicPlaying" />
        <IconVolumeX v-else />
      </button>

      <div class="divider"></div>
      
      <button @click="toggleMaximize" :title="isMaximized ? 'Minimize' : 'Maximize'" class="control-btn">
        <IconMinimize v-if="isMaximized" />
        <IconMaximize v-else />
      </button>

      <template v-if="canInstallApp">
        <div class="divider"></div>
        <button
          @click="handleInstallApp"
          title="Install App on Phone"
          class="control-btn install-btn"
        >
          <IconInstall />
        </button>
      </template>
    </div>

    <!-- iOS Add to Home Screen Tip -->
    <div v-if="showIOSInstallTip" class="ios-install-tip glass-panel" @click.stop>
      <span>Tap <strong>Share</strong> then <strong>Add to Home Screen</strong> to install.</span>
      <button @click="showIOSInstallTip = false" class="ios-tip-close" title="Close">
        <IconClose />
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, shallowRef, nextTick } from 'vue'
import { 
  ArrowLeftToLine as IconFirst,
  ChevronLeft as IconPrev,
  Play as IconPlay,
  Pause as IconPause,
  ChevronRight as IconNext,
  ArrowRightToLine as IconLast,
  Maximize as IconMaximize,
  Minimize as IconMinimize,
  Volume2 as IconVolume2,
  VolumeX as IconVolumeX,
  ZoomIn as IconZoomIn,
  ZoomOut as IconZoomOut,
  Download as IconInstall,
  X as IconClose
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const config = useRuntimeConfig()
const base = config.app.baseURL || '/'

const isLoading = ref(true)
const bookData = ref({
  pages: [],
  covers: {
    frontOuter: null,
    frontInner: null,
    backInner: null,
    backOuter: null
  }
})

const fetchBookData = async () => {
  try {
    // Fetch pre-generated data from the server API route
    // Nuxt prerenders this route on build and maps it to a JSON payload
    const serverData = await $fetch(`${base}api/book-data.json`)
    
    if (serverData) {
      const { pages: serverPages, covers: serverCovers } = serverData
      
      // Sort pages correctly by number
      const sortedPages = serverPages.sort((a, b) => {
        const numA = parseInt(a.split('.')[0]) || 0
        const numB = parseInt(b.split('.')[0]) || 0
        return numA - numB
      }).map(f => `${base}pages/${f}`)

      bookData.value.pages = sortedPages

      const getCover = (prefix) => {
        const coverFile = serverCovers.find(f => f.startsWith(prefix))
        return coverFile ? `${base}cover/${coverFile}` : null
      }

      bookData.value.covers.frontOuter = getCover('front-cover-1')
      bookData.value.covers.frontInner = getCover('front-cover-2')
      bookData.value.covers.backInner = getCover('back-cover-1')
      bookData.value.covers.backOuter = getCover('back-cover-2')
    }
  } catch (error) {
    console.error('Failed to load book data:', error)
  }

  isLoading.value = false
}

const bookRef = ref(null)
const bookContainerRef = ref(null)
const wrapperRef = ref(null)
const audioRef = ref(null)
const pageFlipInstance = shallowRef(null)

const isMaximized = ref(false)
const isAutoPlaying = ref(false)
const isMusicPlaying = ref(false)
const isBookOpen = ref(false)
const bookTransform = ref('translateX(0)')
let autoPlayInterval = null

// Auto-hide controls state
const CONTROLS_HIDE_DELAY = 2500
const controlsVisible = ref(true)
const isControlsHovered = ref(false)
let controlsHideTimer = null

// PWA Install state
const deferredInstallPrompt = shallowRef(null)
const isAppInstalled = ref(false)
const isIOSDevice = ref(false)
const showIOSInstallTip = ref(false)
const canInstallApp = computed(() => !isAppInstalled.value && (Boolean(deferredInstallPrompt.value) || isIOSDevice.value))

// Zoom & Pan state
const MIN_ZOOM = 1
const MAX_ZOOM = 4
const ZOOM_STEP = 0.25

const zoomLevel = ref(1)
const panX = ref(0)
const panY = ref(0)
const isPanning = ref(false)
const isPinching = ref(false)

let panStartX = 0
let panStartY = 0
let panOriginX = 0
let panOriginY = 0
let pinchStartDistance = 0
let pinchStartZoom = 1

const zoomTransform = computed(() => {
  return `translate3d(${panX.value}px, ${panY.value}px, 0) scale(${zoomLevel.value})`
})

// Lazy loading state (only visible spread loads first, then adjacent pages preload smoothly)
const activatedPages = ref({})
const currentPageIndex = ref(0)
let lookaheadTimer = null

const isPageActivated = (index) => Boolean(activatedPages.value[index])

const isCurrentSpread = (index) => {
  if (currentPageIndex.value === 0) return index === 0
  return Math.abs(index - currentPageIndex.value) <= 1
}

const activatePageIndices = (indices) => {
  const totalPages = bookData.value.pages.length + 4
  let changed = false
  const next = { ...activatedPages.value }
  for (const idx of indices) {
    if (idx >= 0 && idx < totalPages && !next[idx]) {
      next[idx] = true
      changed = true
    }
  }
  if (changed) {
    activatedPages.value = next
  }
}

const clearLookaheadTimer = () => {
  if (lookaheadTimer) {
    clearTimeout(lookaheadTimer)
    lookaheadTimer = null
  }
}

const scheduleLookahead = (pageIndex, delay = 150) => {
  clearLookaheadTimer()
  lookaheadTimer = setTimeout(() => {
    preloadAdjacentPages(pageIndex)
  }, delay)
}

const onImageLoad = (index, event) => {
  if (event?.target) {
    event.target.classList.add('loaded')
  }
  if (isCurrentSpread(index)) {
    scheduleLookahead(currentPageIndex.value, 60)
  }
}

const onImageError = (index) => {
  if (isCurrentSpread(index)) {
    scheduleLookahead(currentPageIndex.value, 60)
  }
}

onMounted(async () => {
  // Fetch pages dynamically from the client side
  await fetchBookData()

  // Activate only the initial visible page(s) before mounting the book DOM
  const startPage = parseInt(route.query.page, 10)
  const totalPages = bookData.value.pages.length + 4
  const initialIndex = (!isNaN(startPage) && startPage > 0 && startPage - 1 < totalPages)
    ? startPage - 1
    : 0
  currentPageIndex.value = initialIndex
  if (initialIndex === 0) {
    activatePageIndices([0])
  } else {
    activatePageIndices([initialIndex - 1, initialIndex, initialIndex + 1])
  }
  // Safety fallback so lookahead starts even if the cover image takes long or fails
  scheduleLookahead(initialIndex, 600)
  
  const { PageFlip } = await import('page-flip')
  
  await nextTick() // Ensure DOM is fully rendered with the dynamic data

  if (!bookRef.value) return;
  
  // A4 Landscape aspect ratio: 297/210 ≈ 1.414
  pageFlipInstance.value = new PageFlip(bookRef.value, {
    width: 1122,
    height: 793,
    size: 'stretch',
    minWidth: 300,
    maxWidth: 2200,
    minHeight: 212,
    maxHeight: 1555,
    drawShadow: true,
    maxShadowOpacity: 0.5,
    flippingTime: 900,
    showPageCorners: true,
    showCover: true,
    mobileScrollSupport: true,
    usePortrait: true // Switch to single page mode on portrait devices
  })

  // Load pages from DOM
  const pages = bookRef.value.querySelectorAll('.page')
  pageFlipInstance.value.loadFromHTML(pages)
  fitBookToContainer()

  // Listen for flip and state events to handle centering and query params
  pageFlipInstance.value.on('flip', (e) => {
    currentPageIndex.value = e.data
    activatePageIndices([e.data - 1, e.data, e.data + 1])
    scheduleLookahead(e.data, 120)
    updateCentering(e.data)
    clampPan()
    
    // Update query params to keep in sync
    const currentPage = e.data + 1
    router.replace({ query: { ...route.query, page: currentPage.toString() } })
  })

  pageFlipInstance.value.on('changeOrientation', () => {
    fitBookToContainer()
    updateCentering(pageFlipInstance.value.getCurrentPageIndex())
    clampPan()
  })

  // Initialize from query param if it exists
  if (initialIndex > 0) {
    pageFlipInstance.value.turnToPage(initialIndex)
    updateCentering(initialIndex)
  } else {
    // Initial centering
    setTimeout(() => {
      fitBookToContainer()
      updateCentering(0)
    }, 100)
  }
})

const preloadAdjacentPages = (pageIndex) => {
  const indices = []
  for (let i = pageIndex - 2; i <= pageIndex + 5; i++) {
    indices.push(i)
  }
  activatePageIndices(indices)
}

const fitBookToContainer = () => {
  if (!bookContainerRef.value || !bookRef.value || !pageFlipInstance.value) return
  const rect = bookContainerRef.value.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return

  const availW = Math.max(300, rect.width - 24)
  const availH = Math.max(212, rect.height - 24)
  const isPortrait = pageFlipInstance.value.getOrientation() === 'portrait'
  const ratio = isPortrait ? (1122 / 793) : ((2 * 1122) / 793)
  const targetW = Math.min(availW, availH * ratio)
  const clampedW = !isPortrait && availW >= 600 ? Math.max(600, targetW) : targetW

  bookRef.value.style.maxWidth = `${Math.floor(clampedW)}px`
  pageFlipInstance.value.getUI()?.update()
}

const handleResize = () => {
  fitBookToContainer()
  clampPan()
}

const clearControlsHideTimer = () => {
  if (controlsHideTimer) {
    clearTimeout(controlsHideTimer)
    controlsHideTimer = null
  }
}

const scheduleControlsHide = () => {
  clearControlsHideTimer()
  if (isControlsHovered.value) return
  controlsHideTimer = setTimeout(() => {
    if (!isControlsHovered.value) {
      controlsVisible.value = false
    }
  }, CONTROLS_HIDE_DELAY)
}

const showControlsTemporarily = () => {
  controlsVisible.value = true
  scheduleControlsHide()
}

const handleControlsMouseEnter = () => {
  isControlsHovered.value = true
  controlsVisible.value = true
  clearControlsHideTimer()
}

const handleControlsMouseLeave = () => {
  isControlsHovered.value = false
  scheduleControlsHide()
}

const updateCentering = (pageIndex) => {
  if (!pageFlipInstance.value) return
  
  const orientation = pageFlipInstance.value.getOrientation()
  if (orientation === 'portrait') {
    isBookOpen.value = false
    bookTransform.value = 'translateX(0)'
    return
  }

  const total = pageFlipInstance.value.getPageCount()
  
  if (pageIndex === 0) {
    // Front cover is on the right side of the spread. Shift left to center it.
    isBookOpen.value = false
    bookTransform.value = 'translateX(-25%)'
  } else if (pageIndex >= total - 1) {
    // Back cover is on the left side of the spread. Shift right to center it.
    isBookOpen.value = false
    bookTransform.value = 'translateX(25%)'
  } else {
    // Book is open (middle pages). Center the whole spread.
    isBookOpen.value = true
    bookTransform.value = 'translateX(0)'
  }
}

onBeforeUnmount(() => {
  stopAutoPlay()
  clearControlsHideTimer()
  clearLookaheadTimer()
  stopWindowPanListeners()
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
  window.removeEventListener('appinstalled', handleAppInstalled)
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
  if (pageFlipInstance.value) {
    pageFlipInstance.value.destroy()
  }
})

// Zoom & Pan helpers
const getPanBounds = (scale = zoomLevel.value) => {
  if (!bookContainerRef.value || scale <= MIN_ZOOM) {
    return { maxX: 0, maxY: 0 }
  }

  const containerRect = bookContainerRef.value.getBoundingClientRect()
  let contentWidth = bookRef.value ? bookRef.value.offsetWidth : containerRect.width
  let contentHeight = bookRef.value ? bookRef.value.offsetHeight : containerRect.height

  if (pageFlipInstance.value) {
    const rect = pageFlipInstance.value.getBoundsRect()
    const orientation = pageFlipInstance.value.getOrientation()
    const pageIndex = pageFlipInstance.value.getCurrentPageIndex()
    const total = pageFlipInstance.value.getPageCount()
    const isSingleCover = orientation === 'portrait' || pageIndex === 0 || pageIndex >= total - 1
    contentWidth = isSingleCover ? rect.pageWidth : rect.width
    contentHeight = rect.height
  }

  const maxX = Math.abs(contentWidth * scale - containerRect.width) / 2 + 24
  const maxY = Math.abs(contentHeight * scale - containerRect.height) / 2 + 24
  return { maxX, maxY }
}

const clampValue = (val, min, max) => Math.min(max, Math.max(min, val))

const clampPan = () => {
  if (zoomLevel.value <= MIN_ZOOM) {
    panX.value = 0
    panY.value = 0
    return
  }
  const { maxX, maxY } = getPanBounds(zoomLevel.value)
  panX.value = clampValue(panX.value, -maxX, maxX)
  panY.value = clampValue(panY.value, -maxY, maxY)
}

const applyZoom = (targetZoom, focalClientX = null, focalClientY = null) => {
  const newZoom = clampValue(Math.round(targetZoom * 100) / 100, MIN_ZOOM, MAX_ZOOM)
  const oldZoom = zoomLevel.value

  if (newZoom <= MIN_ZOOM) {
    zoomLevel.value = MIN_ZOOM
    panX.value = 0
    panY.value = 0
    return
  }

  if (focalClientX !== null && focalClientY !== null && bookContainerRef.value) {
    const rect = bookContainerRef.value.getBoundingClientRect()
    const relX = focalClientX - (rect.left + rect.width / 2)
    const relY = focalClientY - (rect.top + rect.height / 2)
    const ratio = newZoom / oldZoom
    panX.value = relX - (relX - panX.value) * ratio
    panY.value = relY - (relY - panY.value) * ratio
  } else {
    const ratio = newZoom / oldZoom
    panX.value = panX.value * ratio
    panY.value = panY.value * ratio
  }

  zoomLevel.value = newZoom
  clampPan()
}

const zoomIn = () => {
  applyZoom(zoomLevel.value + ZOOM_STEP)
}

const zoomOut = () => {
  applyZoom(zoomLevel.value - ZOOM_STEP)
}

const resetZoom = () => {
  zoomLevel.value = MIN_ZOOM
  panX.value = 0
  panY.value = 0
  isPanning.value = false
  isPinching.value = false
}

const handleWheel = (e) => {
  const delta = e.deltaY < 0 ? 0.15 : -0.15
  applyZoom(zoomLevel.value + delta, e.clientX, e.clientY)
}

const handleDoubleClick = () => {
  if (zoomLevel.value > MIN_ZOOM) {
    resetZoom()
  }
}

const onWindowMouseMove = (e) => {
  if (!isPanning.value) return
  panX.value = panOriginX + (e.clientX - panStartX)
  panY.value = panOriginY + (e.clientY - panStartY)
  clampPan()
}

const onWindowMouseUp = () => {
  isPanning.value = false
  stopWindowPanListeners()
}

const stopWindowPanListeners = () => {
  window.removeEventListener('mousemove', onWindowMouseMove, true)
  window.removeEventListener('mouseup', onWindowMouseUp, true)
  window.removeEventListener('blur', onWindowMouseUp)
}

const handleMouseDownCapture = (e) => {
  if (zoomLevel.value <= MIN_ZOOM) return
  e.stopPropagation()
  e.preventDefault()
  if (e.button !== 0) return
  isPanning.value = true
  panStartX = e.clientX
  panStartY = e.clientY
  panOriginX = panX.value
  panOriginY = panY.value
  window.addEventListener('mousemove', onWindowMouseMove, true)
  window.addEventListener('mouseup', onWindowMouseUp, true)
  window.addEventListener('blur', onWindowMouseUp)
}

const handleMouseMoveCapture = (e) => {
  if (zoomLevel.value <= MIN_ZOOM) return
  e.stopPropagation()
}

const handleMouseUpCapture = (e) => {
  if (zoomLevel.value <= MIN_ZOOM) return
  e.stopPropagation()
}

const getTouchDistance = (touches) => {
  const dx = touches[0].clientX - touches[1].clientX
  const dy = touches[0].clientY - touches[1].clientY
  return Math.hypot(dx, dy)
}

const getTouchMidpoint = (touches) => {
  return {
    x: (touches[0].clientX + touches[1].clientX) / 2,
    y: (touches[0].clientY + touches[1].clientY) / 2
  }
}

const cancelPageFlipTouch = () => {
  if (!pageFlipInstance.value) return
  pageFlipInstance.value.isUserTouch = false
  pageFlipInstance.value.isUserMove = false
  const ui = pageFlipInstance.value.getUI?.()
  if (ui && 'touchPoint' in ui) {
    ui.touchPoint = null
  }
}

const handleTouchStartCapture = (e) => {
  if (e.touches.length === 2) {
    e.stopPropagation()
    e.preventDefault()
    cancelPageFlipTouch()
    isPinching.value = true
    isPanning.value = false
    pinchStartDistance = getTouchDistance(e.touches)
    pinchStartZoom = zoomLevel.value
    return
  }

  if (zoomLevel.value > MIN_ZOOM && e.touches.length === 1) {
    e.stopPropagation()
    e.preventDefault()
    isPanning.value = true
    panStartX = e.touches[0].clientX
    panStartY = e.touches[0].clientY
    panOriginX = panX.value
    panOriginY = panY.value
  }
}

const handleTouchMoveCapture = (e) => {
  if (isPinching.value && e.touches.length === 2) {
    e.stopPropagation()
    e.preventDefault()
    const currentDistance = getTouchDistance(e.touches)
    if (pinchStartDistance > 0) {
      const midpoint = getTouchMidpoint(e.touches)
      const targetZoom = pinchStartZoom * (currentDistance / pinchStartDistance)
      applyZoom(targetZoom, midpoint.x, midpoint.y)
    }
    return
  }

  if (zoomLevel.value > MIN_ZOOM && isPanning.value && e.touches.length === 1) {
    e.stopPropagation()
    e.preventDefault()
    panX.value = panOriginX + (e.touches[0].clientX - panStartX)
    panY.value = panOriginY + (e.touches[0].clientY - panStartY)
    clampPan()
  }
}

const handleTouchEndCapture = (e) => {
  if (isPinching.value) {
    e.stopPropagation()
    if (e.touches.length < 2) {
      isPinching.value = false
      if (e.touches.length === 1 && zoomLevel.value > MIN_ZOOM) {
        isPanning.value = true
        panStartX = e.touches[0].clientX
        panStartY = e.touches[0].clientY
        panOriginX = panX.value
        panOriginY = panY.value
      }
    }
    return
  }

  if (zoomLevel.value > MIN_ZOOM) {
    e.stopPropagation()
    if (e.touches.length === 0) {
      isPanning.value = false
    }
  }
}

const handleKeyDown = (e) => {
  if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return
  showControlsTemporarily()
  if (e.key === '+' || e.key === '=') {
    e.preventDefault()
    zoomIn()
  } else if (e.key === '-' || e.key === '_') {
    e.preventDefault()
    zoomOut()
  } else if (e.key === '0') {
    e.preventDefault()
    resetZoom()
  }
}

// Control methods
const goToFirst = () => {
  if (pageFlipInstance.value) pageFlipInstance.value.flip(0)
}

const goToPrev = () => {
  if (pageFlipInstance.value) {
    preloadAdjacentPages(Math.max(0, currentPageIndex.value - 2))
    pageFlipInstance.value.flipPrev('bottom')
  }
}

const goToNext = () => {
  if (pageFlipInstance.value) {
    preloadAdjacentPages(currentPageIndex.value + 2)
    pageFlipInstance.value.flipNext('bottom')
  }
}

const goToLast = () => {
  if (pageFlipInstance.value) {
    const totalPages = pageFlipInstance.value.getPageCount()
    pageFlipInstance.value.flip(totalPages - 1)
  }
}

const toggleAutoPlay = () => {
  if (isAutoPlaying.value) {
    stopAutoPlay()
  } else {
    startAutoPlay()
  }
}

const startAutoPlay = () => {
  isAutoPlaying.value = true
  autoPlayInterval = setInterval(() => {
    if (pageFlipInstance.value) {
      const current = pageFlipInstance.value.getCurrentPageIndex()
      const total = pageFlipInstance.value.getPageCount()
      if (current >= total - 1) {
        pageFlipInstance.value.flip(0)
      } else {
        pageFlipInstance.value.flipNext('bottom')
      }
    }
  }, 3000)
}

const stopAutoPlay = () => {
  isAutoPlaying.value = false
  if (autoPlayInterval) {
    clearInterval(autoPlayInterval)
    autoPlayInterval = null
  }
}

const toggleMusic = () => {
  if (!audioRef.value) return
  
  if (isMusicPlaying.value) {
    audioRef.value.pause()
    isMusicPlaying.value = false
  } else {
    audioRef.value.play().then(() => {
      isMusicPlaying.value = true
    }).catch(err => {
      console.error("Audio playback failed:", err)
    })
  }
}

const toggleMaximize = () => {
  if (!document.fullscreenElement) {
    if (wrapperRef.value.requestFullscreen) {
      wrapperRef.value.requestFullscreen()
    }
    isMaximized.value = true
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen()
    }
    isMaximized.value = false
  }
}

const handleFullscreenChange = () => {
  isMaximized.value = !!document.fullscreenElement
  nextTick(() => {
    fitBookToContainer()
    clampPan()
  })
}

const handleBeforeInstallPrompt = (e) => {
  e.preventDefault()
  deferredInstallPrompt.value = e
}

const handleAppInstalled = () => {
  isAppInstalled.value = true
  deferredInstallPrompt.value = null
  showIOSInstallTip.value = false
}

const handleInstallApp = async () => {
  if (deferredInstallPrompt.value) {
    deferredInstallPrompt.value.prompt()
    try {
      await deferredInstallPrompt.value.userChoice
    } catch {
      // Ignore userChoice rejection
    }
    deferredInstallPrompt.value = null
    return
  }

  if (isIOSDevice.value) {
    showIOSInstallTip.value = !showIOSInstallTip.value
  }
}

onMounted(() => {
  isAppInstalled.value =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  isIOSDevice.value =
    /iphone|ipad|ipod/i.test(window.navigator.userAgent) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1)

  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
  window.addEventListener('appinstalled', handleAppInstalled)
  document.addEventListener('fullscreenchange', handleFullscreenChange)
  window.addEventListener('resize', handleResize)
  window.addEventListener('keydown', handleKeyDown)
  scheduleControlsHide()
})
</script>

<style scoped>
.flipbook-wrapper {
  position: relative;
  width: 100vw;
  height: 100dvh;
  max-width: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: var(--bg-color);
  background-image: var(--bg-gradient);
  padding: 0;
  box-sizing: border-box;
  overflow: hidden;
}

.flipbook-wrapper.maximized {
  width: 100vw;
  height: 100dvh;
  max-width: none;
  background: var(--bg-gradient);
}

.loading-state {
  flex-grow: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: var(--text-color);
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0% { opacity: 0.5; }
  50% { opacity: 1; }
  100% { opacity: 0.5; }
}

.book-container {
  width: 100%;
  height: 100%;
  flex-grow: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 12px;
  min-height: 0; /* Ensures flex container can shrink if controls wrap */
  position: relative;
}

.book-container.is-zoomed {
  overflow: hidden;
  cursor: grab;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}

.book-container.is-zoomed.is-panning {
  cursor: grabbing;
}

.book-container.is-zoomed :deep(*) {
  cursor: inherit !important;
  -webkit-user-drag: none;
}

.book-zoom-layer {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  transform-origin: center center;
  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.book-zoom-layer.no-transition {
  transition: none;
}

#flipbook {
  position: relative;
  transition: transform 0.6s cubic-bezier(0.645, 0.045, 0.355, 1);
  touch-action: pan-y; /* Prevent browser swipe-to-go-back; pinch-zoom is handled cleanly by the zoom layer */
}

/* Hardcover outer book border when open */
#flipbook::before {
  content: "";
  position: absolute;
  inset: -6px;
  border-radius: 6px;
  background: linear-gradient(135deg, #dcc9cc 0%, #c4acb0 50%, #dcc9cc 100%);
  border: 1.5px solid rgba(115, 78, 84, 0.45);
  box-shadow:
    0 16px 40px rgba(45, 24, 28, 0.26),
    0 4px 12px rgba(45, 24, 28, 0.14),
    inset 0 1px 1px rgba(255, 255, 255, 0.6);
  pointer-events: none;
  z-index: 0;
  opacity: 0;
  transition: opacity 0.3s ease;
}

#flipbook.book-open::before {
  opacity: 1;
}

/* Realistic middle spine crease and gutter shadow when the book is open */
#flipbook::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 9%;
  min-width: 36px;
  max-width: 90px;
  transform: translateX(-50%);
  background: linear-gradient(
    to right,
    rgba(0, 0, 0, 0) 0%,
    rgba(25, 14, 16, 0.06) 22%,
    rgba(25, 14, 16, 0.16) 42%,
    rgba(15, 8, 10, 0.34) 49.2%,
    rgba(10, 5, 6, 0.45) 50%,
    rgba(255, 255, 255, 0.14) 51.2%,
    rgba(25, 14, 16, 0.15) 58%,
    rgba(25, 14, 16, 0.05) 78%,
    rgba(0, 0, 0, 0) 100%
  );
  pointer-events: none;
  z-index: 4;
  opacity: 0;
  transition: opacity 0.3s ease;
}

#flipbook.book-open::after {
  opacity: 1;
}

.book-container.is-zoomed #flipbook {
  touch-action: none;
}

.page {
  background-color: #fafafa;
  border: solid 1px rgba(115, 78, 84, 0.24);
  overflow: hidden;
  /* Placeholder for empty images */
  display: flex;
  justify-content: center;
  align-items: center;
  color: #ccc;
  font-size: 2rem;
  box-shadow: 0 6px 18px rgba(45, 24, 28, 0.16);
}

/* Specific styles for hard covers */
.page[data-density="hard"] {
  background-color: #f4eef0;
  border: solid 3px #d2bec2;
  outline: 1px solid rgba(115, 78, 84, 0.38);
  box-shadow:
    0 14px 32px rgba(45, 24, 28, 0.24),
    0 4px 10px rgba(45, 24, 28, 0.14);
}

.page-content {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  background-color: #eee;
}

/* Loading Spinner (Wedding Theme Emojis & Flowers) */
.page-content::before {
  content: "❤️"; /* Fallback */
  position: absolute;
  font-size: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1;
}

/* Randomize emojis and assign different random movement animations */
.page:nth-child(8n+1) .page-content::before { content: "🌸"; animation: float1 3s ease-in-out infinite alternate; }
.page:nth-child(8n+2) .page-content::before { content: "💍"; animation: float2 3.5s ease-in-out infinite alternate; }
.page:nth-child(8n+3) .page-content::before { content: "✨"; animation: float3 2.5s ease-in-out infinite alternate; }
.page:nth-child(8n+4) .page-content::before { content: "🌻"; animation: float1 4s ease-in-out infinite alternate-reverse; }
.page:nth-child(8n+5) .page-content::before { content: "💐"; animation: float2 3s ease-in-out infinite alternate-reverse; }
.page:nth-child(8n+6) .page-content::before { content: "🌹"; animation: float3 4.5s ease-in-out infinite alternate; }
.page:nth-child(8n+7) .page-content::before { content: "💖"; animation: float1 2.8s ease-in-out infinite alternate; }
.page:nth-child(8n+8) .page-content::before { content: "❤️"; animation: float2 3.2s ease-in-out infinite alternate-reverse; }

/* Hide spinner once image is loaded */
.page-content:has(.page-image.loaded)::before {
  display: none;
  animation: none;
}

@keyframes float1 {
  0%   { transform: translate(0px, 0px) scale(1) rotate(0deg); }
  33%  { transform: translate(15px, -20px) scale(1.1) rotate(15deg); }
  66%  { transform: translate(-10px, 15px) scale(0.9) rotate(-10deg); }
  100% { transform: translate(-20px, -10px) scale(1.2) rotate(-20deg); }
}

@keyframes float2 {
  0%   { transform: translate(0px, 0px) scale(1) rotate(0deg); }
  33%  { transform: translate(-15px, -15px) scale(1.2) rotate(-15deg); }
  66%  { transform: translate(20px, 10px) scale(0.9) rotate(20deg); }
  100% { transform: translate(10px, -20px) scale(1.1) rotate(10deg); }
}

@keyframes float3 {
  0%   { transform: translate(0px, 0px) scale(1) rotate(0deg); }
  33%  { transform: translate(20px, 15px) scale(0.9) rotate(25deg); }
  66%  { transform: translate(-15px, -20px) scale(1.2) rotate(-15deg); }
  100% { transform: translate(-10px, 20px) scale(1) rotate(-5deg); }
}

.page-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  position: relative;
  z-index: 2;
  opacity: 0;
  transition: opacity 0.4s ease-in-out;
}

.page-image.loaded {
  opacity: 1;
}

/* Ensure missing image icon looks clean */
img.page-image:-moz-loading {
  visibility: hidden;
}

.controls-container {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  width: max-content;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  z-index: 100;
  max-width: calc(100vw - 16px); /* Ensures at least 8px space from window edges */
  background: var(--control-bg);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid var(--control-border);
  box-shadow: 0 6px 24px 0 rgba(0, 0, 0, 0.24);
  transition: opacity 0.35s ease, transform 0.35s ease;
}

.controls-container.controls-hidden {
  opacity: 0;
  transform: translateX(-50%) translateY(14px);
  pointer-events: none;
}

.control-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  color: var(--text-color);
  background: rgba(255, 255, 255, 0.08);
}

.control-btn :deep(svg) {
  width: 15px;
  height: 15px;
}

.control-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  color: var(--accent-color);
}

.control-btn:disabled,
.zoom-reset-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
  transform: none;
}

.control-btn:disabled:hover,
.zoom-reset-btn:disabled:hover {
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-color);
  opacity: 0.35;
  transform: none;
}

.zoom-reset-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 40px;
  height: 28px;
  padding: 0 6px;
  border-radius: 14px;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-color);
  background: rgba(255, 255, 255, 0.08);
  font-variant-numeric: tabular-nums;
}

.zoom-reset-btn:not(:disabled):hover {
  background: rgba(255, 255, 255, 0.15);
  color: var(--accent-color);
}

.zoom-reset-btn.is-zoomed {
  color: var(--accent-color);
  background: rgba(197, 131, 142, 0.18);
}

.play-btn {
  width: 34px;
  height: 34px;
  background: var(--accent-color);
  color: white;
  box-shadow: 0 3px 10px rgba(59, 130, 246, 0.35);
}

.play-btn :deep(svg) {
  width: 16px;
  height: 16px;
}

.play-btn:hover {
  background: #2563eb;
  color: white;
}

.play-btn.active {
  background: #ef4444; 
  box-shadow: 0 4px 15px rgba(239, 68, 68, 0.4);
}

.play-btn.active:hover {
  background: #dc2626;
}

.music-btn.music-on {
  color: #10b981; /* Green when on */
}

.install-btn {
  color: var(--accent-color);
  background: rgba(197, 131, 142, 0.16);
}

.ios-install-tip {
  position: absolute;
  bottom: 58px;
  left: 50%;
  transform: translateX(-50%);
  width: max-content;
  max-width: calc(100vw - 24px);
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 14px;
  font-size: 0.78rem;
  color: var(--text-color);
  z-index: 110;
}

.ios-tip-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
}

.ios-tip-close :deep(svg) {
  width: 13px;
  height: 13px;
}

.divider {
  width: 1px;
  height: 16px;
  background: var(--control-border);
}

@media (max-width: 768px) {
  .flipbook-wrapper {
    width: 100vw;
    height: 100dvh;
  }
  
  .controls-container {
    bottom: 10px;
    padding: 5px 10px;
    gap: 5px;
  }
  
  .control-btn {
    width: 28px;
    height: 28px;
  }

  .control-btn :deep(svg) {
    width: 14px;
    height: 14px;
  }

  .zoom-reset-btn {
    min-width: 36px;
    height: 26px;
    font-size: 0.68rem;
  }
  
  .play-btn {
    width: 32px;
    height: 32px;
  }

  .play-btn :deep(svg) {
    width: 15px;
    height: 15px;
  }
}
</style>
