"use client";
import { Box, Flex, Heading, Link } from "@chakra-ui/react";
import NextLink from "next/link";

export const Header = () => (
  <Box bg="blue.600" color="white" py={3}>
    <Flex maxW="1200px" mx="auto" px={4} align="center" justify="space-between">
      <Heading size="md">🏨 Hotels App</Heading>
      <Flex gap={4}>
        <Link as={NextLink} href="/hotels">
          Liste
        </Link>
        <Link as={NextLink} href="/hotels/new">
          Créer
        </Link>
      </Flex>
    </Flex>
  </Box>
);
