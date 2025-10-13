'use client'

import { Box, SimpleGrid, Image, IconButton, Input, Text, Flex, VStack } from '@chakra-ui/react'
import { DeleteIcon } from '@chakra-ui/icons'
import type { ReturnTypeUseHotelPhotos } from '../../../hooks/useHotelPhotos'

interface Props {
  photos: ReturnTypeUseHotelPhotos
  existingPictures?: Array<{ position?: number }>
}

export default function HotelFormPhotos({ photos, existingPictures }: Props) {
  return (
    <VStack spacing={4} align="stretch">
      <Box>
        <Text mb={2} fontWeight="medium">Photos de l'hôtel</Text>
        <input 
          type="file" 
          multiple 
          accept="image/*" 
          onChange={photos.handleUpload}
          style={{ 
            padding: '8px',
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            width: '100%'
          }}
        />
      </Box>
      
      {photos.files.length > 0 && (
        <Box>
          <Text mb={3} fontWeight="medium" color="gray.600">
            Définir les positions des photos (1 = photo principale)
          </Text>
          <Text fontSize="sm" color="gray.500" mb={3}>
            💡 Conseil : Choisissez des positions différentes ou laissez vides pour attribution automatique. 
            Vous pourrez modifier les positions après l'enregistrement.
          </Text>
          {existingPictures && existingPictures.length > 0 && (
            <Text fontSize="xs" color="orange.600" mb={3} p={2} bg="orange.50" borderRadius="md">
              ⚠️ Positions déjà occupées : {existingPictures
                .filter(p => p.position)
                .map(p => p.position)
                .sort((a, b) => a! - b!)
                .join(', ')
              }
            </Text>
          )}
          <SimpleGrid columns={[1, 2, 3]} spacing={4}>
            {photos.files.map((file, i) => (
              <Box 
                key={file.id ?? i} 
                position="relative" 
                border="1px solid"
                borderColor="gray.200"
                borderRadius="md"
                overflow="hidden"
              >
                <Image 
                  src={file.preview || ''} 
                  alt={`photo-${i}`} 
                  objectFit="cover" 
                  width="100%"
                  height="120px"
                />
                
                <Box p={3} bg="gray.50">
                  <Flex justify="space-between" align="center" mb={2}>
                    <Text fontSize="sm" color="gray.600">
                      Position :
                    </Text>
                    <IconButton
                      aria-label="Supprimer"
                      icon={<DeleteIcon />}
                      size="sm"
                      colorScheme="red"
                      variant="ghost"
                      onClick={() => photos.removeFile(i)}
                    />
                  </Flex>
                  
                  <Input
                    type="number"
                    min="1"
                    placeholder="Position"
                    value={file.position || ''}
                    onChange={(e) => {
                      const value = e.target.value.trim()
                      photos.updatePosition(i, value ? parseInt(value, 10) : undefined)
                    }}
                    size="sm"
                    borderColor={(() => {
                      if (!file.position) return 'gray.200'
                      
                      // Vérifier les doublons dans les nouvelles photos
                      const duplicatesInNew = photos.files.filter(f => f.position === file.position).length > 1
                      if (duplicatesInNew) return 'red.300'
                      
                      // Vérifier les conflits avec les photos existantes
                      const conflictWithExisting = existingPictures?.some(p => p.position === file.position)
                      if (conflictWithExisting) return 'orange.300'
                      
                      return 'gray.200'
                    })()}
                    _focus={{
                      borderColor: (() => {
                        if (!file.position) return 'blue.400'
                        
                        const duplicatesInNew = photos.files.filter(f => f.position === file.position).length > 1
                        if (duplicatesInNew) return 'red.400'
                        
                        const conflictWithExisting = existingPictures?.some(p => p.position === file.position)
                        if (conflictWithExisting) return 'orange.400'
                        
                        return 'blue.400'
                      })()
                    }}
                  />
                </Box>
              </Box>
            ))}
          </SimpleGrid>
        </Box>
      )}
    </VStack>
  )
}
