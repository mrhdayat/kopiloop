'use client'

import { motion } from 'framer-motion'
import { X, Trophy, Medal, Crown } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function LeaderboardModal({ isOpen, onClose, currentUser }) {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isOpen) {
      fetchLeaderboard()
    }
  }, [isOpen])

  const fetchLeaderboard = async () => {
    setLoading(true)
    // Fetch Top 50 Users by XP
    const { data, error } = await supabase
      .from('user_profiles')
      .select('id, name, xp, current_rank, avatar_url')
      .order('xp', { ascending: false })
      .limit(50)

    if (data) setUsers(data)
    setLoading(false)
  }

  if (!isOpen) return null

  const getMedal = (index) => {
    if (index === 0) return <Crown className="w-5 h-5 text-yellow-500 fill-yellow-500 animate-pulse" />
    if (index === 1) return <Medal className="w-5 h-5 text-gray-400 fill-gray-400" />
    if (index === 2) return <Medal className="w-5 h-5 text-orange-400 fill-orange-400" />
    return <span className="text-xs font-bold text-gray-400 w-5 text-center">#{index + 1}</span>
  }

  return (
    <div className="fixed inset-0 z-[1100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-brand-teal to-teal-700 p-6 text-white text-center relative shrink-0">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3 border-2 border-white/30 backdrop-blur-md shadow-lg">
            <Trophy className="w-8 h-8 text-yellow-300 fill-yellow-300 drop-shadow-sm" />
          </div>
          <h2 className="text-2xl font-bold">Top Hunters 🏆</h2>
          <p className="text-teal-100 text-xs">Pahlawan data KopiLoop bulan ini!</p>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-gray-50">
          {loading ? (
            <div className="text-center py-10 text-gray-400 animate-pulse">Memuat data juara...</div>
          ) : users.length === 0 ? (
            <div className="text-center py-10 text-gray-400">Belum ada data. Jadilah yang pertama!</div>
          ) : (
            users.map((u, index) => {
              const isMe = currentUser?.id === u.id
              return (
                <div
                  key={u.id}
                  className={`flex items-center gap-3 p-3 rounded-2xl transition-all border
                    ${isMe ? 'bg-white border-brand-teal shadow-md scale-[1.02] ring-1 ring-brand-teal' : 'bg-white border-gray-100 shadow-sm'}
                  `}
                >
                  <div className="flex items-center justify-center w-8 shrink-0">
                    {getMedal(index)}
                  </div>

                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden border border-gray-100 shrink-0">
                    {u.avatar_url ? (
                      <img src={u.avatar_url} alt={u.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-lg">😎</span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-bold truncate ${isMe ? 'text-brand-teal' : 'text-gray-800'}`}>
                      {u.name || 'Anonymous User'}
                      {isMe && <span className="ml-2 text-[9px] bg-brand-teal text-white px-1.5 py-0.5 rounded-full">YOU</span>}
                    </p>
                    <p className="text-[10px] text-gray-500 font-medium truncate">{u.current_rank || 'Warga Sipil'}</p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-sm font-black text-gray-900">{u.xp || 0}</p>
                    <p className="text-[9px] text-gray-400 uppercase font-bold">XP</p>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* My Position (Sticky Bottom if needed, simplified here) */}
        {!loading && currentUser && (
          <div className="p-3 bg-white border-t border-gray-100 text-center text-xs text-gray-500">
            Terus berkontribusi untuk naik rank! 🚀
          </div>
        )}
      </motion.div>
    </div>
  )
}
