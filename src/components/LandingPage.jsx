'use client'

import { motion } from 'framer-motion'
import { Coffee, ArrowRight, MapPin, Star } from 'lucide-react'
import Link from 'next/link'
import { useKopiSound } from '@/hooks/useKopiSound'
import { useState } from 'react'

export default function LandingPage() {
  const playSound = useKopiSound()
  const [hovered, setHovered] = useState(false)

  const dropVariants = {
    initial: { y: -50, opacity: 0, scale: 0 },
    animate: {
      y: 0,
      opacity: 1,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 200,
        damping: 10,
        delay: 0.2
      }
    },
    hover: {
      y: [0, 5, 0],
      transition: { repeat: Infinity, duration: 1.5 }
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF6F8] relative overflow-hidden font-sans selection:bg-brand-pink/30">
      {/* Decorative Warm Blobs */}
      <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-[#FFD1DC]/40 rounded-full blur-[100px] -z-1" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[600px] h-[600px] bg-[#B2F7EF]/40 rounded-full blur-[120px] -z-1" />

      {/* Header */}
      <header className="px-6 py-6 md:px-12 flex justify-between items-center relative z-10 w-full max-w-7xl mx-auto">
        <div className="flex items-center gap-3 font-bold text-2xl text-gray-800 tracking-tight">
          <motion.div
            className="bg-gray-900 p-2.5 rounded-2xl shadow-lg shadow-brand-pink/20"
            whileHover={{ rotate: 10 }}
          >
            <Coffee className="w-6 h-6 text-[#F7D060]" />
          </motion.div>
          <span>KopiLoop</span>
        </div>
        <nav className="flex gap-4">
          <Link href="/map" className="bg-white hover:bg-gray-50 px-6 py-2.5 rounded-full text-sm font-bold text-gray-900 transition-all shadow-sm border border-gray-100 ring-1 ring-gray-100 hover:ring-gray-200">
            Mulai Jelajah
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 relative z-10 max-w-5xl mx-auto w-full py-12 md:py-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative"
        >
          {/* Coffee Drop Animation Element above title */}
          <motion.div
            className="absolute -top-16 left-1/2 -translate-x-1/2 w-8 h-12 bg-gradient-to-b from-[#7A5C58] to-[#4A3B39] rounded-full rounded-t-[100%] rounded-b-[40%]"
            variants={dropVariants}
            initial="initial"
            animate="animate"
            style={{ filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.1))' }}
          />

          <span className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-white border border-brand-lilac text-gray-500 text-xs font-bold tracking-widest uppercase mb-8 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            Banjarmasin Edition
          </span>

          <h1 className="text-5xl md:text-8xl font-black text-gray-900 mb-8 leading-[1.1] tracking-tight">
            Tahu sebelum <br />
            <span className="relative inline-block text-transparent bg-clip-text bg-gradient-to-r from-[#EF476F] via-[#F7D060] to-[#06D6A0]">
              datang.
              <motion.svg
                className="absolute -bottom-2 w-full h-3 md:h-5 text-brand-aqua/50 left-0 -z-10"
                viewBox="0 0 100 10"
                preserveAspectRatio="none"
              >
                <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="8" fill="none" />
              </motion.svg>
            </span>
          </h1>

          <p className="text-lg md:text-2xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed font-medium">
            Jangan buang waktu putar balik. Cek status keramaian coffeeshop favoritmu secara real-time.
          </p>

          <div className="flex flex-col sm:flex-row gap-5 justify-center items-center w-full">
            <Link
              href="/map"
              onClick={() => playSound('ui', 'intro')}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              className="relative group flex items-center justify-center gap-4 bg-gray-900 hover:bg-black text-white font-bold py-5 px-12 rounded-full shadow-2xl shadow-gray-900/20 hover:shadow-gray-900/30 transition-all transform hover:-translate-y-1 text-lg w-full sm:w-auto overflow-hidden"
            >
              <span className="relative z-10">Cari Spot Nongkrong</span>
              <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />

              {/* Button Fill Animation */}
              <motion.div
                className="absolute inset-0 bg-brand-aqua"
                initial={{ x: '-100%' }}
                animate={{ x: hovered ? '0%' : '-100%' }}
                transition={{ duration: 0.3 }}
                style={{ mixBlendMode: 'overlay' }}
              />
            </Link>
          </div>

          <div className="mt-8 flex items-center justify-center gap-6 text-sm font-semibold text-gray-400">
            <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> 122+ Lokasi</span>
            <span className="flex items-center gap-1"><Star className="w-4 h-4 text-yellow-500 fill-yellow-500" /> Terpercaya</span>
          </div>
        </motion.div>

        {/* Feature Cards with Glassmorphism */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-24 w-full"
        >
          {[
            {
              color: 'bg-[#FFD1DC]',
              title: 'Cek Crowd',
              desc: 'Sepi, Sedang, atau Full? Tahu sebelum gas.',
              icon: '👀'
            },
            {
              color: 'bg-[#B2F7EF]',
              title: 'Filter Fasilitas',
              desc: 'Butuh colokan atau WiFi kencang? Tinggal filter.',
              icon: '⚡'
            },
            {
              color: 'bg-[#EAE4E9]',
              title: 'Update Warga',
              desc: 'Bantu temanmu dengan update satus real-time.',
              icon: '🤝'
            }
          ].map((feature, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -5 }}
              className="bg-white/80 backdrop-blur-xl p-8 rounded-3xl border border-white/60 shadow-lg shadow-gray-200/50 text-left relative overflow-hidden group"
            >
              <div className={`w-14 h-14 ${feature.color} rounded-2xl mb-6 flex items-center justify-center text-2xl shadow-inner group-hover:scale-110 transition-transform duration-300`}>
                {feature.icon}
              </div>
              <h3 className="font-bold text-xl mb-3 text-gray-900 group-hover:text-gray-700 transition-colors">{feature.title}</h3>
              <p className="text-base text-gray-500 leading-relaxed group-hover:text-gray-600 transition-colors">{feature.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </main>

      <footer className="p-8 text-center text-gray-400 text-sm relative z-10 font-medium border-t border-gray-100 bg-white/50 backdrop-blur-sm">
        &copy; {new Date().getFullYear()} KopiLoop Banjarmasin. Built for the community.
      </footer>
    </div>
  )
}
