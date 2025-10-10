import { Flex, Spinner, Text } from '@chakra-ui/react'

export const Loader = () => (
  <Flex direction="column" align="center" justify="center" py={20}>
    <Spinner size="xl" color="blue.500" mb={4} />
    <Text>Chargement en cours...</Text>
  </Flex>
)
