import { useEffect, useState } from 'react'
import { apiFetch } from '@/services/api'

// export interface Hotel {
//   id: number
//   name: string
//   city: string
//   price_per_night: number
//   max_capacity: number
//   description: string
//   pictures?: Array<{
//     id?: number
//     filepath?: string
//     url?: string
//     path?: string
//     src?: string
//     filename?: string
//   }>
// }

export type HotelPicture = {
  id?: number
  filepath?: string
  url?: string
  position?: number
}

export type Hotel = {
  id: number
  name: string
  address1?: string
  address2?: string | null
  zipcode?: string
  city?: string
  country?: string
  lat?: number
  lng?: number
  description?: string
  max_capacity?: number
  price_per_night?: number
  pictures?: HotelPicture[]
}

interface ApiResponse {
  data: Hotel[]
  meta: { current_page: number; last_page: number; total: number }
}

export function useHotels(query: string, sort: string, order: string, page: number) {
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [meta, setMeta] = useState<ApiResponse['meta']>()

  useEffect(() => {
    const fetchHotels = async () => {
      try {
        setLoading(true)
        const params = new URLSearchParams({
          q: query,
          sort,
          order,
          page: page.toString(),
        })
        const res = await apiFetch<ApiResponse>(`/hotels?${params}`)
        
        
        setHotels(res.data || [])
        
        // Validation et normalisation des métadonnées de pagination
        const validatedMeta = {
          current_page: Number(res.meta?.current_page) || 1,
          last_page: Number(res.meta?.last_page) || 1,
          total: Number(res.meta?.total) || 0
        }
        setMeta(validatedMeta)
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Une erreur est survenue')
      } finally {
        setLoading(false)
      }
    }
    fetchHotels()
  }, [query, sort, order, page])

  return { hotels, loading, error, meta }
}
