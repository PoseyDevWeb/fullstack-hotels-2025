import { Box, IconButton, Image as ChakraImage } from "@chakra-ui/react";
import { DeleteIcon } from "@chakra-ui/icons";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import PositionInput from "./PositionInput";
import type { HotelPicture } from "@/hooks/useHotels";

interface Props {
  p: HotelPicture;
  index: number;
  buildSrc: (p?: HotelPicture) => string;
  editedPositions: Record<number, number | null>;
  setEditedPositions: React.Dispatch<
    React.SetStateAction<Record<number, number | null>>
  >;
  savePosition: (id: number) => void;
  confirmDelete: (p: HotelPicture) => void;
  setIndex: (i: number) => void;
  onOpen: () => void;
}

export default function SortablePhoto({
  p,
  index,
  buildSrc,
  editedPositions,
  setEditedPositions,
  savePosition,
  confirmDelete,
  setIndex,
  onOpen,
}: Props) {
  const sortableId = (p.id ?? `photo-${index}`) as unknown as string;
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: sortableId });

  return (
    <Box
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        cursor: "grab",
      }}
      {...attributes}
      {...listeners}
      position="relative"
      borderRadius="md"
      overflow="hidden"
      border="1px solid"
      borderColor="gray.200"
      bg="gray.50"
      role="group"
      onClick={() => {
        setIndex(index);
        onOpen();
      }}
    >
      <ChakraImage
        src={buildSrc(p)}
        alt={`photo-${index}`}
        objectFit="cover"
        width="100%"
        height="120px"
      />

      {/* Input position */}
      <Box
        position="absolute"
        bottom="0"
        left="0"
        right="0"
        bg="gray.100"
        borderTop="1px solid"
        borderColor="gray.200"
        px={2}
        py={1}
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >
        <PositionInput
          value={
            editedPositions[p.id!] !== undefined
              ? editedPositions[p.id!]
              : (p.position ?? null)
          }
          onChange={val =>
            setEditedPositions(prev => ({ ...prev, [p.id!]: val }))
          }
          onSave={() => savePosition(p.id!)}
          disabled={editedPositions[p.id!] === undefined}
        />
      </Box>

      {/* Delete */}
      <IconButton
        aria-label="Supprimer"
        icon={<DeleteIcon />}
        size="sm"
        colorScheme="red"
        position="absolute"
        top="4px"
        right="4px"
        opacity={0}
        _groupHover={{ opacity: 1 }}
        transition="opacity 0.2s"
        onClick={e => {
          e.stopPropagation();
          confirmDelete(p);
        }}
      />
    </Box>
  );
}
