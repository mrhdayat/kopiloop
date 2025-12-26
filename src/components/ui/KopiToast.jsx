'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Coffee, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { useState, useEffect, createContext, useContext } from 'react'

const ToastContext = createContext()

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = (message, type = 'success') => {
    const id = Date.now() + Math.random() // Fix duplicate key error
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => removeToast(id), 3000)
  }

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <Toast key={toast.id} {...toast} onClose={() => removeToast(toast.id)} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)

function Toast({ message, type, onClose }) {
  const variants = {
    initial: { opacity: 0, y: 50, scale: 0.9 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, scale: 0.9, transition: { duration: 0.2 } }
  }

  const styles = {
    success: { bg: 'bg-[#B2F7EF]', text: 'text-teal-800', border: 'border-teal-200', icon: <CheckCircle className="w-5 h-5" /> },
    error: { bg: 'bg-[#FFD1DC]', text: 'text-pink-800', border: 'border-pink-200', icon: <XCircle className="w-5 h-5" /> },
    info: { bg: 'bg-[#EAE4E9]', text: 'text-purple-800', border: 'border-purple-200', icon: <AlertCircle className="w-5 h-5" /> },
    coffee: { bg: 'bg-[#F7D060]', text: 'text-yellow-900', border: 'border-yellow-200', icon: <Coffee className="w-5 h-5" /> }
  }

  const style = styles[type] || styles.info

  return (
    <motion.div
      layout
      variants={variants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={`${style.bg} ${style.border} border shadow-lg backdrop-blur-md p-4 rounded-2xl flex items-center gap-3 w-80 pointer-events-auto`}
    >
      <div className={`p-2 rounded-full bg-white/50`}>
        {style.icon}
      </div>
      <div>
        <p className={`font-bold text-sm ${style.text}`}>{message}</p>
      </div>
    </motion.div>
  )
}
