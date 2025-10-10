'use client'
import { useState, useEffect } from 'react'
import { Box, Button, Heading, Flex, Link } from '@chakra-ui/react'
import { useHotels } from '@/hooks/useHotels'
import { HotelSearchBar } from '@/components/hotels/HotelSearchBar'
import { HotelTable } from '@/components/hotels/HotelTable'
import { Pagination } from '@/components/ui/Pagination'
import { Loader } from '@/components/ui/Loader'
import { EmptyState } from '@/components/ui/EmptyState'
import NextLink from 'next/link'

export default function HotelsPage() {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('name')
  const [order, setOrder] = useState('asc')
  const [page, setPage] = useState(1)

  const { hotels, loading, error, meta } = useHotels(query, sort, order, page)

  if (loading) return <Loader />
  if (error) {
    return (
      <Box maxW="1200px" mx="auto" py={8} px={4}>
        <Box bg="red.50" border="1px solid" borderColor="red.200" borderRadius="md" p={4}>
          <Box color="red.800" fontWeight="bold" mb={2}>Erreur!</Box>
          <Box color="red.700">{error}</Box>
        </Box>
      </Box>
    )
  }

  return (
    <Box maxW="1200px" mx="auto" py={8} px={4}>
      <Flex justify="space-between" align="center" mb={6}>
        <Heading size="lg">Liste des hébergements</Heading>
        <Link as={NextLink} href="/hotels/new">
          <Button colorScheme="green">
            ➕ Nouvel hôtel
          </Button>
        </Link>
      </Flex>

      <HotelSearchBar
        onSearch={(newQuery) => {
          setQuery(newQuery)
          setPage(1) // Reset à la page 1 lors d'une nouvelle recherche
        }}
        onSortChange={(field, order) => {
          setSort(field)
          setOrder(order)
          setPage(1) // Reset à la page 1 lors d'un changement de tri
        }}
      />

      {hotels.length === 0 ? (
        <EmptyState message="Aucun hébergement trouvé." />
      ) : (
        <>
          <HotelTable hotels={hotels} />
          {meta && (
            <Pagination
              currentPage={page}
              lastPage={meta.last_page}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </Box>
  )
}
