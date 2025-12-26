'use client'

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { MapPin, Star } from 'lucide-react'

export default function TiltCard({ shop, onClick }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const mouseX = useSpring(x, { stiffness: 500, damping: 100 })
  const mouseY = useSpring(y, { stiffness: 500, damping: 100 })

  const rotateX = useTransform(mouseY, [-0.5, 0.5], ["7deg", "-7deg"])
  const rotateY = useTransform(mouseX, [-0.5, 0.5], ["-7deg", "7deg"])

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const width = rect.width
    const height = rect.height

    const mouseXFromCenter = e.clientX - rect.left - width / 2
    const mouseYFromCenter = e.clientY - rect.top - height / 2

    x.set(mouseXFromCenter / width)
    y.set(mouseYFromCenter / height)
  }

  const handleMouseLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="min-w-[280px] h-[120px] bg-white rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] p-3 flex gap-3 cursor-pointer snap-center border border-gray-100/50 relative overflow-hidden group perspective-1000"
    >
      {/* Shine Effect */}
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent z-10 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-500" />

      <div className="w-24 h-full rounded-xl bg-gray-200 shrink-0 overflow-hidden relative z-0">
        <img
          src={shop.images?.[0] || `https://source.unsplash.com/200x200/?coffee,cafe,${shop.id}`}
          alt={shop.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          onError={(e) => e.target.src = 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=200&q=80'}
        />
        <div className="absolute top-1 left-1 bg-black/50 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
          {shop.status || 'Sepi'}
        </div>
        {shop.distance !== undefined && shop.distance !== null && (
          <div className="absolute bottom-1 right-1 bg-white/90 backdrop-blur-md text-teal-800 text-[9px] font-bold px-1.5 py-0.5 rounded-md shadow-sm">
            {shop.distance < 1 ? `${Math.round(shop.distance * 1000)}m` : `${shop.distance.toFixed(1)} km`}
          </div>
        )}
      </div>

      <div className="flex flex-col justify-center flex-1 min-w-0 z-0">
        <h3 className="font-bold text-gray-900 text-sm truncate group-hover:text-brand-teal transition-colors">{shop.name}</h3>

        <div className="flex items-center gap-1 text-xs text-brand-yellow font-bold mt-1">
          <Star className="w-3 h-3 fill-current" /> {shop.rating?.toFixed(1) || 'N/A'}
          <span className="text-gray-300 text-[10px] font-normal">({shop.review_count || 0})</span>
        </div>

        <div className="mt-auto">
          <div className="flex flex-wrap gap-1 mb-1">
            {shop.facilities?.wifi && <span className="text-[9px] bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded">WiFi</span>}
            {shop.facilities?.power && <span className="text-[9px] bg-pink-50 text-pink-700 px-1.5 py-0.5 rounded">⚡</span>}
          </div>
          <div className="flex items-center gap-1 text-[10px] text-gray-400 truncate">
            <MapPin className="w-3 h-3" /> {shop.address?.split(',')[0]}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
