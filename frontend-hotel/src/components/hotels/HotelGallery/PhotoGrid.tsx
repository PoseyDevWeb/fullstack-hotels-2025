import { SimpleGrid } from "@chakra-ui/react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable";
import SortablePhoto from "./SortablePhoto";
import type { HotelPicture } from "@/hooks/useHotels";

interface Props {
  pictures: HotelPicture[];
  editedPositions: Record<number, number | null>;
  setEditedPositions: React.Dispatch<
    React.SetStateAction<Record<number, number | null>>
  >;
  savePosition: (id: number) => void;
  confirmDelete: (p: HotelPicture) => void;
  setIndex: (i: number) => void;
  onOpen: () => void;
  onDragEnd: (event: DragEndEvent) => void;
  buildSrc: (p?: HotelPicture) => string;
}

export default function PhotoGrid(props: Props) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={props.onDragEnd}
    >
      <SortableContext
        items={props.pictures.map((p, i) => p.id ?? `photo-${i}`)}
        strategy={horizontalListSortingStrategy}
      >
        <SimpleGrid columns={[2, 3, 4, 5]} spacing={3}>
          {props.pictures
            .sort((a, b) => (a.position ?? Infinity) - (b.position ?? Infinity))
            .map((p, i) => (
              <SortablePhoto
                key={p.id}
                p={p}
                index={i}
                buildSrc={props.buildSrc}
                editedPositions={props.editedPositions}
                setEditedPositions={props.setEditedPositions}
                savePosition={props.savePosition}
                confirmDelete={props.confirmDelete}
                setIndex={props.setIndex}
                onOpen={props.onOpen}
              />
            ))}
        </SimpleGrid>
      </SortableContext>
    </DndContext>
  );
}
