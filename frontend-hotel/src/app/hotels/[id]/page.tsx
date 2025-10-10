'use client'

import HotelDetailClient from '@/components/hotels/HotelDetailClient'
import * as React from 'react'

interface HotelPageProps {
  params: Promise<{ id: string }>
}

export default function HotelPage({ params }: HotelPageProps) {
  const { id: hotelId } = React.use(params)

  return <HotelDetailClient hotelId={hotelId} />
}
