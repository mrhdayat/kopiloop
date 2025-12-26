'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Save, MapPin, Link as LinkIcon, Wand2, Clock, DollarSign, Image as ImageIcon, FileText } from 'lucide-react'
import { useToast } from '@/components/ui/KopiToast'
import { supabase } from '@/lib/supabase'

import dynamic from 'next/dynamic'

// Dynamic import for Map to avoid SSR issues
const LocationPicker = dynamic(() => import('./LocationPicker'), {
  ssr: false,
  loading: () => <div className="w-full h-[300px] bg-gray-100 animate-pulse rounded-xl flex items-center justify-center text-gray-400">Loading Map...</div>
})

export default function CoffeeShopForm({ initialData = null, onSuccess, onClose }) {
  const { addToast } = useToast()
  // ... (rest of state)

  // ... (rest of searchLocation)

  // Update handleLocationChange for map
  const handleMapChange = (lat, lng) => {
    setFormData(prev => ({ ...prev, lat, lng }))
  }

  // ...
  const [loading, setLoading] = useState(false)
  const [gmapsUrl, setGmapsUrl] = useState('')

  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    description: initialData?.description || '',
    address: initialData?.address || '',
    lat: initialData?.lat || '',
    lng: initialData?.lng || '',
    open_time: initialData?.open_time || '08:00',
    close_time: initialData?.close_time || '22:00',
    avg_price_min: initialData?.avg_price_min || 15000,
    avg_price_max: initialData?.avg_price_max || 50000,
    images: initialData?.images?.[0] || '', // Simple single URL for MVP
    menu_images: initialData?.menu_images?.[0] || '',
    facilities: {
      wifi: initialData?.has_wifi || false,
      power: initialData?.has_power_outlet || false,
      halal: initialData?.halal || false,
      ac: initialData?.has_ac || false
    }
  })

  // Auto-fill from Google Maps URL
  const parseGmapsUrl = () => {
    if (!gmapsUrl) return

    // Pattern 1: URL with explicit 3d and 4d coordinates (The accurate pin location)
    // Example: ...!3d-3.4406935!4d114.8371877...
    const pinRegex = /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/
    const pinMatch = gmapsUrl.match(pinRegex)

    // Pattern 2: Viewport center (The @ part) - Less accurate but backup
    const viewRegex = /@(-?\d+\.\d+),(-?\d+\.\d+)/
    const viewMatch = gmapsUrl.match(viewRegex)

    if (pinMatch) {
      setFormData(prev => ({
        ...prev,
        lat: pinMatch[1],
        lng: pinMatch[2]
      }))
      addToast('Koordinat PIN Akurat berhasil ditarik! 🎯', 'success')
    } else if (viewMatch) {
      setFormData(prev => ({
        ...prev,
        lat: viewMatch[1],
        lng: viewMatch[2]
      }))
      addToast('Koordinat layat (View) diambil. Pastikan pin pas di tengah ya! ⚠️', 'info')
    } else {
      addToast('Format link tidak dikenali. Pastikan copy link lengkap dari browser.', 'error')
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleFacilityChange = (key) => {
    setFormData(prev => ({
      ...prev,
      facilities: { ...prev.facilities, [key]: !prev.facilities[key] }
    }))
  }

  const validate = () => {
    if (!formData.name) {
      addToast('Nama tempat wajib diisi ya.', 'error')
      return false
    }
    if (!formData.lat || !formData.lng) {
      addToast('Lokasi belum ada. Paste link Gmaps biar gampang!', 'error')
      return false
    }
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)

    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        address: formData.address,
        lat: parseFloat(formData.lat),
        lng: parseFloat(formData.lng),
        open_time: formData.open_time,
        close_time: formData.close_time,
        avg_price_min: parseInt(formData.avg_price_min),
        avg_price_max: parseInt(formData.avg_price_max),
        has_wifi: formData.facilities.wifi,
        has_power_outlet: formData.facilities.power,
        halal: formData.facilities.halal,
        has_ac: formData.facilities.ac,
        images: formData.images ? [formData.images] : [],
        menu_images: formData.menu_images ? [formData.menu_images] : [],
      }

      let error
      if (initialData?.id) {
        // Setup Real Update
        const { error: updateError } = await supabase
          .from('coffee_shops')
          .update(payload)
          .eq('id', initialData.id)
        error = updateError
      } else {
        // Setup Real Insert
        const { error: insertError } = await supabase
          .from('coffee_shops')
          .insert([payload])
        error = insertError
      }

      if (error) throw error

      addToast(initialData ? 'Data berhasil diperbarui ke Server' : 'Data Live! Tersimpan ke Database 🚀', 'success')
      onSuccess(payload)
      onClose()

    } catch (error) {
      console.error('Supabase Error:', error)
      addToast(`Gagal: ${error.message || 'Cek koneksi Supabase Anda'}`, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-white rounded-3xl p-6 md:p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative"
    >
      <button
        onClick={onClose}
        className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition-colors"
      >
        <X className="w-6 h-6 text-gray-400" />
      </button>

      <h2 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
        {initialData ? 'Edit Data Admin 🛠️' : 'Tambah Spot Baru ☕'}
      </h2>
      <p className="text-gray-500 mb-8 text-sm">
        Pastikan data yang diinput sesuai dengan kondisi real di lapangan (Gmaps Standard).
      </p>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">

        {/* Left Column: Basic Info */}
        <div className="space-y-6">
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
            <label className="block text-sm font-bold text-gray-700 mb-2">Nama Tempat</label>
            <div className="flex gap-2">
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Contoh: Kopi Senja Ahmad Yani"
                className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/20 outline-none font-medium text-gray-900"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!formData.name) return addToast("Isi nama tempat dulu!", "error")

                  try {
                    const loadingToast = addToast("Mencari titik koordinat...", "info")
                    const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(formData.name + " Banjarmasin")}&format=json&limit=1`)
                    const data = await res.json()

                    if (data && data.length > 0) {
                      const place = data[0]
                      setFormData(prev => ({
                        ...prev,
                        lat: place.lat,
                        lng: place.lon,
                        address: prev.address || place.display_name // Only overwrite if empty? No, maybe overwrite.
                      }))
                      addToast("Lokasi ditemukan! Koordinat terisi otomatis.", "success")
                    } else {
                      addToast("Lokasi tidak ditemukan di database OpenStreetMap. Coba nama lebih spesifik atau pakai Link Gmaps.", "error")
                    }
                  } catch (err) {
                    addToast("Gagal mencari lokasi.", "error")
                  }
                }}
                className="bg-brand-teal text-white px-4 rounded-xl font-bold text-sm hover:bg-teal-700 transition-colors flex items-center gap-1 whitespace-nowrap shadow-sm"
                title="Cari koordinat otomatis di OpenStreetMap"
              >
                <MapPin className="w-4 h-4" /> Cari
              </button>
            </div>
            <p className="text-[10px] text-gray-500 mt-1 ml-1">*Klik Cari untuk mengisi Latitude/Longitude otomatis.</p>
          </div>

          <div className="rounded-xl overflow-hidden border border-gray-200 shadow-sm">
            <div className="bg-gray-100 px-4 py-2 text-xs font-bold text-gray-500 border-b border-gray-200 flex justify-between items-center">
              <span>📍 TITIK LOKASI (Geser Pin untuk Koreksi)</span>
              <span className="font-mono text-[10px]">{formData.lat ? `${parseFloat(formData.lat).toFixed(5)}, ${parseFloat(formData.lng).toFixed(5)}` : 'Belum ada lokasi'}</span>
            </div>
            <LocationPicker
              lat={parseFloat(formData.lat)}
              lng={parseFloat(formData.lng)}
              onLocationChange={handleMapChange}
            />
          </div>

          <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
            <label className="block text-sm font-bold text-blue-900 mb-2 flex items-center gap-2">
              <LinkIcon className="w-4 h-4" />
              Opsi B: Paste Link Google Maps
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={gmapsUrl}
                onChange={(e) => setGmapsUrl(e.target.value)}
                placeholder="Paste link Gmaps lengkap..."
                className="flex-1 px-4 py-2 rounded-lg bg-white border border-blue-200 text-sm focus:outline-none text-gray-900"
              />
              <button
                type="button"
                onClick={parseGmapsUrl}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-2"
              >
                <Wand2 className="w-4 h-4" /> Ambil
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">LATITUDE</label>
              <input
                type="number" step="any" name="lat"
                value={formData.lat} onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg bg-gray-100 border-none text-gray-900 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">LONGITUDE</label>
              <input
                type="number" step="any" name="lng"
                value={formData.lng} onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg bg-gray-100 border-none text-gray-900 font-mono text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Alamat Lengkap</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/20 outline-none h-24 resize-none text-sm text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2"><FileText className="w-4 h-4 inline mr-2" />Deskripsi Singkat</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Suasana asik buat nugas..."
              className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-brand-teal outline-none h-20 resize-none text-sm text-gray-900"
            />
          </div>
        </div>

        {/* Right Column: Details & Facilities */}
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2"><Clock className="w-4 h-4 inline mr-2" />Buka</label>
              <input
                type="time" name="open_time"
                value={formData.open_time} onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 font-bold"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Tutup</label>
              <input
                type="time" name="close_time"
                value={formData.close_time} onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2"><DollarSign className="w-4 h-4 inline mr-2" />Harga Min</label>
              <input
                type="number" name="avg_price_min"
                value={formData.avg_price_min} onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Harga Max</label>
              <input
                type="number" name="avg_price_max"
                value={formData.avg_price_max} onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 font-mono text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2"><ImageIcon className="w-4 h-4 inline mr-2" />URL Foto Utama</label>
            <div className="flex gap-2">
              <input
                type="text" name="images"
                value={formData.images} onChange={handleChange}
                placeholder="https://..."
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 text-sm"
              />
              <button
                type="button"
                onClick={() => window.open(`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(formData.name + ' cafe banjarmasin')}`, '_blank')}
                className="bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 rounded-xl border border-gray-200 transition-colors"
                title="Cari foto di Google"
              >
                🔍
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2"><ImageIcon className="w-4 h-4 inline mr-2" />URL Foto Menu</label>
            <div className="flex gap-2">
              <input
                type="text" name="menu_images"
                value={formData.menu_images} onChange={handleChange}
                placeholder="https://..."
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 text-sm"
              />
              <button
                type="button"
                onClick={() => window.open(`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(formData.name + ' menu daftar harga')}`, '_blank')}
                className="bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 rounded-xl border border-gray-200 transition-colors"
                title="Cari menu di Google"
              >
                🔍
              </button>
            </div>
          </div>


        </div>

        {/* Submit Button */}
        <div className="col-span-1 md:col-span-2 pt-6 border-t border-gray-100 flex justify-end gap-3">
          <button
            type="button" onClick={onClose}
            className="px-6 py-3 rounded-xl text-gray-500 font-bold hover:bg-gray-50 transition-colors"
          >
            Batal
          </button>
          <button
            type="submit" disabled={loading}
            className="px-8 py-3 rounded-xl bg-gray-900 text-white font-bold shadow-lg hover:bg-black hover:-translate-y-1 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? 'Menyimpan...' : (
              <>
                <Save className="w-5 h-5" />
                Simpan Data Real
              </>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  )
}
