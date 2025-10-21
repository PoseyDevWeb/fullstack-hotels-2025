// src/components/hotels/HotelGalleryModal.tsx
"use client";

import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalBody,
  IconButton,
  Flex,
} from "@chakra-ui/react";
import NextImage from "next/image";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "@chakra-ui/icons";
import { HotelPicture } from "@/hooks/useHotels";
import { getBackendOrigin } from "@/services/api";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  pictures: HotelPicture[];
  index: number;
  setIndex: React.Dispatch<React.SetStateAction<number>>;
}

export default function HotelGalleryModal({
  isOpen,
  onClose,
  pictures,
  index,
  setIndex,
}: Props) {
  const origin = getBackendOrigin().replace(/\/$/, "");

  const buildSrc = (p?: HotelPicture) => {
    if (!p) return "";
    const src = p.filepath;
    if (!src) return "";
    return src.startsWith("http") ? src : `${origin}/storage/${src}`;
  };

  if (pictures.length === 0) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl" isCentered>
      <ModalOverlay />
      <ModalContent bg="transparent" boxShadow="none" maxW="90vw" maxH="90vh">
        <ModalBody
          p={0}
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          <Flex
            position="relative"
            width="100%"
            align="center"
            justifyContent="center"
          >
            <IconButton
              aria-label="prev"
              icon={<ChevronLeftIcon />}
              position="absolute"
              left={2}
              top="50%"
              transform="translateY(-50%)"
              onClick={() =>
                setIndex(
                  (prev: number) =>
                    (prev - 1 + pictures.length) % pictures.length
                )
              }
              bg="whiteAlpha.800"
            />
            <NextImage
              src={buildSrc(pictures[index])}
              alt={`photo-${index}`}
              width={1200}
              height={900}
              style={{
                height: "auto",
                width: "100%",
                objectFit: "contain",
                borderRadius: 6,
                maxHeight: "80vh",
              }}
            />
            <IconButton
              aria-label="next"
              icon={<ChevronRightIcon />}
              position="absolute"
              right={2}
              top="50%"
              transform="translateY(-50%)"
              onClick={() => setIndex(i => (i + 1) % pictures.length)}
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
  );
}
