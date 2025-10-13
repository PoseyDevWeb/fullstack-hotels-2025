// src/app/hotels/new/page.tsx
'use client'

import HotelForm from '@/components/hotels/hotelForm/HotelForm'
import { Box } from '@chakra-ui/react'
import { useSearchParams } from 'next/navigation'

export default function HotelNewPage() {
  const search = useSearchParams()
  const id = search?.get('id') ?? undefined

  return (
    <Box maxW="900px" mx="auto" py={8} px={4}>
      <HotelForm hotelId={id} />
    </Box>
  )
}
