'use client'

import { useState, useEffect, ChangeEvent } from 'react'
import { getHotel, apiFetch } from '@/services/api'
import type { Hotel } from '@/hooks/useHotels'
import type { PhotoFile } from './useHotelPhotos'

export type ReturnTypeUseHotelForm = {
  values: Partial<Hotel>
  handleChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
  submit: (files: PhotoFile[]) => Promise<void>
  reset: () => void
  loading: boolean
}

export function useHotelForm(hotelId?: string): ReturnTypeUseHotelForm {
  const [values, setValues] = useState<Partial<Hotel>>({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!hotelId) return

    const fetchHotel = async () => {
      setLoading(true)
      try {
        const data = (await getHotel(hotelId)) as Hotel
        setValues({ ...data })
      } catch (err) {
        console.error('Erreur lors du chargement de l’hôtel :', err)
      } finally {
        setLoading(false)
      }
    }

    fetchHotel()
  }, [hotelId])

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  const submit = async (files: PhotoFile[]) => {
    setLoading(true)
    try {
      let currentHotelId = hotelId
  
      if (hotelId) {
        await apiFetch(`/hotels/${hotelId}`, {
          method: 'PUT',
          body: JSON.stringify(values),
        })
      } else {
        type ApiResponse<T> = { data: T }
        const created = (await apiFetch('/hotels', {
          method: 'POST',
          body: JSON.stringify(values),
        })) as ApiResponse<Hotel>
        currentHotelId = created.data?.id?.toString()
      }
    // ✅ Upload photos si des fichiers sont présents
    if (files.length && currentHotelId) {
      await Promise.all(
        files.map(async (fileWithPosition) => {
          const formData = new FormData()
          formData.append('picture', fileWithPosition.file)
          
          // Ajouter la position si elle est définie
          if (fileWithPosition.position) {
            formData.append('position', fileWithPosition.position.toString())
          }

          await apiFetch(`/hotels/${currentHotelId}/pictures`, {
            method: 'POST',
            body: formData,
          })
        })
      )
    }

    } catch (err) {
      console.error('Erreur lors de la sauvegarde :', err)
      throw err
    } finally {
      setLoading(false)
    }
  }
  
  const reset = () => setValues({})

  return { values, handleChange, submit, reset, loading }
}
