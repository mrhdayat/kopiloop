'use client'

import dynamic from 'next/dynamic'
import { Filter, Search, ChevronLeft, UserCircle, MapPin, Star, Laptop, CloudRain, Sun, Moon } from 'lucide-react'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import CoffeeShopDetail from '@/components/map/CoffeeShopDetail'
import { ToastProvider, useToast } from '@/components/ui/KopiToast'
import { supabase } from '@/lib/supabase'
import LoginModal from '@/components/LoginModal'
import { useKopiSound } from '@/hooks/useKopiSound'
import { useHaptic } from '@/hooks/useHaptic'
import { useWeather } from '@/hooks/useWeather'
import TiltCard from '@/components/map/TiltCard'
import LeaderboardModal from '@/components/LeaderboardModal'

const MapComponent = dynamic(() => import('@/components/Map'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-screen flex items-center justify-center bg-brand-lilac/20">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-brand-teal border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-500 font-medium animate-pulse">Sedang mencari spot kopi terbaik... ☕</p>
      </div>
    </div>
  ),
})

import { useAuth } from '@/lib/AuthContext'

// Haversine Formula for Distance (km)
const getDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
    ;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return d;
}

const deg2rad = (deg) => {
  return deg * (Math.PI / 180)
}

function MapContent() {
  const { user, signOut } = useAuth() // Global Auth
  const { addToast } = useToast()
  const [selectedShop, setSelectedShop] = useState(null)

  // Profile State
  const [profile, setProfile] = useState(null)
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false)

  // Fetch Profile for Gamification
  useEffect(() => {
    if (user) {
      const fetchProfile = async () => {
        const { data } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', user.id)
          .limit(1)

        setProfile(data?.[0] || { xp: 0, current_rank: 'Warga Sipil' })
      }
      fetchProfile()
    }
  }, [user])

  const [shops, setShops] = useState([])
  const [filteredShops, setFilteredShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [isLoginOpen, setIsLoginOpen] = useState(false)
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  // Feature: User Location
  const [userLoc, setUserLoc] = useState(null)

  // Search State
  const [searchQuery, setSearchQuery] = useState('')

  // Filters
  const [filters, setFilters] = useState({
    wifi: false, power: false, ac: false, musholla: false, outdoor: false, nugas: false
  })

  // Hooks
  const playSound = useKopiSound()
  const triggerHaptic = useHaptic()
  const weather = useWeather()

  // Get User Location on Mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude })
      }, (err) => {
        console.log("Loc error", err)
        playSound('gps_error') // Play "Nyalain GPS" sound
      })
    }
  }, [])

  // Sound Triggers: Intro & Rain
  useEffect(() => {
    // 1. UI Intro (Once per session)
    const hasIntroPlayed = sessionStorage.getItem('has_intro_played')
    if (!hasIntroPlayed) {
      // Delay slightly for nice UX
      setTimeout(() => playSound('ui_intro'), 1000)
      sessionStorage.setItem('has_intro_played', 'true')
    }

    // 2. Weather Rain (Once per session if rain detected)
    if (weather.isRaining) {
      const hasRainPlayed = sessionStorage.getItem('has_rain_played')
      if (!hasRainPlayed) {
        playSound('weather_rain')
        sessionStorage.setItem('has_rain_played', 'true')
      }
    }
  }, [weather.isRaining])

  // Handlers
  const handleLogout = async () => {
    playSound('app_exit')
    await signOut()
  }

  const handleLoginSuccess = () => setIsLoginOpen(false)

  // Fetch Data Function
  const fetchShops = async () => {
    const { data, error } = await supabase.from('coffee_shops').select('*')
    if (data) {
      const formatted = data.map(s => {
        const isToday = s.last_status_update && new Date(s.last_status_update).toDateString() === new Date().toDateString()
        const dist = userLoc ? getDistance(userLoc.lat, userLoc.lng, s.lat, s.lng) : null

        return {
          ...s,
          status: isToday ? (s.status || 'sepi') : 'sepi',
          distance: dist,
          parking: s.parking_info || 'Parkir Pinggir Jalan',
          facilities: {
            wifi: s.has_wifi, power: s.has_power_outlet, halal: s.halal,
            ac: s.has_ac, prayer_room: s.has_prayer_room, outdoor: s.has_outdoor
          }
        }
      })

      if (userLoc) {
        formatted.sort((a, b) => (a.distance || 999) - (b.distance || 999))
      }

      setShops(formatted)
    }
    setLoading(false)
  }

  // Initial Fetch & Realtime
  useEffect(() => {
    fetchShops()

    const interval = setInterval(fetchShops, 120000)

    const channel = supabase
      .channel('public:coffee_shops')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'coffee_shops' }, () => fetchShops())
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
      clearInterval(interval)
    }
  }, [userLoc])

  // Apply Filters & Search
  useEffect(() => {
    let result = shops

    // 1. Search Filter
    if (searchQuery) {
      const lower = searchQuery.toLowerCase()
      result = result.filter(s =>
        s.name.toLowerCase().includes(lower) ||
        (s.address && s.address.toLowerCase().includes(lower))
      )
    }

    // 2. Attribute Filters
    // ... (existing filter logic)
    if (filters.nugas) {
      result = result.filter(s => s.facilities.wifi && s.facilities.power && s.facilities.ac)
    } else {
      if (filters.wifi) result = result.filter(s => s.facilities.wifi)
      if (filters.power) result = result.filter(s => s.facilities.power)
      if (filters.ac) result = result.filter(s => s.facilities.ac)
      if (filters.musholla) result = result.filter(s => s.facilities.prayer_room)
      if (filters.outdoor) result = result.filter(s => s.facilities.outdoor)
    }

    // Sound: Filter No Results
    if (result.length === 0 && shops.length > 0 && (searchQuery || Object.values(filters).some(Boolean))) {
      // Debounce sound slightly to avoid spam while typing
      const timer = setTimeout(() => playSound('ui_error'), 500)
      return () => clearTimeout(timer)
    }

    setFilteredShops(result)
  }, [shops, filters, searchQuery])

  // Sync Selected
  useEffect(() => {
    if (selectedShop) {
      const updatedShop = shops.find(s => s.id === selectedShop.id)
      if (updatedShop) {
        setSelectedShop(updatedShop)
        // Sound: Full Shop Alert
        if (updatedShop.status === 'full') {
          playSound('alert_full')
        }
      }
    }
  }, [shops, selectedShop]) // Added selectedShop dependency logic check

  const handleShopSelect = (shop) => {
    triggerHaptic(15)
    setSelectedShop(shop)
    playSound('ui', 'click')
  }

  const toggleFilter = (key) => {
    triggerHaptic(10)
    setFilters(prev => {
      const newState = { ...prev, [key]: !prev[key] }
      if (newState[key]) playSound(key === 'nugas' ? 'ui' : 'filter', key === 'nugas' ? 'intro' : 'applied')
      return newState
    })
  }

  // Smart Features
  const handleFindSepi = () => {
    const sepiShops = shops.filter(s => s.status === 'sepi')
    if (sepiShops.length > 0) {
      // Shops are already sorted by distance in fetchShops if userLoc exists
      handleShopSelect(sepiShops[0]) // Pick nearest sepi
      triggerHaptic(20)
      playSound('ui', 'success') // "Found it!"
    } else {
      // No sepi? Pick 'sedang'
      const sedangShops = shops.filter(s => s.status === 'sedang')
      if (sedangShops.length > 0) handleShopSelect(sedangShops[0])
    }
  }

  const handleRandomSpot = () => {
    if (shops.length === 0) return
    const random = shops[Math.floor(Math.random() * shops.length)]
    handleShopSelect(random)
    triggerHaptic(20)
    playSound('ui', 'intro')
  }

  return (
    <main className={`w-full h-screen relative overflow-hidden transition-colors duration-1000 ${weather.isRaining || !weather.isDay ? 'bg-slate-900' : 'bg-gray-50'}`}>

      {/* Feature #8: Rain Overlay */}
      {weather.isRaining && (
        <div className="absolute inset-0 z-[50] pointer-events-none opacity-30 bg-[url('https://media.giphy.com/media/t7Qb8655Z1oHF4qmar/giphy.gif')] bg-cover mix-blend-screen" />
      )}

      {/* Night Overlay (Stars) if Clear Night */}
      {!weather.isDay && !weather.isRaining && (
        <div className="absolute inset-0 z-[40] pointer-events-none opacity-40 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]"></div>
      )}

      {/* Map Layer */}
      <div className={`w-full h-full transition-opacity duration-1000 ${weather.isRaining || !weather.isDay ? 'opacity-80' : 'opacity-100'}`}>
        <MapComponent
          shops={filteredShops}
          rows={filteredShops}
          selectedShop={selectedShop}
          onMarkerClick={handleShopSelect}
          userLoc={userLoc}
        />
      </div>

      {/* Overlay UI - Top Search & Filter */}
      {!selectedShop && (
        <div className="absolute top-4 left-4 right-4 z-[400] flex flex-col items-start gap-3 pointer-events-none md:flex-row md:items-start">

          {/* Back Button & Search Group */}
          <div className="flex w-full md:w-auto gap-2 pointer-events-auto">
            <Link href="/" className="bg-white/95 backdrop-blur-md shadow-lg rounded-2xl w-12 h-14 flex items-center justify-center hover:bg-gray-50 transition-colors border border-white/50">
              <ChevronLeft className="w-6 h-6 text-gray-700" />
            </Link>

            {/* Weather Widget */}
            <div className={`h-14 px-3 rounded-2xl shadow-lg flex flex-col items-center justify-center border backdrop-blur-md transition-colors
                ${weather.isRaining ? 'bg-slate-800/90 border-slate-700 text-white' :
                !weather.isDay ? 'bg-indigo-950/90 border-indigo-900 text-white' :
                  'bg-white/95 border-white/50 text-gray-700'}`}>
              <div className="flex items-center gap-1">
                {weather.isRaining ? (
                  <CloudRain className="w-4 h-4 text-blue-400 animate-bounce" />
                ) : !weather.isDay ? (
                  <Moon className="w-4 h-4 text-indigo-300" />
                ) : (
                  <Sun className="w-4 h-4 text-orange-400 animate-spin-slow" />
                )}
                <span className="text-sm font-bold">{Math.round(weather.temp)}°C</span>
              </div>
              <span className="text-[10px] opacity-80">{weather.label}</span>
            </div>

            {/* Search Bar */}
            <div className="bg-white/95 backdrop-blur-md shadow-lg rounded-2xl p-2 pl-4 flex items-center gap-3 flex-1 md:w-64 border border-white/50">
              <Search className="w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Cari kopi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none flex-1 text-sm text-gray-900 placeholder:text-gray-400 h-10 w-full"
              />
            </div>

            {/* Quick Actions (Sepi/Random) */}
            <div className="flex gap-2 shrink-0">
              <button onClick={handleFindSepi} className="bg-brand-teal text-teal-900 border border-teal-200 h-10 px-3 md:h-14 md:px-4 rounded-2xl flex items-center gap-1.5 font-bold text-xs md:text-sm hover:scale-105 active:scale-95 transition-transform shadow-lg">
                <span>🤫</span> <span className="hidden sm:inline">Lagi Sepi?</span>
              </button>
              <button onClick={handleRandomSpot} className="bg-white text-gray-700 border border-gray-200 h-10 w-10 md:h-14 md:w-14 flex items-center justify-center rounded-2xl hover:scale-105 active:scale-95 transition-transform shadow-lg" title="Rekomendasi Acak">
                <span className="text-lg">🎲</span>
              </button>
            </div>

            {/* Auth Button (Replaced Profile Icon) */}
            {user ? (
              <div className="relative group">
                <button
                  className="bg-brand-teal text-teal-900 font-bold h-14 px-4 rounded-2xl shadow-lg border border-teal-200 flex items-center gap-2"
                >
                  <UserCircle className="w-6 h-6" />
                  <span className="hidden md:inline text-sm">{user.name}</span>
                </button>
                {/* Gamified Profile Dropdown */}
                <div className="absolute top-full right-0 mt-3 bg-white rounded-2xl shadow-xl w-72 overflow-hidden opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto border border-gray-100 ring-4 ring-black/5 z-50 origin-top-right transform transition-all">

                  {/* Header Profile */}
                  <div className="bg-gradient-to-br from-brand-teal to-teal-700 p-4 text-white relative overflow-hidden">
                    <div className="absolute -right-6 -top-6 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
                    <div className="flex items-center gap-3 relative z-10">
                      <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-full flex items-center justify-center border-2 border-white/30 text-2xl shadow-inner">
                        👦
                      </div>
                      <div>
                        <p className="font-bold text-base leading-tight truncate w-40">{user.name}</p>
                        <p className="text-[10px] text-teal-100 font-bold bg-black/20 px-2 py-0.5 rounded-full inline-block mt-1 uppercase tracking-wide">
                          {profile?.current_rank || 'Warga Sipil'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Gamification Stats */}
                  <div className="p-4 bg-white">
                    <div className="flex justify-between text-xs font-bold text-gray-500 mb-1.5">
                      <span>Level {(Math.floor((profile?.xp || 0) / 100) + 1)}</span>
                      <span>{profile?.xp || 0} XP</span>
                    </div>
                    <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden mb-5 border border-gray-100">
                      <div
                        className="h-full bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full shadow-[0_0_10px_rgba(250,204,21,0.5)]"
                        style={{ width: `${(profile?.xp || 0) % 100}%` }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-center mb-2">
                      <div className="bg-gray-50 p-2 rounded-xl border border-gray-100">
                        <p className="text-lg font-black text-gray-800">0</p>
                        <p className="text-[9px] text-gray-400 uppercase font-bold tracking-wider">Contributions</p>
                      </div>
                      <div className="bg-gray-50 p-2 rounded-xl border border-gray-100">
                        <p className="text-lg font-black text-gray-800">0</p>
                        <p className="text-[9px] text-gray-400 uppercase font-bold tracking-wider">Badges</p>
                      </div>
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="border-t border-gray-100 p-2 bg-gray-50/80">
                    <button
                      onClick={() => setIsLeaderboardOpen(true)}
                      className="w-full text-left px-3 py-2.5 text-xs font-bold text-gray-600 hover:bg-white hover:text-brand-teal hover:shadow-sm rounded-xl transition-all mb-1 flex items-center gap-2.5"
                    >
                      <span className="text-base">🏆</span> Leaderboard
                    </button>
                    <button onClick={handleLogout} className="w-full text-left px-3 py-2.5 text-xs font-bold text-red-500 hover:bg-white hover:text-red-600 hover:shadow-sm rounded-xl transition-all flex items-center gap-2.5">
                      <span className="text-base">🚪</span> Logout
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setIsLoginOpen(true)}
                className="bg-white text-gray-800 font-bold h-14 px-5 rounded-2xl shadow-lg border border-white/50 hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                <UserCircle className="w-6 h-6 text-gray-400" />
                <span className="text-sm">Masuk / Daftar</span>
              </button>
            )}
          </div>

          {/* Filter System (Accordion Style) */}
          <div className="pointer-events-auto flex flex-col gap-2 w-full md:w-auto">

            {/* Toggle Button */}
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`bg-white/95 backdrop-blur shadow-md px-4 py-2.5 rounded-2xl text-xs font-bold text-gray-700 flex items-center justify-between gap-3 transition-all border border-white/50 w-full md:w-48
                ${isFilterOpen ? 'bg-gray-50 ring-2 ring-gray-200' : ''}`}
            >
              <div className="flex items-center gap-2">
                <Filter className="w-3.5 h-3.5" />
                <span>Filter Fasilitas</span>
              </div>
              {/* Active Badge */}
              {(filters.wifi || filters.power || filters.ac || filters.musholla || filters.outdoor || filters.nugas) && (
                <span className="bg-brand-teal text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full">
                  {[filters.wifi, filters.power, filters.ac, filters.musholla, filters.outdoor, filters.nugas].filter(Boolean).length}
                </span>
              )}
              {/* Chevron */}
              <motion.div animate={{ rotate: isFilterOpen ? 180 : 0 }}>
                <ChevronLeft className="w-3 h-3 -rotate-90" />
              </motion.div>
            </button>

            {/* Expanded Accordion Panel */}
            <AnimatePresence>
              {isFilterOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0, y: -10 }}
                  animate={{ height: 'auto', opacity: 1, y: 0 }}
                  exit={{ height: 0, opacity: 0, y: -10 }}
                  className="overflow-hidden"
                >
                  <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-white/50 p-3 grid grid-cols-2 md:grid-cols-3 gap-2">

                    {/* Preset: Nugas */}
                    <button
                      onClick={() => toggleFilter('nugas')}
                      className={`col-span-2 md:col-span-3 px-3 py-2 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-2 mb-1
                        ${filters.nugas
                          ? 'bg-gray-900 text-white border-gray-900 shadow-md transform scale-[1.02]'
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border-transparent'}`}
                    >
                      <Laptop className="w-3.5 h-3.5" /> {filters.nugas ? 'Mode Nugas: ON' : 'Aktifkan Mode Nugas'}
                    </button>

                    {/* Individual Filters */}
                    {!filters.nugas && (
                      <>
                        <button
                          onClick={() => toggleFilter('wifi')}
                          className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors border text-center
                            ${filters.wifi ? 'bg-brand-teal text-white border-brand-teal' : 'bg-gray-50 text-gray-600 border-gray-100'}`}
                        >
                          Wifi Stabil
                        </button>
                        <button
                          onClick={() => toggleFilter('power')}
                          className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors border text-center
                            ${filters.power ? 'bg-brand-pink text-white border-brand-pink' : 'bg-gray-50 text-gray-600 border-gray-100'}`}
                        >
                          Colokan
                        </button>
                        <button
                          onClick={() => toggleFilter('ac')}
                          className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors border text-center
                            ${filters.ac ? 'bg-brand-yellow text-yellow-900 border-brand-yellow' : 'bg-gray-50 text-gray-600 border-gray-100'}`}
                        >
                          AC
                        </button>
                        <button
                          onClick={() => toggleFilter('musholla')}
                          className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors border text-center flex items-center justify-center gap-1
                            ${filters.musholla ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-gray-50 text-gray-600 border-gray-100'}`}
                        >
                          <Star className="w-3 h-3" /> Musholla
                        </button>
                        <button
                          onClick={() => toggleFilter('outdoor')}
                          className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors border text-center flex items-center justify-center gap-1
                            ${filters.outdoor ? 'bg-green-600 text-white border-green-600' : 'bg-gray-50 text-gray-600 border-gray-100'}`}
                        >
                          Outdoor
                        </button>
                      </>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Floating Bottom Carousel (Feature #9: 3D Tilt Cards) */}
      <AnimatePresence>
        {!selectedShop && filteredShops.length > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', damping: 20 }}
            className="absolute bottom-6 left-0 right-0 z-[400] flex gap-4 overflow-x-auto px-4 pb-4 pt-2 scrollbar-hide snap-x perspective-1000"
          >
            {filteredShops.map(shop => (
              <div key={shop.id} className="snap-center">
                <TiltCard shop={shop} onClick={() => handleShopSelect(shop)} />
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Coffee Shop Detail Sheet */}
      <AnimatePresence>
        {selectedShop && (
          <CoffeeShopDetail
            shop={selectedShop}
            user={user}
            onClose={() => setSelectedShop(null)}
            onLogin={() => setIsLoginOpen(true)}
          />
        )}
      </AnimatePresence>

      {/* Login Modal */}
      <AnimatePresence>
        {isLoginOpen && (
          <LoginModal
            isOpen={isLoginOpen}
            onClose={() => setIsLoginOpen(false)}
            onLogin={handleLoginSuccess}
          />
        )}
      </AnimatePresence>

      {/* Leaderboard Modal */}
      <AnimatePresence>
        {isLeaderboardOpen && (
          <LeaderboardModal
            isOpen={isLeaderboardOpen}
            onClose={() => setIsLeaderboardOpen(false)}
            currentUser={user ? { ...user, ...profile } : null}
          />
        )}
      </AnimatePresence>
    </main>
  )
}

export default function MapPage() {
  return (
    <ToastProvider>
      <MapContent />
    </ToastProvider>
  )
}
