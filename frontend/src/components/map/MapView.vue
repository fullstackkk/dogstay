<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Ad } from '@/types';

interface Props {
  ads: Ad[];
  center?: [number, number];
  zoom?: number;
}

const props = withDefaults(defineProps<Props>(), {
  center: () => [55.7558, 37.6173], // Moscow
  zoom: 11,
});

const emit = defineEmits<{
  markerClick: [ad: Ad];
  mapMove: [bounds: { north: number; south: number; east: number; west: number }];
}>();

const mapContainer = ref<HTMLDivElement | null>(null);
let map: L.Map | null = null;
let markersLayer: L.LayerGroup | null = null;

// Custom marker icons
const createIcon = (type: 'looking' | 'offering') => {
  const color = type === 'looking' ? '#f59e0b' : '#22c55e';
  const emoji = type === 'looking' ? '🐶' : '🏠';
  
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background: ${color};
        width: 36px;
        height: 36px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        border: 2px solid white;
      ">${emoji}</div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
};

function initMap() {
  if (!mapContainer.value) return;

  map = L.map(mapContainer.value, {
    center: props.center,
    zoom: props.zoom,
    zoomControl: false,
  });

  // Add tile layer (OpenStreetMap)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19,
  }).addTo(map);

  // Add zoom control to bottom right
  L.control.zoom({ position: 'bottomright' }).addTo(map);

  // Create markers layer
  markersLayer = L.layerGroup().addTo(map);

  // Listen for map move
  map.on('moveend', () => {
    if (!map) return;
    const bounds = map.getBounds();
    emit('mapMove', {
      north: bounds.getNorth(),
      south: bounds.getSouth(),
      east: bounds.getEast(),
      west: bounds.getWest(),
    });
  });

  // Add initial markers
  updateMarkers();
}

function updateMarkers() {
  if (!markersLayer) return;

  markersLayer.clearLayers();

  props.ads.forEach((ad) => {
    if (ad.latitude && ad.longitude) {
      const marker = L.marker([ad.latitude, ad.longitude], {
        icon: createIcon(ad.type),
      });

      // Create popup content
      const popupContent = `
        <div class="p-2 min-w-[200px]">
          <div class="font-semibold text-sm mb-1">${ad.title}</div>
          <div class="text-xs text-gray-500 mb-2">
            ${ad.type === 'looking' ? 'Ищу передержку' : 'Предлагаю передержку'}
          </div>
          ${ad.price ? `<div class="text-primary-600 font-bold">${ad.price.toLocaleString('ru-RU')} ₽/день</div>` : ''}
        </div>
      `;

      marker.bindPopup(popupContent, {
        closeButton: false,
        className: 'custom-popup',
      });

      marker.on('click', () => {
        emit('markerClick', ad);
      });

      markersLayer?.addLayer(marker);
    }
  });
}

function centerOnLocation() {
  if (!map) return;

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        map?.setView([latitude, longitude], 14);
      },
      (error) => {
        console.error('Geolocation error:', error);
      }
    );
  }
}

// Watch for ads changes
watch(() => props.ads, updateMarkers, { deep: true });

onMounted(initMap);

onUnmounted(() => {
  if (map) {
    map.remove();
    map = null;
  }
});

defineExpose({ centerOnLocation });
</script>

<template>
  <div class="relative w-full h-full pb-20">
    <div ref="mapContainer" class="w-full h-full" />
    
    <!-- Location button -->
    <button
      @click="centerOnLocation"
      class="absolute bottom-20 right-3 z-[1000] bg-white p-3 rounded-full shadow-lg hover:bg-gray-50 active:scale-95 transition-transform"
    >
      📍
    </button>
  </div>
</template>

<style>
/* Limit Leaflet z-index to prevent overlapping navigation */
.leaflet-container {
  z-index: 1 !important;
}

.leaflet-control {
  z-index: 100 !important;
}

.leaflet-popup-pane {
  z-index: 200 !important;
}

.leaflet-top,
.leaflet-bottom {
  z-index: 100 !important;
}

.custom-marker {
  background: transparent;
  border: none;
}

.custom-popup .leaflet-popup-content-wrapper {
  border-radius: 12px;
  padding: 0;
}

.custom-popup .leaflet-popup-content {
  margin: 0;
}

.custom-popup .leaflet-popup-tip {
  display: none;
}
</style>

