import { Box, Text } from '@chakra-ui/react'

export const Footer = () => (
  <Box textAlign="center" py={3} bg="gray.100">
    <Text fontSize="sm" color="gray.600">
      © {new Date().getFullYear()} Hotels App — Test FullStack 2025
    </Text>
  </Box>
)
