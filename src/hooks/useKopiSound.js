'use client'

import { useCallback, useRef, useEffect } from 'react'

// Map Code Actions -> Real Filenames (Based on actual /public/sounds/kopiloop contents)
const SOUND_MAP = {
  'ui_intro': 'ui_intro',
  'ui_success': 'ui_vote_success',
  'ui_error': 'filter_no_results',
  'filter_applied': 'filter_applied',
  'auth_success': 'onboarding_welcome',
  'app_exit': 'app_goodbye',
  'gps_error': 'alert_gps_error',

  // Missing ones added:
  'alert_full': 'alert_full',
  'weather_rain': 'weather_rain',
  'share_prompt': 'share_prompt'
}

export function useKopiSound() {
  const audioCache = useRef({})

  // 1. Preload sounds on mount for instant playback
  useEffect(() => {
    if (typeof window === 'undefined') return

    // Get unique filenames to load
    const distinctFiles = [...new Set(Object.values(SOUND_MAP))]

    distinctFiles.forEach(filename => {
      const path = `/sounds/kopiloop/${filename}.mp3`
      const audio = new Audio(path)
      audio.volume = 0.4
      audioCache.current[filename] = audio
    })
  }, [])

  const playSound = useCallback((category, funcName) => {
    if (typeof window === 'undefined') return

    // 1. Construct the logical key (e.g. 'ui_click')
    const actionKey = funcName ? `${category}_${funcName}` : category

    // 2. Map to physical filename
    const filename = SOUND_MAP[actionKey]

    // IF NO MAPPING FOUND: Do NOT play (Avoids 404s for missing sounds like ui_click)
    if (!filename) return

    try {
      let audio = audioCache.current[filename]

      // If not cached/preloaded, create on fly
      if (!audio) {
        const path = `/sounds/kopiloop/${filename}.mp3`
        audio = new Audio(path)
        audio.volume = 0.4
        audioCache.current[filename] = audio
      } else {
        audio.currentTime = 0
      }

      audio.play().catch(() => {
        // Silent fail
      })
    } catch (e) {
      // Ignore
    }
  }, [])

  return playSound
}
