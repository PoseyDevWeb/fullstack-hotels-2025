// src/components/hotels/hotelForm/HotelFormClient.tsx
'use client'

import { useSearchParams } from 'next/navigation'
import HotelForm from './HotelForm'

export default function HotelFormClient() {
  const search = useSearchParams()
  const id = search?.get('id') ?? undefined

  return <HotelForm hotelId={id} />
}
