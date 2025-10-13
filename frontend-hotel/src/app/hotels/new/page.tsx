// src/app/hotels/new/page.tsx
import HotelFormClient from '@/components/hotels/hotelForm/HotelFormClient'
import { Box } from '@chakra-ui/react'
import { Suspense } from 'react'

export default function HotelNewPage() {
  return (
    <Box maxW="900px" mx="auto" py={8} px={4}>
      <Suspense fallback={null}>
        <HotelFormClient />
      </Suspense>
    </Box>
  )
}

