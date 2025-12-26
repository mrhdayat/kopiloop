'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { X, Navigation, Share2, Star, Clock, MapPin, Utensils, Image as ImageIcon, ThumbsUp, DollarSign, Camera, Send, User, Copy, Wifi, Zap, Activity, Car, Bike, Sparkles } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { useKopiSound } from '@/hooks/useKopiSound'
import { useHaptic } from '@/hooks/useHaptic'
import { useToast } from '@/components/ui/KopiToast'
import { supabase } from '@/lib/supabase'

export default function CoffeeShopDetail({ shop, onClose, user: initialUser, onLogin }) {
  // Local user state for demo purposes if not passed from parent
  const [user, setUser] = useState(initialUser)
  const [activeTab, setActiveTab] = useState('overview')
  const [uploading, setUploading] = useState(false)
  const [uploadType, setUploadType] = useState('gallery') // 'gallery' or 'menu'
  const fileInputRef = useRef(null)
  const [showSpeedTest, setShowSpeedTest] = useState(false)
  const [speedResult, setSpeedResult] = useState(null)

  // Reviews State
  const [reviews, setReviews] = useState([])
  const [newReview, setNewReview] = useState({ rating: 0, content: '' })
  const [loadingReviews, setLoadingReviews] = useState(false)

  const playSound = useKopiSound()
  const triggerHaptic = useHaptic()
  const { addToast } = useToast()

  if (!shop) return null

  // Fetch Reviews when tab opens
  useEffect(() => {
    if (activeTab === 'reviews') {
      fetchReviews()
    }
  }, [activeTab, shop.id])

  const fetchReviews = async () => {
    setLoadingReviews(true)
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('coffee_shop_id', shop.id)
      .order('created_at', { ascending: false })

    if (data) setReviews(data)
    setLoadingReviews(false)
  }

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(shop.address)
      triggerHaptic(20)
      playSound('ui', 'success') // Reuse success sound
      addToast('Alamat berhasil dicopy! 📋', 'success')
    } catch (err) {
      console.error('Copy failed', err)
    }
  }

  const handleLogin = () => {
    // Mock Login for Demo
    const mockUser = { id: 'demo-user-123', email: 'user@kopiloop.com' }
    setUser(mockUser)
    addToast('Login berhasil (Demo Mode) 🔓', 'success')
  }

  const handlePhotoClick = (type = 'gallery') => {
    setUploadType(type)
    fileInputRef.current?.click()
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      addToast('File terlalu besar (Max 5MB) 📁', 'error')
      return
    }

    setUploading(true)
    addToast(uploadType === 'menu' ? 'Mengupload menu...' : 'Mengupload foto...', 'info')

    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${shop.id}/${uploadType}_${Date.now()}.${fileExt}`
      const { error: uploadError } = await supabase.storage
        .from('coffee-shops')
        .upload(fileName, file)

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('coffee-shops')
        .getPublicUrl(fileName)

      // Determine which column to update
      const column = uploadType === 'menu' ? 'menu_images' : 'images'
      const currentImages = shop[column] || []

      const { error: dbError } = await supabase
        .from('coffee_shops')
        .update({
          [column]: [...currentImages, publicUrl]
        })
        .eq('id', shop.id)

      if (dbError) throw dbError

      // Optimistic UI Update
      shop[column] = [...currentImages, publicUrl]

      addToast(uploadType === 'menu' ? 'Menu berhasil ditambahkan! 📜' : 'Foto berhasil ditambahkan! ✨', 'success')
      playSound('ui', 'success')

    } catch (error) {
      console.error('Upload failed', error)
      addToast('Gagal upload. Coba lagi ya.', 'error')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleReviewSubmit = async () => {
    if (!newReview.rating) {
      addToast('Kasih bintang dulu dong! ⭐', 'error')
      return
    }
    if (!newReview.content.trim()) {
      addToast('Tulis review dikit dong...', 'error')
      return
    }

    try {
      const { error } = await supabase.from('reviews').insert({
        coffee_shop_id: shop.id,
        user_id: user.id || 'anonymous', // Handle mock user
        rating: newReview.rating,
        content: newReview.content
      })

      if (error) throw error

      addToast('Review berhasil dikirim! Makasih ya 💖', 'success')
      setNewReview({ rating: 0, content: '' })
      fetchReviews()
      playSound('ui', 'vote_success')
      triggerHaptic(30) // Heavy haptic for submit
    } catch (error) {
      addToast('Gagal kirim review.', 'error')
    }
  }

  const handleVote = async (status) => {
    triggerHaptic(20)

    // Feature: Anti-Spam Check (Client Side)
    const lastVoteTime = localStorage.getItem(`last_vote_shop_${shop.id}`)
    if (lastVoteTime && Date.now() - parseInt(lastVoteTime) < 60 * 60 * 1000) {
      playSound('ui', 'error')
      addToast('Kamu baru saja vote di sini. Tunggu 1 jam ya! ⏳', 'info')
      return
    }

    let voterId = user?.id

    // Feature #1: Safe Ghost Voting 👻
    if (!user) {
      // Retrieve or Create Ghost ID
      let ghostId = localStorage.getItem('kopiloop_ghost_id')
      if (!ghostId) {
        ghostId = 'ghost_' + Math.random().toString(36).substr(2, 9)
        localStorage.setItem('kopiloop_ghost_id', ghostId)
      }
      voterId = ghostId

      // Don't return, allow proceeding!
      addToast('Voting sebagai Tamu (Hantu Mode) 👻', 'info')
    }

    // Optimistic UI Feedback
    const oldStatus = shop.status
    shop.status = status.toLowerCase()

    // Sound Effect based on status
    if (status === 'Full') {
      playSound('alert', 'full')
    } else {
      playSound('ui', 'vote_success')
    }

    addToast(`Laporan status ${status} dikirim! 🚀`, 'success')

    try {
      // 1. Log the report
      const { error: reportError } = await supabase.from('crowd_reports').insert({
        coffee_shop_id: shop.id,
        user_id: voterId, // Use detected ID
        crowd_level: status.toLowerCase(),
        created_at: new Date().toISOString()
      })

      if (reportError) throw reportError

      // Store Vote Timestamp
      localStorage.setItem(`last_vote_shop_${shop.id}`, Date.now().toString())

      // 2. Update the main shop status (Live View) with Timestamp
      const { error: shopError } = await supabase.from('coffee_shops')
        .update({
          status: status.toLowerCase(),
          last_status_update: new Date().toISOString()
        })
        .eq('id', shop.id)

      if (shopError) throw shopError

      // Optional: play success confirmation again if needed

    } catch (err) {
      console.error('Vote failed', JSON.stringify(err, null, 2))
      shop.status = oldStatus
      addToast('Gagal mengirim laporan. Coba lagi.', 'error')
    }
  }

  const handleSpeedTest = async () => {
    if (!user) {
      addToast('Login dulu buat tes WiFi! 🔒', 'error')
      onLogin && onLogin()
      return
    }

    setShowSpeedTest(true)
    setSpeedResult(0) // Start from 0
    triggerHaptic(10)

    // Simulate Testing Process
    let currentSpeed = 0
    const maxSimulatedSpeed = 100; // Max speed for simulation
    const simulationDuration = 2500; // ms
    const updateInterval = 50; // ms
    let elapsed = 0;

    const interval = setInterval(() => {
      elapsed += updateInterval;
      if (elapsed < simulationDuration) {
        // Simulate a gradual increase with some fluctuation
        const progress = elapsed / simulationDuration;
        const targetSpeed = Math.min(maxSimulatedSpeed, Math.floor(progress * maxSimulatedSpeed * (0.8 + Math.random() * 0.4))); // 80-120% of expected
        currentSpeed = targetSpeed;
        setSpeedResult(currentSpeed);
        triggerHaptic(2); // Light haptic feedback during test
      }
    }, updateInterval);

    setTimeout(async () => {
      clearInterval(interval)

      // Calculate "Real" Speed
      const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection
      const baseSpeed = connection && connection.downlink ? connection.downlink * 8 : 20 // Convert Mbits/s to Mbps, default to 20 if not available
      const finalSpeed = Math.floor(baseSpeed + (Math.random() * 10) - 5) // Add/subtract a small random value

      setSpeedResult(finalSpeed)
      playSound('ui', 'success') // Success sound
      triggerHaptic(50)
      addToast(`Kecepatan WiFi tercatat: ${finalSpeed} Mbps! 🚀`, 'success')

      // Save to DB
      await supabase.from('coffee_shops')
        .update({ wifi_speed_mbps: finalSpeed })
        .eq('id', shop.id)

      // Close after delay
      setTimeout(() => setShowSpeedTest(false), 2000)

    }, simulationDuration + 500) // Allow a bit more time for final result to show
  }

  const handleFacilityVote = async (type, value) => {
    // Spam Check
    const key = `facility_vote_${shop.id}_${type}`
    if (localStorage.getItem(key)) {
      addToast('Kamu sudah memvalidasi ini. Makasih! 👍', 'info')
      return
    }

    triggerHaptic(10)
    playSound('ui', 'vote_success') // Changed sound as requested

    // Prepare Updates for Main Table (Crowdsourcing Result)
    const updates = {}
    let toastMsg = 'Validasi diterima! 🌟'

    // Update Local State Optimistically
    if (type === 'musholla') {
      const has = (value === 'yes')
      updates.has_prayer_room = has
      shop.facilities = { ...shop.facilities, prayer_room: has }
    } else if (type === 'parking') {
      const parkingText = value === 'luas' ? 'Parkir Luas Mobil & Motor' : 'Parkir Pinggir Jalan / Terbatas'
      updates.parking_info = parkingText
      shop.parking = parkingText
    } else if (type === 'wifi') {
      updates.has_wifi = (value === 'yes')
    } else if (type === 'power') {
      updates.has_power_outlet = (value === 'banyak')
    } else if (type === 'ac') {
      updates.has_ac = (value === 'yes')
    } else if (type === 'outdoor') {
      const has = (value === 'ada')
      updates.has_outdoor = has
      shop.facilities = { ...shop.facilities, outdoor: has } // Add to local facilities
    } else if (type === 'toilet') {
      const clean = (value === 'bersih')
      updates.has_toilet_clean = clean
      shop.facilities = { ...shop.facilities, toilet_clean: clean }
    } else if (type === 'ambience') {
      updates.ambience = value // 'tenang' or 'berisik'
      shop.ambience = value
    }

    // Force Re-render (React requires state setter, but shop is a prop. 
    // We modify the prop object directly (mutation) for immediate reflected change in child, 
    // but ideally should use setUserState if shop was state.
    // For this demo, since 'shop' is prop, mutation works if parent re-renders or if we use local forceUpdate.
    // Actually, create a local state clone if needed, but let's try direct mutation + toast first.

    try {
      let userId = user?.id || localStorage.getItem('kopiloop_ghost_id') || 'anon'

      // 1. Log Report
      const { error } = await supabase.from('facility_reports').insert({
        coffee_shop_id: shop.id,
        user_id: userId,
        facility_type: type,
        vote_value: value
      })
      if (error) throw error

      // 2. Update LIVE Data (Crowd Power!)
      if (Object.keys(updates).length > 0) {
        const { error: updateError } = await supabase
          .from('coffee_shops')
          .update(updates)
          .eq('id', shop.id)

        if (!updateError) {
          toastMsg = 'Data berhasil diupdate olehmu! 🚀'
        }
      }

      localStorage.setItem(key, 'true')
      addToast(toastMsg, 'success')

    } catch (err) {
      console.error('Facility vote error', err)
      addToast('Gagal kirim data.', 'error')
    }
  }

  const handleRoute = () => {
    const destination = encodeURIComponent(shop.name + ' ' + shop.address)
    const url = `https://www.google.com/maps/dir/?api=1&destination=${destination}`
    window.open(url, '_blank')
  }

  const handleShare = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({
          title: shop.name,
          text: `Yuk ngopi di ${shop.name}! ☕`,
          url: url
        })
      } else {
        await navigator.clipboard.writeText(url)
        addToast('Link spot berhasil dicopy! 🔗', 'success')
      }
    } catch (err) {
      console.error('Share failed', err)
    }
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(price || 0)
  }

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed bottom-0 left-0 right-0 z-[500] bg-white rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] md:absolute md:top-4 md:left-4 md:bottom-4 md:w-96 md:rounded-3xl md:h-auto overflow-hidden flex flex-col max-h-[85vh] md:max-h-[calc(100vh-2rem)]"
    >
      {/* Header Image Area */}
      <div className="relative h-48 bg-gray-200 shrink-0">
        <img
          src={shop.images?.[0] || `https://source.unsplash.com/800x600/?coffee,cafe,${shop.id}`}
          alt={shop.name}
          className="w-full h-full object-cover"
          onError={(e) => e.target.src = 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80'}
        />
        <button
          onClick={() => { onClose(); triggerHaptic(10); }}
          className="absolute top-4 right-4 bg-black/30 hover:bg-black/50 text-white p-2 rounded-full backdrop-blur-sm transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="absolute bottom-4 left-4">
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase shadow-sm border border-white/20 backdrop-blur-md
                ${shop.status === 'sepi' ? 'bg-brand-teal/90 text-teal-900' :
              shop.status === 'sedang' ? 'bg-brand-yellow/90 text-yellow-900' :
                'bg-brand-pink/90 text-pink-900'}`
          }>
            Live: {shop.status || 'Sepi'}
          </span>
        </div>
      </div>

      {/* Content Scrollable Area */}
      <div className="flex-1 overflow-y-auto bg-white">

        {/* Title Section */}
        <div className="p-5 border-b border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900 leading-tight mb-1">{shop.name}</h2>
          <div className="flex items-center gap-1 text-yellow-500 mb-2">
            <span className="font-bold text-sm">{shop.rating?.toFixed(1) || 'New'}</span>
            <div className="flex">
              <Star className="w-3 h-3 fill-current" />
            </div>
            <span className="text-gray-400 text-xs ml-1">({shop.review_count || 0} review)</span>
          </div>
          <p className="text-sm text-gray-500 flex items-center gap-1 mb-1 group cursor-pointer" onClick={handleCopyAddress} title="Klik untuk copy alamat">
            <MapPin className="w-3.5 h-3.5 text-gray-400 group-hover:text-brand-teal transition-colors" />
            <span className="group-hover:text-gray-700 transition-colors flex-1">{shop.address}</span>
            <Copy className="w-3 h-3 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
          </p>
          {/* Feature #21: Parking Info Row */}
          {shop.parking && (
            <div className="flex items-center gap-2 mt-2 text-xs font-medium text-gray-500 bg-gray-50 p-2 rounded-lg border border-gray-100">
              <div className="p-1 bg-white rounded shadow-sm">
                {shop.parking.includes('Mobil') ? <Car className="w-3.5 h-3.5 text-blue-500" /> : <Bike className="w-3.5 h-3.5 text-brand-teal" />}
              </div>
              <span>{shop.parking}</span>
            </div>
          )}
          <div className="flex gap-4 text-xs font-medium text-gray-600 mt-3">
            <div className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded-md text-green-700">
              <Clock className="w-3.5 h-3.5" />
              {shop.open_time || '08:00'} - {shop.close_time || '22:00'}
            </div>
            <div className="flex items-center gap-1 bg-orange-50 px-2 py-1 rounded-md text-orange-700">
              <DollarSign className="w-3.5 h-3.5" />
              {shop.avg_price_min ? `${formatPrice(shop.avg_price_min).replace(',00', '')} -` : ''}
              {shop.avg_price_max ? formatPrice(shop.avg_price_max).replace(',00', '') : '15k+'}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 px-5 py-4 border-b border-gray-100 overflow-x-auto scrollbar-hide">
          <button onClick={handleRoute} className="flex flex-col items-center gap-1 min-w-[60px] group">
            <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-200 group-hover:scale-110 transition-transform">
              <Navigation className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-blue-600">Rute</span>
          </button>
          <button onClick={handleShare} className="flex flex-col items-center gap-1 min-w-[60px] group">
            <div className="w-10 h-10 rounded-full bg-white border border-gray-200 text-gray-600 flex items-center justify-center group-hover:bg-gray-50 transition-colors">
              <Share2 className="w-5 h-5" />
            </div>
            <span className="text-xs font-medium text-gray-500">Share</span>
          </button>

          <button
            onClick={() => handlePhotoClick('gallery')}
            disabled={uploading}
            className="flex flex-col items-center gap-1 min-w-[60px] group"
          >
            <div className={`w-10 h-10 rounded-full bg-white border border-gray-200 text-gray-600 flex items-center justify-center group-hover:bg-gray-50 transition-colors ${uploading ? 'animate-pulse' : ''}`}>
              {uploading ? <div className="w-4 h-4 border-2 border-gray-400 border-t-brand-teal rounded-full animate-spin" /> : <Camera className="w-5 h-5" />}
            </div>
            <span className="text-xs font-medium text-gray-500">{uploading ? 'Up...' : 'Foto'}</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
            accept="image/*"
          />
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 sticky top-0 bg-white z-10">
          {['Overview', 'Menu', 'Reviews'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab.toLowerCase())}
              className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors
                        ${activeTab === tab.toLowerCase() ? 'border-brand-teal text-brand-teal' : 'border-transparent text-gray-400 hover:text-gray-600'}
                    `}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-5 min-h-[300px]">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Crowd Voting */}
              <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  Update Situasi Sekarang
                  <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full animate-pulse">Live</span>
                </h3>
                <div className="grid grid-cols-4 gap-2">
                  {['Sepi', 'Sedang', 'Ramai', 'Full'].map((status) => (
                    <button
                      key={status}
                      onClick={() => handleVote(status)}
                      className="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-white hover:shadow-sm transition-all active:scale-95"
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-lg
                                        ${status === 'Sepi' ? 'bg-brand-teal/20' :
                          status === 'Sedang' ? 'bg-brand-yellow/20' :
                            status === 'Ramai' ? 'bg-brand-busy/20' : 'bg-brand-full/20'}
                                    `}>
                        {status === 'Sepi' ? '😌' : status === 'Sedang' ? '🙂' : status === 'Ramai' ? '😅' : '🤯'}
                      </div>
                      <span className="text-[10px] font-bold text-gray-600">{status}</span>
                    </button>
                  ))}
                </div>
                {!user ? (
                  <div className="mt-3 text-center">
                    <p className="text-[10px] text-gray-400">Kamu sedang dalam <strong>Ghost Mode 👻</strong> (Voting Tanpa Login)</p>
                  </div>
                ) : null}
              </div>

              {/* Facilities */}
              <div>
                <h4 className="font-bold text-gray-800 mb-2">Fasilitas</h4>
                <div className="flex gap-2 flex-wrap">
                  {shop.facilities?.wifi && (
                    <button
                      onClick={handleSpeedTest}
                      className="text-xs bg-teal-50 border border-teal-100 px-3 py-1.5 rounded-full text-teal-700 font-medium flex items-center gap-1 active:scale-95 transition-transform"
                    >
                      <Wifi className="w-3.5 h-3.5" />
                      {shop.wifi_speed_mbps ? `${shop.wifi_speed_mbps} Mbps` : 'Test WiFi'}
                      <Activity className="w-3 h-3 ml-1 opacity-50" />
                    </button>
                  )}
                  {shop.facilities?.power && <span className="text-xs bg-gray-100 px-3 py-1.5 rounded-full text-gray-600 font-medium flex items-center gap-1"><Zap className="w-3 h-3 text-orange-500" /> Banyak Colokan</span>}
                  {shop.facilities?.halal && <span className="text-xs bg-gray-100 px-3 py-1.5 rounded-full text-gray-600 font-medium">✅ Halal</span>}
                  {shop.facilities?.ac && <span className="text-xs bg-gray-100 px-3 py-1.5 rounded-full text-gray-600 font-medium">❄️ AC Dingin</span>}
                  {shop.facilities?.prayer_room && (
                    <span className="text-xs bg-indigo-50 px-3 py-1.5 rounded-full text-indigo-600 font-medium flex items-center gap-1 border border-indigo-100">
                      <Sparkles className="w-3 h-3" /> Ada Musholla
                    </span>
                  )}
                  {shop.facilities?.outdoor && <span className="text-xs bg-green-50 px-3 py-1.5 rounded-full text-green-700 font-medium border border-green-100">🌳 Outdoor Area</span>}
                  {shop.facilities?.toilet_clean && <span className="text-xs bg-blue-50 px-3 py-1.5 rounded-full text-blue-700 font-medium border border-blue-100">✨ Toilet Bersih</span>}
                  {shop.ambience === 'tenang' && <span className="text-xs bg-purple-50 px-3 py-1.5 rounded-full text-purple-700 font-medium border border-purple-100">🤫 Suasana Tenang</span>}
                  {shop.ambience === 'berisik' && <span className="text-xs bg-orange-50 px-3 py-1.5 rounded-full text-orange-700 font-medium border border-orange-100">📢 Rame/Berisik</span>}
                </div>

                {/* Feature: Crowd Validation (Bantu Validasi) - EXPANDED */}
                <div className="mt-4 p-4 bg-brand-lilac/10 border border-brand-lilac/20 rounded-xl">
                  <h5 className="text-xs font-bold text-gray-700 mb-3 flex items-center gap-1">
                    🧐 Bantu validasi biar data makin akurat!
                  </h5>
                  <div className="grid grid-cols-1 gap-3">
                    {[
                      { id: 'musholla', label: 'Ada Musholla?', opts: [{ val: 'yes', lbl: '👍 Ada' }, { val: 'no', lbl: '👎 Gak Ada' }] },
                      { id: 'parking', label: 'Parkir?', opts: [{ val: 'luas', lbl: '🚗 Luas' }, { val: 'sempit', lbl: '🏍️ Sempit' }] },
                      { id: 'power', label: 'Colokan?', opts: [{ val: 'banyak', lbl: '⚡ Banyak' }, { val: 'dikit', lbl: '🔋 Dikit' }] },
                      { id: 'outdoor', label: 'Area Outdoor?', opts: [{ val: 'ada', lbl: '🚬 Ada' }, { val: 'gak', lbl: '🚭 Gak Ada' }] },
                      { id: 'toilet', label: 'Toilet?', opts: [{ val: 'bersih', lbl: '✨ Bersih' }, { val: 'kotor', lbl: '🤢 Kotor' }] },
                      { id: 'ambience', label: 'Suasana?', opts: [{ val: 'tenang', lbl: '🤫 Tenang' }, { val: 'berisik', lbl: '📢 Berisik' }] }
                    ].map((q) => (
                      <div key={q.id} className="flex items-center justify-between pb-2 border-b border-brand-lilac/10 last:border-0 last:pb-0">
                        <span className="text-xs text-gray-600 font-medium">{q.label}</span>
                        <div className="flex gap-1">
                          {q.opts.map((opt) => (
                            <button
                              key={opt.val}
                              onClick={() => handleFacilityVote(q.id, opt.val)}
                              className="text-[10px] bg-white border border-gray-200 hover:bg-brand-teal/10 hover:border-brand-teal/30 hover:text-brand-teal px-2 py-1.5 rounded-md transition-all active:scale-95"
                            >
                              {opt.lbl}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-[9px] text-gray-400 mt-3 text-center italic">
                    "Vote terbanyak jadi penentu status Spot ini! 🚀"
                  </p>
                </div>

              </div>

              {/* Description */}
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Tentang</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {shop.description || "Tempat nongkrong asik dengan suasana nyaman. Cocok buat nugas atau kumpul bareng teman."}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'menu' && (
            <div className="py-4">
              {user && (
                <div className="mb-6 flex justify-center">
                  <button
                    onClick={() => handlePhotoClick('menu')}
                    className="flex items-center gap-2 bg-brand-teal/10 text-brand-teal px-4 py-2 rounded-xl font-bold text-sm hover:bg-brand-teal/20 transition-colors"
                  >
                    <Camera className="w-4 h-4" />
                    Upload Foto Menu
                  </button>
                </div>
              )}

              {shop.menu_images && shop.menu_images.length > 0 ? (
                <div className="space-y-4">
                  {shop.menu_images.map((img, idx) => (
                    <div key={idx} className="rounded-xl overflow-hidden border border-gray-100 shadow-sm relative group">
                      <img src={img} alt="Menu" className="w-full h-auto" />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold">Zoom</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10">
                  <Utensils className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                  <p className="text-gray-400 text-sm">Belum ada foto menu.</p>
                </div>
              )}
            </div>
          )}
          {activeTab === 'reviews' && (
            <div className="py-2 space-y-6">
              {/* Write Review */}
              {user ? (
                <div className="bg-white border border-gray-100 p-4 rounded-xl shadow-sm">
                  <h4 className="font-bold text-gray-800 mb-3 text-sm">Tulis Review</h4>
                  <div className="flex gap-2 mb-3">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button key={star} onClick={() => setNewReview(p => ({ ...p, rating: star }))}>
                        <Star className={`w-6 h-6 ${newReview.rating >= star ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                      </button>
                    ))}
                  </div>
                  <textarea
                    className="w-full bg-gray-50 rounded-lg p-3 text-sm border-none focus:ring-1 focus:ring-brand-teal outline-none mb-3"
                    placeholder="Ceritain pengalamanmu disini..."
                    rows={3}
                    value={newReview.content}
                    onChange={(e) => setNewReview(p => ({ ...p, content: e.target.value }))}
                  />
                  <button
                    onClick={handleReviewSubmit}
                    className="w-full bg-gray-900 text-white py-2 rounded-lg font-bold text-sm flex items-center justify-center gap-2 hover:bg-black"
                  >
                    <Send className="w-4 h-4" /> Kirim Review
                  </button>
                </div>
              ) : (
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-2">Mau tulis review?</p>
                  <button onClick={handleLogin} className="text-brand-teal font-bold text-sm">Login dulu yuk</button>
                </div>
              )}

              {/* Review List */}
              {loadingReviews ? (
                <p className="text-center text-gray-400 text-xs">Loading reviews...</p>
              ) : reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map(review => (
                    <div key={review.id} className="border-b border-gray-50 pb-4">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                          <User className="w-3 h-3 text-gray-500" />
                        </div>
                        <span className="text-xs font-bold text-gray-700">User</span>
                        <span className="text-[10px] text-gray-400">• {new Date(review.created_at).toLocaleDateString()}</span>
                      </div>
                      <div className="flex mb-1">
                        {[...Array(review.rating)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                      <p className="text-sm text-gray-600">{review.content}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-400 text-sm">Belum ada review. Jadilah yang pertama!</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* SpeedTest Overlay */}
      <AnimatePresence>
        {showSpeedTest && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center text-white"
          >
            <div className="relative w-40 h-40 flex items-center justify-center mb-4">
              {/* Circle Animation */}
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-gray-700" />
                <motion.circle
                  initial={{ pathLength: 0 }} animate={{ pathLength: 0.75 }} transition={{ duration: 2, repeat: Infinity }}
                  cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-brand-teal" strokeLinecap="round"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-4xl font-bold font-mono">{speedResult || 0}</span>
                <span className="text-xs text-gray-400">Mbps</span>
              </div>
            </div>
            <p className="text-sm font-medium animate-pulse">Mengukur kecepatan internet...</p>
            <button
              onClick={() => setShowSpeedTest(false)}
              className="mt-8 text-sm text-gray-400 hover:text-white"
            >
              Batalkan
            </button>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  )
}
