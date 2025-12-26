'use client'

import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect } from 'react'

// Fix default marker icons in Next.js + Leaflet
const defaultIcon = L.icon({
  iconUrl: '/leaflet/marker-icon.png',
  iconRetinaUrl: '/leaflet/marker-icon-2x.png',
  shadowUrl: '/leaflet/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41]
});

// Inner Component to handle Map Animations
function MapController({ selectedShop }) {
  const map = useMap()

  useEffect(() => {
    if (selectedShop) {
      map.flyTo([selectedShop.lat, selectedShop.lng], 16, {
        animate: true,
        duration: 1.5
      })
    }
  }, [selectedShop, map])

  return null
}

export default function MapComponent({ shops = [], selectedShop, onMarkerClick, userLoc }) {
  const position = [-3.3186, 114.5944] // Center of Banjarmasin

  const createMarkerIcon = (status, isSelected) => {
    let colorHex = '#9CA3AF' // gray
    if (status === 'sepi') colorHex = '#7ED7C1' // brand-teal
    if (status === 'sedang') colorHex = '#F7D060' // brand-yellow
    if (status === 'ramai') colorHex = '#F4A261' // brand-busy
    if (status === 'full') colorHex = '#EF476F' // brand-full

    const scale = isSelected ? 'scale-125 z-50 ring-4 ring-white' : 'hover:scale-110'
    const size = isSelected ? [48, 48] : [32, 32]
    const anchor = isSelected ? [24, 24] : [16, 16]

    return L.divIcon({
      className: 'custom-marker',
      html: `<div style="background-color: ${colorHex};" class="w-full h-full rounded-full border-4 border-white shadow-lg flex items-center justify-center transform transition-all duration-300 cursor-pointer ${scale}">
              <span class="sr-only">${status}</span>
              ${isSelected ? '<div class="absolute -bottom-2 w-0 h-0 border-l-[8px] border-l-transparent border-t-[12px] border-t-white border-r-[8px] border-r-transparent"></div>' : ''}
            </div>`,
      iconSize: size,
      iconAnchor: anchor,
      popupAnchor: [0, -16]
    })
  }

  const userIcon = L.divIcon({
    className: 'user-marker',
    html: `<div class="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg relative">
              <div class="absolute -inset-2 bg-blue-500 rounded-full animate-ping opacity-30"></div>
            </div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  })

  return (
    <div className="w-full h-full relative z-0">
      <MapContainer
        center={position}
        zoom={13}
        scrollWheelZoom={true}
        className="w-full h-full z-0 outline-none"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        <MapController selectedShop={selectedShop} />

        {userLoc && (
          <Marker position={[userLoc.lat, userLoc.lng]} icon={userIcon} interactive={false} />
        )}

        {shops.map((shop) => (
          <Marker
            key={shop.id}
            position={[shop.lat, shop.lng]}
            icon={createMarkerIcon(shop.status, selectedShop?.id === shop.id)}
            eventHandlers={{
              click: () => onMarkerClick && onMarkerClick(shop)
            }}
          />
        ))}
      </MapContainer>
    </div>
  )
}
