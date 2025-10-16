"use client";

import { Box, Heading, VStack } from "@chakra-ui/react";
import { useHotelForm } from "@/hooks/useHotelForm";
import { useHotelPhotos } from "@/hooks/useHotelPhotos";
import HotelFormFields from "./HotelFormFields";
import HotelFormPhotos from "./HotelFormPhotos";
import HotelFormActions from "./HotelFormAction";

interface Props {
  hotelId?: string;
}

export default function HotelForm({ hotelId }: Props) {
  const form = useHotelForm(hotelId);
  const photos = useHotelPhotos(form, form.values.pictures);

  return (
    <Box maxW="900px" mx="auto" py={8} px={4}>
      <Heading mb={6}>{hotelId ? "Modifier l’hôtel" : "Nouvel hôtel"}</Heading>
      <VStack spacing={6} align="stretch">
        <HotelFormFields form={form} />
        <HotelFormPhotos
          photos={photos}
          existingPictures={form.values.pictures}
        />
        <HotelFormActions form={form} photos={photos} isEdit={!!hotelId} />
      </VStack>
    </Box>
  );
}
