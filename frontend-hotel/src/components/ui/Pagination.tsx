'use client'
import { Button, Flex, Text } from '@chakra-ui/react'

interface Props {
  currentPage: number
  lastPage: number
  onPageChange: (page: number) => void
}

export const Pagination = ({ currentPage, lastPage, onPageChange }: Props) => {
  // Validation et normalisation des valeurs
  const numericCurrentPage = Number(currentPage) || 1
  const numericLastPage = Number(lastPage) || 1
  
  const safeCurrentPage = Math.max(1, Math.min(numericCurrentPage, numericLastPage))
  const safeLastPage = Math.max(1, numericLastPage)
  
  // Fonctions de navigation sécurisées
  const handlePrevious = () => {
    if (safeCurrentPage > 1) {
      onPageChange(safeCurrentPage - 1)
    }
  }
  
  const handleNext = () => {
    if (safeCurrentPage < safeLastPage) {
      onPageChange(safeCurrentPage + 1)
    }
  }

  return (
    <Flex justify="center" align="center" mt={6} gap={3}>
      <Button
        size="sm"
        onClick={handlePrevious}
        disabled={safeCurrentPage <= 1}
        colorScheme="blue"
        variant={safeCurrentPage <= 1 ? "outline" : "solid"}
        _disabled={{ 
          opacity: 0.5, 
          cursor: 'not-allowed',
          _hover: { bg: 'gray.100' }
        }}
      >
        ← Précédent
      </Button>
      
      <Flex align="center" gap={2} px={4} py={2} bg="gray.50" borderRadius="md">
        <Text fontSize="sm" fontWeight="medium" color="gray.700">
          Page {safeCurrentPage} sur {safeLastPage}
        </Text>
      </Flex>
      
      <Button
        size="sm"
        onClick={handleNext}
        disabled={safeCurrentPage >= safeLastPage}
        colorScheme="blue"
        variant={safeCurrentPage >= safeLastPage ? "outline" : "solid"}
        _disabled={{ 
          opacity: 0.5, 
          cursor: 'not-allowed',
          _hover: { bg: 'gray.100' }
        }}
      >
        Suivant →
      </Button>
    </Flex>
  )
}
