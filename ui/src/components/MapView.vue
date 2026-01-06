<template>
  <div class="map-view">
    <div id="map" class="map-view__container"></div>
  </div>
</template>

<script setup>
import { onMounted, watch } from 'vue'
import { useMap } from '../composables/useMap'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import 'leaflet.markercluster'
import 'leaflet.heat'

const props = defineProps({
  nodes: {
    type: Array,
    default: () => []
  },
  dark: Boolean,
  filters: Object,
  heatmap: Boolean
})

const {
  initializeMap,
  updateMapTheme,
  toggleHeatmap,
  setStaticNodes
} = useMap(props)

onMounted(() => {
  initializeMap()
  setStaticNodes(props.nodes)
  toggleHeatmap(props.heatmap)
  updateMapTheme()
})

watch(() => props.nodes, (nodes) => {
  setStaticNodes(nodes || [])
  toggleHeatmap(props.heatmap)
}, { deep: true })

watch(() => props.heatmap, (enabled) => {
  toggleHeatmap(enabled)
})

watch(() => props.dark, () => {
  updateMapTheme()
})
</script>

<style scoped>
.map-view {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  background: #1a1a2e;
}

.dark .map-view {
  background: #0d0f14;
}

.light .map-view {
  background: #e5e7eb;
}

.map-view__container {
  width: 100%;
  height: 100%;
}

/* Override Leaflet's default icon styles */
.leaflet-div-icon {
  background: none !important;
  border: none !important;
}

/* Client icon specific styles */
.node-icon {
  contain: strict;
}

/* Popup Styles */
.popup {
  padding: 0.5rem;
}

.popup__header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.popup__icon {
  font-size: 1.2rem;
}

.popup__location,
.popup__id {
  font-weight: 600;
}

.popup__content {
  font-size: 0.9rem;
  color: #6b7280;
}

.dark .popup__content {
  color: #9ca3af;
}
</style>