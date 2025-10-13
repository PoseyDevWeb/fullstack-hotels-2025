'use client'

import { useQuery } from '@tanstack/react-query'
import { getHotel } from '@/services/api'
import type { Hotel } from '@/hooks/useHotels'

export function useHotel(id?: string) {
  return useQuery({
    enabled: !!id,
    queryKey: ['hotel', id],
    queryFn: async () => (await getHotel(id!)) as Hotel,
  })
}


