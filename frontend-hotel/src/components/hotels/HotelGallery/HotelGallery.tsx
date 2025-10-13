'use client'

import {
  Box,
  SimpleGrid,
  Image as ChakraImage,
  IconButton,
  Flex,
  useDisclosure,
  Input,
  Text,
  useToast,
} from '@chakra-ui/react'
import { useState } from 'react'
import {
  CheckIcon,
} from '@chakra-ui/icons'
import { getBackendOrigin, apiFetch } from '@/services/api'
import type { HotelPicture } from '@/hooks/useHotels'
import HotelGalleryModal from './HotelGalerryModal'

interface Props {
  pictures?: HotelPicture[]
  hotelId?: number
  onUpdate?: (updated: HotelPicture[]) => void
}

export default function HotelGallery({ pictures = [], hotelId, onUpdate }: Props) {
  const { isOpen, onOpen, onClose } = useDisclosure()
  const [index, setIndex] = useState(0)
  const [localPics, setLocalPics] = useState<HotelPicture[]>(pictures)
  const [editedPositions, setEditedPositions] = useState<Record<number, number | null>>({})
  const toast = useToast()
  const origin = getBackendOrigin().replace(/\/$/, '')

  const buildSrc = (p?: HotelPicture) => {
    if (!p) return ''
    const src = p.filepath
    if (!src) return ''
    return src.startsWith('http') ? src : `${origin}/storage/${src}`
  }


  const savePosition = async (id: number) => {
    const newPos = editedPositions[id]
    if (newPos === undefined) return

    const updated = [...localPics]
    const currentIndex = updated.findIndex(p => p.id === id)
    if (currentIndex === -1) return

    const otherIndex = updated.findIndex(p => p.position === newPos && p.id !== id)

    if (otherIndex !== -1) {
      // Échange localement
      const temp = updated[otherIndex].position
      updated[otherIndex].position = updated[currentIndex].position
      updated[currentIndex].position = newPos ?? undefined

      setLocalPics(updated)
      onUpdate?.(updated)

      // 🔹 Envoie au backend pour les deux photos
      try {
        if (hotelId) {
          await Promise.all([
            apiFetch(`/hotels/${hotelId}/pictures/${updated[currentIndex].id}`, {
              method: 'PUT',
              body: JSON.stringify({ position: updated[currentIndex].position }),
            }),
            apiFetch(`/hotels/${hotelId}/pictures/${updated[otherIndex].id}`, {
              method: 'PUT',
              body: JSON.stringify({ position: updated[otherIndex].position }),
            }),
          ])
          toast({ title: 'Positions mises à jour', status: 'success', duration: 2000 })
          setEditedPositions(prev => {
            const copy = { ...prev }
            delete copy[id]
            return copy
          })
        }
      } catch (err: any) {
        console.error('Erreur MAJ position:', err)
        toast({
          title: 'Erreur serveur',
          description: err.message || 'Impossible de mettre à jour la position',
          status: 'error',
          duration: 4000,
        })
      }

    } else {
      // Pas de conflit, on met juste la nouvelle position
      updated[currentIndex].position = newPos ?? undefined
      setLocalPics(updated)
      onUpdate?.(updated)

      try {
        if (hotelId) {
          await apiFetch(`/hotels/${hotelId}/pictures/${updated[currentIndex].id}`, {
            method: 'PUT',
            body: JSON.stringify({ position: updated[currentIndex].position }),
          })
          toast({ title: 'Position mise à jour', status: 'success', duration: 2000 })
          setEditedPositions(prev => {
            const copy = { ...prev }
            delete copy[id]
            return copy
          })
        }
      } catch (err: any) {
        console.error('Erreur MAJ position:', err)
        toast({
          title: 'Erreur serveur',
          description: err.message || 'Impossible de mettre à jour la position',
          status: 'error',
          duration: 4000,
        })
      }
    }
  }


  if (localPics.length === 0) return null

  return (
    <>
      <SimpleGrid columns={[2, 3, 4, 5]} spacing={3}>
        {localPics
          .slice() // on copie pour ne pas muter le state
          .sort((a, b) => {
            const posA = a.position ?? Infinity // photos sans position passent à la fin
            const posB = b.position ?? Infinity
            return posA - posB
          })
          .map((p, i) => (
            <Box
              key={p.id ?? i}
              borderRadius="md"
              overflow="hidden"
              border="1px solid"
              borderColor="gray.200"
              bg="gray.50"
              cursor="pointer"
              onClick={() => {
                setIndex(i)
                onOpen()
              }}
            >
              <ChakraImage
                src={buildSrc(p)}
                alt={`photo-${i}`}
                objectFit="cover"
                width="100%"
                height="120px"
              />

              {/* 🧮 Zone d’édition position */}
              <Flex
                justify="space-between"
                align="center"
                px={2}
                py={1}
                bg="gray.100"
                borderTop="1px solid"
                borderColor="gray.200"
                gap={2}
              >
                <Text fontSize="xs" color="gray.600">
                  Pos :
                </Text>
                <Input
                  type="number"
                  size="xs"
                  width="55px"
                  value={
                    editedPositions[p.id!] !== undefined
                      ? editedPositions[p.id!] ?? ''
                      : p.position ?? ''
                  }
                  placeholder="—"
                  onChange={(e) => {
                    const value = e.target.value.trim()
                    const parsed = value === '' ? null : parseInt(value, 10)
                    setEditedPositions((prev) => ({ ...prev, [p.id!]: parsed }))
                  }}
                  onClick={(e) => e.stopPropagation()}
                />

                <IconButton
                  aria-label="sauver"
                  icon={<CheckIcon />}
                  size="xs"
                  colorScheme="green"
                  onClick={(e) => {
                    e.stopPropagation()
                    savePosition(p.id!)
                  }}
                  isDisabled={editedPositions[p.id!] === undefined}
                />
              </Flex>
            </Box>
          ))}
      </SimpleGrid>
      <HotelGalleryModal
        isOpen={isOpen}
        onClose={onClose}
        pictures={localPics}
        index={index}
        setIndex={setIndex}
      />
    </>
  )
}
