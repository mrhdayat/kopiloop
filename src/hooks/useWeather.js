import { useState, useEffect } from 'react'

export const useWeather = () => {
  const [weather, setWeather] = useState({
    temp: 30, // Default warm
    isRaining: false,
    isDay: true,
    label: 'Cerah',
    code: 0
  })

  useEffect(() => {
    // Banjarmasin Coords
    const lat = -3.3194
    const lng = 114.5908

    const fetchWeather = async () => {
      // Basic offline check
      if (typeof navigator !== 'undefined' && !navigator.onLine) return

      try {
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,is_day,precipitation,weather_code&timezone=Asia%2FSingapore`)

        if (!res.ok) return // Skip if API down

        const data = await res.json()

        if (data.current) {
          const code = data.current.weather_code
          const isRaining = (code >= 51 && code <= 67) || (code >= 80 && code <= 99)
          // Codes: 0=Clear, 1-3=Cloudy, 51+=Rain/Drizzle, 95=Thunder

          let label = 'Cerah'
          if (code > 0 && code <= 3) label = 'Berawan'
          if (isRaining) label = 'Hujan'
          if (code >= 95) label = 'Badai'

          setWeather({
            temp: data.current.temperature_2m,
            isRaining: isRaining,
            isDay: data.current.is_day === 1,
            label: label,
            code: code
          })
        }
      } catch (err) {
        // Silent fail: Weather is optional enhancement.
        // console.debug("Weather API skipped")
      }
    }

    fetchWeather()
    const interval = setInterval(fetchWeather, 60000 * 10) // 10 mins
    return () => clearInterval(interval)
  }, [])

  return weather
}
