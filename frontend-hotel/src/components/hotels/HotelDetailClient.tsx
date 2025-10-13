'use client'

import { useState, useEffect } from 'react'
import {
  Box, Heading, Text, Stack, Badge, Button, Flex,
  Spinner, useToast, Link as ChakraLink,
} from '@chakra-ui/react'
import NextLink from 'next/link'
import { useRouter } from 'next/navigation'
import HotelGallery from './HotelGallery/HotelGallery'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { deleteHotel as deleteHotelApi, getHotel } from '@/services/api' // ✅ ajout getHotel
import type { Hotel } from '@/hooks/useHotels'

interface Props {
  hotelId: string
}

export default function HotelDetailClient({ hotelId }: Props) {
  const [hotel, setHotel] = useState<Hotel | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const toast = useToast()
  const router = useRouter()

 // ✅ Charger directement depuis l’API
  useEffect(() => {
    if (!hotelId) return

    const fetchHotel = async () => {
      try {
        setLoading(true)
        const data = (await getHotel(hotelId)) as Hotel // 👈 on caste le type ici
        setHotel(data)
      } catch (err: any) {
        console.error('Erreur lors du chargement de l’hôtel :', err)
        setHotel(null)
      } finally {
        setLoading(false)
      }
    }

    fetchHotel()
  }, [hotelId])


  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteHotelApi(hotelId)
      toast({
        title: 'Supprimé',
        description: "L’hôtel a été supprimé",
        status: 'success',
        duration: 3000,
        isClosable: true,
      })
      router.push('/hotels')
    } catch (err: any) {
      toast({
        title: 'Erreur',
        description: err?.message || 'Impossible de supprimer',
        status: 'error',
      })
    } finally {
      setDeleting(false)
      setConfirmOpen(false)
    }
  }

  if (loading) {
    return (
      <Flex align="center" justify="center" py={20}>
        <Spinner size="xl" />
      </Flex>
    )
  }

  if (!hotel) {
    return (
      <Box maxW="900px" mx="auto" py={12} px={4}>
        <Heading size="md" mb={4}>Hôtel introuvable</Heading>
        <Text mb={4}>L'hôtel demandé n'existe pas.</Text>
        <Button as={NextLink} href="/hotels" colorScheme="blue">
          Retour à la liste
        </Button>
      </Box>
    )
  }

  const address = [hotel.address1, hotel.address2, hotel.zipcode, hotel.city, hotel.country]
    .filter(Boolean)
    .join(', ')

  return (
    <Box maxW="1100px" mx="auto" py={8} px={4}>
      <Flex justify="space-between" align="start" mb={6} wrap="wrap" gap={4}>
        <Box>
          <Heading>{hotel.name}</Heading>
          <Text color="gray.600" mt={2}>{address}</Text>
          <Stack direction="row" spacing={3} mt={3}>
            <Badge colorScheme="green">{hotel.city}</Badge>
            <Badge colorScheme="purple">{hotel.country}</Badge>
            <Badge>{hotel.max_capacity} places max</Badge>
            <Badge>{hotel.price_per_night} € / nuit</Badge>
          </Stack>
        </Box>

        <Flex align="center" gap={3}>
          <Button as={NextLink} href={`/hotels/new?id=${hotel.id}`} colorScheme="blue">
            Modifier
          </Button>
          <Button colorScheme="red" onClick={() => setConfirmOpen(true)}>
            Supprimer
          </Button>
        </Flex>
      </Flex>

      <Box mb={6}>
        <Heading size="md" mb={3}>Description</Heading>
        <Text whiteSpace="pre-wrap" color="gray.700">{hotel.description || '—'}</Text>
      </Box>

      <Box mb={6}>
        <Heading size="md" mb={3}>Photos</Heading>
        <HotelGallery pictures={hotel.pictures || []}  hotelId={hotel.id}/>
      </Box>

      <Box mb={6}>
        <Heading size="md" mb={3}>Coordonnées</Heading>
        <Stack spacing={1}>
          <Text>Latitude : {hotel.lat ?? '—'}</Text>
          <Text>Longitude : {hotel.lng ?? '—'}</Text>
          {hotel.lat && hotel.lng && (
            <Text>
              Lien Google Maps:{' '}
              <ChakraLink
                href={`https://www.google.com/maps/search/?api=1&query=${hotel.lat},${hotel.lng}`}
                isExternal
                color="blue.500"
              >
                Ouvrir dans Google Maps
              </ChakraLink>
            </Text>
          )}
        </Stack>
      </Box>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Supprimer cet hôtel ?"
        description="Cette action est irréversible. Voulez-vous vraiment supprimer cet hôtel ?"
        confirmLabel={deleting ? 'Suppression…' : 'Supprimer'}
      />
    </Box>
  )
}
