'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { X, Mail, Lock, Check, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useKopiSound } from '@/hooks/useKopiSound'
import { useToast } from '@/components/ui/KopiToast'

import { supabase } from '@/lib/supabase'

export default function LoginModal({ isOpen, onClose }) {
  const [mode, setMode] = useState('login') // 'login' | 'register' | 'forgot'
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({ email: '', password: '' })

  const playSound = useKopiSound()
  const { addToast } = useToast()

  if (!isOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    playSound('ui', 'click')

    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password
        })
        if (error) throw error
        addToast(`Selamat datang kembali! 👋`, 'success')
        onClose()
      } else if (mode === 'register') {
        const { error } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: { name: formData.email.split('@')[0] },
            emailRedirectTo: window.location.origin
          }
        })
        if (error) throw error
        // addToast(`Link verifikasi dikirim ke email! 📧 Cek Inbox/Spam.`, 'success') 
        setMode('success')
        playSound('auth_success')

      } else if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(formData.email, {
          redirectTo: window.location.origin,
        })
        if (error) throw error
        // addToast(`Instruksi reset password dikirim ke email. 📩`, 'success')
        setMode('success_reset')
      }
    } catch (err) {
      console.error(err)
      addToast(err.message || 'Terjadi kesalahan', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = () => {
    addToast("Fitur Login Google segera hadir! Gunakan email dulu ya.", "info")
  }

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />

      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="h-28 bg-gradient-to-br from-brand-teal to-teal-600 relative overflow-hidden flex items-center justify-center">
          <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/coffee.png')]"></div>
          <h2 className="text-3xl font-bold text-white tracking-tight relative z-10">KopiLoop</h2>
          <button onClick={onClose} className="absolute top-4 right-4 text-white/80 hover:text-white bg-black/20 hover:bg-black/40 p-2 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-8 pt-6">
          {(mode === 'success' || mode === 'success_reset') ? (
            <div className="text-center py-4">
              <div className="w-20 h-20 bg-teal-50 text-brand-teal rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-teal-100">
                <Mail className="w-10 h-10 animate-pulse" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Cek Email Anda!</h3>
              <p className="text-gray-500 text-sm mb-8 px-2 leading-relaxed">
                {mode === 'success'
                  ? `Kami telah mengirimkan link verifikasi ke ${formData.email}.`
                  : `Instruksi untuk mereset password telah dikirim ke email Anda.`}
                <br /><br />
                <span className="font-semibold text-gray-700">Silahkan klik link di email tersebut untuk melanjutkan.</span>
              </p>
              <button
                onClick={() => setMode('login')}
                className="w-full bg-gray-900 text-white font-bold py-3 rounded-xl hover:bg-black transition-colors"
              >
                Kembali ke Login
              </button>
            </div>
          ) : (
            <>
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">
                  {mode === 'login' && 'Selamat Datang Kembali!'}
                  {mode === 'register' && 'Gabung Komunitas'}
                  {mode === 'forgot' && 'Reset Password'}
                </h3>
                <p className="text-xs text-brand-teal mt-1 font-semibold flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Data Anda terenkripsi & aman.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 ml-1">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      required
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/20 outline-none transition-all text-sm font-medium"
                      placeholder="nama@email.com"
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                </div>

                {mode !== 'forgot' && (
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700 ml-1">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/20 outline-none transition-all text-sm font-medium"
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                )}

                {mode === 'login' && (
                  <div className="flex justify-end">
                    <button type="button" onClick={() => setMode('forgot')} className="text-xs font-bold text-gray-400 hover:text-brand-teal">
                      Lupa Kata Sandi?
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gray-900 text-white font-bold py-3 rounded-xl shadow-lg shadow-gray-200 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      {mode === 'login' && 'Masuk Sekarang'}
                      {mode === 'register' && 'Daftar Gratis'}
                      {mode === 'forgot' && 'Kirim Link Reset'}
                    </>
                  )}
                </button>

                {mode !== 'forgot' && (
                  <>
                    <div className="relative my-6">
                      <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
                      <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-gray-400 font-medium">Atau</span></div>
                    </div>

                    <button type="button" onClick={handleGoogleLogin} className="w-full bg-white border border-gray-200 text-gray-700 font-bold py-2.5 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
                      <img src="https://www.google.com/favicon.ico" alt="Google" className="w-4 h-4" />
                      Google Account
                    </button>
                  </>
                )}
              </form>

              <div className="mt-6 text-center text-sm">
                {mode === 'forgot' ? (
                  <button
                    onClick={() => setMode('login')}
                    className="font-bold text-gray-500 hover:text-gray-900"
                  >
                    Kembali ke Login
                  </button>
                ) : (
                  <>
                    <span className="text-gray-500">{mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}</span>
                    <button
                      onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                      className="ml-1 font-bold text-brand-teal hover:underline"
                    >
                      {mode === 'login' ? 'Daftar disini' : 'Masuk disini'}
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  )
}
