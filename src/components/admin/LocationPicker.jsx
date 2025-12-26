'use client'

import { useState, useMemo, useRef, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

// Fix Marker Icon
const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})

function MapController({ center }) {
  const map = useMap()
  useEffect(() => {
    if (center) {
      map.flyTo(center, map.getZoom())
    }
  }, [center, map])
  return null
}

function DraggableMarker({ position, onChange }) {
  const markerRef = useRef(null)

  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current
        if (marker != null) {
          onChange(marker.getLatLng())
        }
      },
      click() {
        // Maybe allow click?
      }
    }),
    [onChange]
  )

  return (
    <Marker
      draggable={true}
      eventHandlers={eventHandlers}
      position={position}
      ref={markerRef}
      icon={defaultIcon}
    />
  )
}

function ClickHandler({ onChange }) {
  useMapEvents({
    click(e) {
      onChange(e.latlng)
    }
  })
  return null
}

export default function LocationPicker({ lat, lng, onLocationChange }) {
  const defaultCenter = [-3.3186, 114.5944] // Banjarmasin
  const position = (lat && lng) ? [lat, lng] : defaultCenter

  const handleChange = (latlng) => {
    onLocationChange(latlng.lat, latlng.lng)
  }

  return (
    <div className="w-full h-[300px] rounded-xl overflow-hidden shadow-inner border border-gray-300 relative z-0">
      <MapContainer
        center={position}
        zoom={15}
        style={{ height: '100%', width: '100%' }}
        className="z-0"
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          attribution='&copy; OpenStreetMap'
        />
        <MapController center={position} />
        <DraggableMarker position={position} onChange={handleChange} />
        <ClickHandler onChange={handleChange} />
      </MapContainer>
      <div className="absolute bottom-2 left-2 bg-white/90 px-3 py-1 rounded-lg text-[10px] font-bold z-[1000] pointer-events-none shadow-sm">
        📍 Geser Marker / Klik Peta untuk set lokasi
      </div>
    </div>
  )
}
