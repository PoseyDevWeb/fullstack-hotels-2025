'use client'

import { useState, useEffect, ChangeEvent } from 'react'
import { getHotel, apiFetch } from '@/services/api'
import type { Hotel } from '@/hooks/useHotels'
import type { PhotoFile } from './useHotelPhotos'

type InputChange =
  | ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  | { target: { name: string; value: any } }

export type ReturnTypeUseHotelForm = {
  values: Partial<Hotel>
  errors: Record<string, string>
  handleChange: (e: InputChange) => void
  validate: () => boolean
  submit: (files: PhotoFile[]) => Promise<void>
  reset: () => void
  loading: boolean
}

export function useHotelForm(hotelId?: string): ReturnTypeUseHotelForm {
  const [values, setValues] = useState<Partial<Hotel>>({})
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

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

  const handleChange = (e: InputChange) => {
    const { name, value } = e.target
    setValues((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => {
      const next = { ...prev }
      delete next[name]
      return next
    })
  }

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {}

    const required = [
      ['name', 'Nom obligatoire'],
      ['address1', 'Adresse obligatoire'],
      ['zipcode', 'Code postal obligatoire'],
      ['city', 'Ville obligatoire'],
      ['country', 'Pays obligatoire'],
    ] as const

    required.forEach(([key, message]) => {
      const val = (values as any)[key]
      if (val === undefined || val === null || String(val).trim() === '') {
        nextErrors[key] = message
      }
    })

    const toNumber = (v: unknown): number | undefined =>
      typeof v === 'number' ? v : v === undefined || v === null || v === '' ? undefined : Number(v)

    const maxCapacity = toNumber(values.max_capacity)
    if (maxCapacity === undefined || Number.isNaN(maxCapacity) || maxCapacity < 1) {
      nextErrors.max_capacity = 'Capacité minimale: 2'
    }

    const price = toNumber(values.price_per_night)
    if (price === undefined || Number.isNaN(price) || price < 0) {
      nextErrors.price_per_night = 'Le prix doit être supérieur ou égal à 0'
    }

    const lat = toNumber(values.lat)
    if (lat === undefined || Number.isNaN(lat) || lat < -90 || lat > 90) {
      nextErrors.lat = 'Latitude invalide (entre -90 et 90)'
    }

    const lng = toNumber(values.lng)
    if (lng === undefined || Number.isNaN(lng) || lng < -180 || lng > 180) {
      nextErrors.lng = 'Longitude invalide (entre -180 et 180)'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const submit = async (files: PhotoFile[]) => {
    setLoading(true)
    try {
      if (!validate()) {
        const error = new Error('Veuillez corriger les champs en erreur avant de continuer')
        ;(error as any).code = 'VALIDATION_ERROR'
        throw error
      }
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

  return { values, errors, handleChange, validate, submit, reset, loading }
}
