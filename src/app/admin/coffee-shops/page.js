'use client'

import { useRef, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Edit2, Trash2, Search, LogOut, Upload as UploadIcon, Download } from 'lucide-react'
import { ToastProvider, useToast } from '@/components/ui/KopiToast'
import CoffeeShopForm from '@/components/admin/CoffeeShopForm'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import * as XLSX from 'xlsx'

function AdminPageContent() {
  const router = useRouter()
  const fileInputRef = useRef(null)
  const [shops, setShops] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingShop, setEditingShop] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const { addToast } = useToast()

  // Auth Check
  useEffect(() => {
    const isAdmin = localStorage.getItem('isAdmin')
    if (!isAdmin) {
      router.push('/admin/login')
    } else {
      setIsAuthorized(true)
    }
  }, [])

  // Load REAL Data from Supabase
  const fetchShops = async () => {
    try {
      const { data, error } = await supabase
        .from('coffee_shops')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      if (data) setShops(data)
    } catch (error) {
      console.error('Fetch error:', error)
      addToast('Gagal memuat data dari database.', 'error')
    }
  }

  useEffect(() => {
    if (isAuthorized) {
      fetchShops()
    }
  }, [isAuthorized])

  const handleLogout = () => {
    localStorage.removeItem('isAdmin')
    router.push('/admin/login')
  }

  // Bulk Import Logic (XLSX)
  const handleImport = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsImporting(true)

    try {
      const buffer = await file.arrayBuffer()
      const wb = XLSX.read(buffer)
      const ws = wb.Sheets[wb.SheetNames[0]]
      const jsonData = XLSX.utils.sheet_to_json(ws)

      if (jsonData.length === 0) throw new Error('File Excel kosong')

      // Normalize Keys and Validate
      const rows = jsonData.map(row => {
        // Normalize keys to lowercase just in case user capitalizes headers
        const cleanRow = {}
        Object.keys(row).forEach(key => {
          cleanRow[key.trim().toLowerCase()] = row[key]
        })
        return cleanRow
      }).map(r => {
        let lat = parseFloat(r.lat || r.latitude || 0)
        let lng = parseFloat(r.lng || r.longitude || 0)

        // Try parse Gmaps URL if coords missing
        // Support various column names: google_maps_link, gmaps_url, link_gmaps
        const url = r.google_maps_link || r.gmaps_url || r.link_gmaps || r.url_maps

        if ((!lat || !lng) && url && typeof url === 'string') {
          // Pattern 1: !3d... (Pin)
          const pinMatch = url.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)
          // Pattern 2: @... (View)
          const viewMatch = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)

          if (pinMatch) {
            lat = parseFloat(pinMatch[1])
            lng = parseFloat(pinMatch[2])
          } else if (viewMatch) {
            lat = parseFloat(viewMatch[1])
            lng = parseFloat(viewMatch[2])
          }
        }

        return {
          name: r.name,
          address: r.address || '',
          lat,
          lng,
          description: r.description || '',
          open_time: r.open_time || '08:00',
          close_time: r.close_time || '22:00',
          avg_price_min: parseInt(r.avg_price_min || 15000),
          avg_price_max: parseInt(r.avg_price_max || 30000),
          images: r.images ? [r.images] : [] // Simple handling
        }
      }).filter(r => r.name && r.lat && r.lng)

      if (rows.length === 0) throw new Error('Tidak ada data valid (Wajib: Name, Lat/Lng ATAU Link Gmaps)')

      // Batch Insert
      const { error } = await supabase.from('coffee_shops').insert(rows)
      if (error) throw error

      addToast(`Berhasil import ${rows.length} lokasi baru! 🚀`, 'success')
      fetchShops()

    } catch (err) {
      console.error('Import error', err)
      addToast(`Gagal Import: ${err.message}`, 'error')
    } finally {
      setIsImporting(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const downloadTemplate = () => {
    const rows = [
      {
        name: "Contoh Kopi",
        address: "Jl. Contoh No. 1",
        lat: -3.3186,
        lng: 114.5944,
        google_maps_link: "https://www.google.com/maps/place/... (Opsi jika lat/lng kosong)",
        description: "Tempat ngopi asik",
        open_time: "08:00",
        close_time: "22:00",
        avg_price_min: 15000,
        avg_price_max: 30000,
        images: "https://example.com/foto.jpg"
      }
    ]
    const ws = XLSX.utils.json_to_sheet(rows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Template Spot")
    XLSX.writeFile(wb, "Template_KopiLoop.xlsx")
  }

  const handleDelete = (id) => {
    setDeleteTarget(id)
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return

    try {
      const { error } = await supabase.from('coffee_shops').delete().eq('id', deleteTarget)
      if (error) throw error

      setShops(prev => prev.filter(s => s.id !== deleteTarget))
      addToast('Data berhasil dihapus dari database 👋', 'info')
    } catch (error) {
      addToast('Gagal menghapus data.', 'error')
    } finally {
      setDeleteTarget(null)
    }
  }

  const handleEdit = (shop) => {
    setEditingShop(shop)
    setShowForm(true)
  }

  const handleCreate = () => {
    setEditingShop(null)
    setShowForm(true)
  }

  const handleFormSuccess = (newData) => {
    fetchShops()
  }

  const filteredShops = shops.filter(shop =>
    shop.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (!isAuthorized) return null

  return (
    <div className="min-h-screen bg-[#F9FAFB] font-sans p-6 md:p-10">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard ☕</h1>
            <p className="text-gray-500">Kelola data coffeeshop KopiLoop (Database Real).</p>
          </div>
          <div className="flex gap-3">
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept=".xlsx, .xls"
              onChange={handleImport}
            />

            <button
              onClick={downloadTemplate}
              className="bg-white text-gray-400 border border-gray-100 px-3 py-3 rounded-xl hover:bg-gray-50 hover:text-gray-600 transition-colors"
              title="Download Template Excel"
            >
              <Download className="w-5 h-5" />
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isImporting}
              className="bg-white text-green-600 border border-green-200 px-4 py-3 rounded-xl font-bold hover:bg-green-50 transition-colors flex items-center gap-2"
            >
              {isImporting ? (
                <div className="w-5 h-5 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
              ) : (
                <UploadIcon className="w-5 h-5" />
              )}
              {isImporting ? 'Importing...' : 'Import Excel'}
            </button>

            <button
              onClick={handleLogout}
              className="bg-white text-gray-600 border border-gray-200 px-4 py-3 rounded-xl font-bold hover:bg-gray-50 transition-colors flex items-center gap-2"
            >
              <LogOut className="w-5 h-5" />
            </button>
            <button
              onClick={handleCreate}
              className="bg-gray-900 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-black transition-all flex items-center gap-2 hover:-translate-y-1"
            >
              <Plus className="w-5 h-5" />
              Tambah Spot
            </button>
          </div>
        </div>

        {/* Search & Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="md:col-span-2 bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-3">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Cari nama coffeeshop..."
              className="w-full bg-transparent outline-none text-gray-700"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="bg-brand-lilac/30 p-4 rounded-2xl border border-brand-lilac text-center">
            <span className="block text-2xl font-bold text-gray-800">{shops.length}</span>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">Total Lokasi Real</span>
          </div>
        </div>

        {/* List Table */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="p-6 font-bold text-gray-600 text-sm">Nama Tempat</th>
                <th className="p-6 font-bold text-gray-600 text-sm hidden md:table-cell">Alamat</th>
                <th className="p-6 font-bold text-gray-600 text-sm text-center">Status</th>
                <th className="p-6 font-bold text-gray-600 text-sm text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filteredShops.map((shop) => (
                  <motion.tr
                    key={shop.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="p-6">
                      <div className="font-bold text-gray-800 text-lg">{shop.name}</div>
                      <div className="md:hidden text-xs text-gray-400 mt-1">{shop.address}</div>
                      <div className="text-[10px] text-gray-400 font-mono mt-1 hidden md:block">
                        {shop.lat.toFixed(6)}, {shop.lng.toFixed(6)}
                      </div>
                    </td>
                    <td className="p-6 hidden md:table-cell text-gray-500">{shop.address}</td>
                    <td className="p-6 text-center">
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase bg-gray-100 text-gray-600">
                        {shop.rating ? `${shop.rating} ⭐` : 'New'}
                      </span>
                    </td>
                    <td className="p-6 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(shop)}
                          className="p-2 text-gray-400 hover:text-brand-teal hover:bg-brand-teal/10 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(shop.id)}
                          className="p-2 text-gray-400 hover:text-brand-teal hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-5 h-5 hover:text-red-500" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>

              {filteredShops.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-10 text-center text-gray-400">
                    {shops.length === 0 ? 'Sedang memuat data dari Server...' : 'Data tidak ditemukan.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Modal Form */}
        <AnimatePresence>
          {showForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
              <CoffeeShopForm
                initialData={editingShop}
                onSuccess={handleFormSuccess}
                onClose={() => setShowForm(false)}
              />
            </div>
          )}
        </AnimatePresence>

        {/* Custom Delete Confirmation Modal */}
        <AnimatePresence>
          {deleteTarget && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-gray-100"
              >
                <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-4 mx-auto">
                  <Trash2 className="w-6 h-6 text-red-500" />
                </div>
                <h3 className="text-lg font-bold text-center text-gray-900 mb-2">Hapus Data Permanen?</h3>
                <p className="text-sm text-center text-gray-500 mb-6">
                  Data yang dihapus tidak bisa dikembalikan lagi. Yakin mau lanjut?
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setDeleteTarget(null)}
                    className="flex-1 py-3 rounded-xl font-bold text-gray-600 bg-gray-50 hover:bg-gray-100 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    onClick={confirmDelete}
                    className="flex-1 py-3 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 shadow-lg hover:shadow-red-500/30 transition-all"
                  >
                    Ya, Hapus
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  )
}

export default function AdminPage() {
  return (
    <ToastProvider>
      <AdminPageContent />
    </ToastProvider>
  )
}
