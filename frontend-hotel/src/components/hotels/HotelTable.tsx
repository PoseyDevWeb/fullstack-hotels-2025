"use client";
import { Box, Text } from "@chakra-ui/react";
import NextLink from "next/link";
import Image from "next/image";
import { Hotel } from "@/hooks/useHotels";
import { getBackendOrigin } from "@/services/api";

export const HotelTable = ({ hotels }: { hotels: Hotel[] }) => {
  const origin = getBackendOrigin().replace(/\/$/, "");

  const buildImageSrc = (filepath?: string) => {
    if (!filepath) return "";
    return filepath.startsWith("http")
      ? filepath
      : `${origin}/storage/${filepath}`;
  };

  return (
    <Box
      overflowX="auto"
      borderRadius="lg"
      border="1px solid"
      borderColor="gray.200"
    >
      <Box as="table" width="100%" style={{ borderCollapse: "collapse" }}>
        <Box as="thead" bg="gray.50">
          <Box as="tr">
            <Box
              as="th"
              px={4}
              py={3}
              textAlign="left"
              fontWeight="semibold"
              color="gray.700"
              borderBottom="1px solid"
              borderColor="gray.200"
            >
              Photo
            </Box>
            <Box
              as="th"
              px={4}
              py={3}
              textAlign="left"
              fontWeight="semibold"
              color="gray.700"
              borderBottom="1px solid"
              borderColor="gray.200"
            >
              Nom
            </Box>
            <Box
              as="th"
              px={4}
              py={3}
              textAlign="left"
              fontWeight="semibold"
              color="gray.700"
              borderBottom="1px solid"
              borderColor="gray.200"
            >
              Ville
            </Box>
            <Box
              as="th"
              px={4}
              py={3}
              textAlign="left"
              fontWeight="semibold"
              color="gray.700"
              borderBottom="1px solid"
              borderColor="gray.200"
            >
              Prix/nuit
            </Box>
            <Box
              as="th"
              px={4}
              py={3}
              textAlign="left"
              fontWeight="semibold"
              color="gray.700"
              borderBottom="1px solid"
              borderColor="gray.200"
            >
              Capacité
            </Box>
            <Box
              as="th"
              px={4}
              py={3}
              textAlign="left"
              fontWeight="semibold"
              color="gray.700"
              borderBottom="1px solid"
              borderColor="gray.200"
            >
              Description
            </Box>
          </Box>
        </Box>
        <Box as="tbody">
          {hotels.map((hotel, index) => (
            <Box
              as="tr"
              key={hotel.id}
              bg={index % 2 === 0 ? "white" : "gray.50"}
              _hover={{ bg: "blue.50", cursor: "pointer" }}
              transition="background-color 0.2s"
            >
              <Box
                as="td"
                px={4}
                py={3}
                borderBottom="1px solid"
                borderColor="gray.100"
              >
                <Box
                  width="60px"
                  height="60px"
                  borderRadius="md"
                  overflow="hidden"
                  bg="gray.100"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  border="1px solid"
                  borderColor="gray.200"
                >
                  {(() => {
                    // Chercher la photo avec position = 1, sinon prendre la première
                    const primaryPicture =
                      hotel.pictures?.find(p => p.position === 1) ||
                      hotel.pictures?.[0];
                    const imageSrc = buildImageSrc(primaryPicture?.filepath);

                    if (imageSrc) {
                      return (
                        <Image
                          src={imageSrc}
                          alt={hotel.name}
                          width={80}
                          height={80}
                          style={{
                            objectFit: "cover",
                            borderRadius: "6px",
                          }}
                          unoptimized
                        />
                      );
                    } else {
                      return (
                        <Text fontSize="24px" color="gray.400">
                          🏨
                        </Text>
                      );
                    }
                  })()}
                </Box>
              </Box>
              <Box
                as="td"
                px={4}
                py={3}
                borderBottom="1px solid"
                borderColor="gray.100"
              >
                <NextLink href={`/hotels/${hotel.id}`}>
                  <Text
                    fontWeight="bold"
                    color="blue.600"
                    _hover={{ textDecoration: "underline" }}
                  >
                    {hotel.name}
                  </Text>
                </NextLink>
              </Box>
              <Box
                as="td"
                px={4}
                py={3}
                borderBottom="1px solid"
                borderColor="gray.100"
              >
                <Text>{hotel.city}</Text>
              </Box>
              <Box
                as="td"
                px={4}
                py={3}
                borderBottom="1px solid"
                borderColor="gray.100"
              >
                <Text fontWeight="medium">{hotel.price_per_night} €</Text>
              </Box>
              <Box
                as="td"
                px={4}
                py={3}
                borderBottom="1px solid"
                borderColor="gray.100"
              >
                <Text>{hotel.max_capacity}</Text>
              </Box>
              <Box
                as="td"
                px={4}
                py={3}
                borderBottom="1px solid"
                borderColor="gray.100"
                maxW="250px"
              >
                <Text
                  title={hotel.description}
                  _hover={{ cursor: "help" }}
                  style={{
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {hotel.description}
                </Text>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};
