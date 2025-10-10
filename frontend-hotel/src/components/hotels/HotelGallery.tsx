// src/components/hotels/HotelGallery.tsx
'use client'

import {
  Box,
  SimpleGrid,
  Image as ChakraImage,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalBody,
  IconButton,
  Flex,
  useDisclosure,
} from '@chakra-ui/react'
import { useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '@chakra-ui/icons'
import { getBackendOrigin } from '@/services/api'
import type { HotelPicture } from '@/hooks/useHotels' // <-- note le 'useHotels'

interface Props {
  pictures?: HotelPicture[]
}

export default function HotelGallery({ pictures = [] }: Props) {
  const { isOpen, onOpen, onClose } = useDisclosure()
  const [index, setIndex] = useState(0)

  const thumbnails = pictures ?? []
  const origin = getBackendOrigin().replace(/\/$/, '')

  const buildSrc = (p?: HotelPicture) => {
    if (!p) return ''
    const src = p.filepath
    if (!src) return ''
    return src.startsWith('http') ? src : `${origin}/storage/${src}`
  }

  if (thumbnails.length === 0) {
    return null
  }

  return (
    <>
      <SimpleGrid columns={[2, 3, 4]} spacing={3}>
        {thumbnails.map((p, i) => (
          <Box
            key={p.id ?? i}
            borderRadius="md"
            overflow="hidden"
            cursor="pointer"
            onClick={() => {
              setIndex(i)
              onOpen()
            }}
            border="1px solid"
            borderColor="gray.100"
            bg="gray.50"
            height="120px"
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <ChakraImage
              src={buildSrc(p)}
              alt={`photo-${i}`}
              objectFit="cover"
              width="100%"
              height="100%"
            />
          </Box>
        ))}
      </SimpleGrid>

      <Modal isOpen={isOpen} onClose={onClose} size="xl" isCentered>
        <ModalOverlay />
        <ModalContent bg="transparent" boxShadow="none" maxW="90vw" maxH="90vh">
          <ModalBody p={0} display="flex" alignItems="center" justifyContent="center">
            <Flex position="relative" width="100%" align="center" justify="center">
              <IconButton
                aria-label="prev"
                icon={<ChevronLeftIcon />}
                position="absolute"
                left={2}
                top="50%"
                transform="translateY(-50%)"
                onClick={() => setIndex((i) => (i - 1 + thumbnails.length) % thumbnails.length)}
                bg="whiteAlpha.800"
              />
              <ChakraImage
                src={buildSrc(thumbnails[index])}
                maxH="80vh"
                maxW="100%"
                objectFit="contain"
                borderRadius="md"
              />
              <IconButton
                aria-label="next"
                icon={<ChevronRightIcon />}
                position="absolute"
                right={2}
                top="50%"
                transform="translateY(-50%)"
                onClick={() => setIndex((i) => (i + 1) % thumbnails.length)}
                bg="whiteAlpha.800"
              />
              <IconButton
                aria-label="close"
                icon={<CloseIcon />}
                position="absolute"
                top={2}
                right={2}
                onClick={onClose}
                bg="whiteAlpha.800"
              />
            </Flex>
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  )
}
