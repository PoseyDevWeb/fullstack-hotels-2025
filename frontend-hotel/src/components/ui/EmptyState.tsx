import { Box, Text } from '@chakra-ui/react'

export const EmptyState = ({ message }: { message: string }) => (
  <Box textAlign="center" py={10}>
    <Text color="gray.500">{message}</Text>
  </Box>
)
