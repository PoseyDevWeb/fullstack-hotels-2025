import { useState } from "react";
import { useDisclosure, useToast } from "@chakra-ui/react";
import type { HotelPicture } from "@/hooks/useHotels";
import PhotoGrid from "./PhotoGrid";
import HotelGalleryModal from "./HotelGalerryModal";
import DeleteConfirmDialog from "./DeleteConfirmDialog";
import { getBackendOrigin, apiFetch } from "@/services/api";
import { DragEndEvent } from "@dnd-kit/core";

interface Props {
  pictures?: HotelPicture[];
  hotelId?: number;
  onUpdate?: (updated: HotelPicture[]) => void;
}

export default function HotelGallery({
  pictures = [],
  hotelId,
  onUpdate,
}: Props) {
  const [localPics, setLocalPics] = useState<HotelPicture[]>(pictures);
  const [editedPositions, setEditedPositions] = useState<
    Record<number, number | null>
  >({});
  const [index, setIndex] = useState(0);
  const [photoToDelete, setPhotoToDelete] = useState<HotelPicture | null>(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    isOpen: isConfirmOpen,
    onOpen: onConfirmOpen,
    onClose: onConfirmClose,
  } = useDisclosure();
  const toast = useToast();
  const origin = getBackendOrigin().replace(/\/$/, "");

  const buildSrc = (p?: HotelPicture) =>
    p?.filepath
      ? p.filepath.startsWith("http")
        ? p.filepath
        : `${origin}/storage/${p.filepath}`
      : "";

  const confirmDelete = (p: HotelPicture) => {
    setPhotoToDelete(p);
    onConfirmOpen();
  };

  const handleDeleteConfirmed = async () => {
    if (!photoToDelete) return;
    const id = photoToDelete.id;
    try {
      if (hotelId)
        await apiFetch(`/hotels/${hotelId}/pictures/${id}`, {
          method: "DELETE",
        });
      const updated = localPics
        .filter(p => p.id !== id)
        .sort((a, b) => (a.position ?? Infinity) - (b.position ?? Infinity))
        .map((p, i) => ({ ...p, position: i + 1 }));
      setLocalPics(updated);
      onUpdate?.(updated);
      if (hotelId) {
        await Promise.all(
          updated.map(p =>
            apiFetch(`/hotels/${hotelId}/pictures/${p.id}`, {
              method: "PUT",
              body: JSON.stringify({ position: p.position }),
            })
          )
        );
      }
      toast({
        title: "Photo supprimée et positions réorganisées",
        status: "success",
        duration: 2000,
      });
    } catch (err: unknown) {
      console.error(err);
      toast({
        title: "Erreur lors de la suppression",
        status: "error",
        duration: 4000,
      });
    } finally {
      setPhotoToDelete(null);
      onConfirmClose();
    }
  };

  const savePosition = (id: number) => {
    const newPos = editedPositions[id];
    if (newPos === undefined) return;

    const updated = [...localPics];
    const currentIndex = updated.findIndex(p => p.id === id);
    if (currentIndex === -1) return;

    // Échange si une autre photo a déjà cette position
    const otherIndex = updated.findIndex(
      p => p.position === newPos && p.id !== id
    );
    if (otherIndex !== -1) {
      updated[otherIndex].position = updated[currentIndex].position;
    }
    updated[currentIndex].position = newPos ?? undefined;

    // Réorganise toutes les positions
    updated.sort((a, b) => (a.position ?? Infinity) - (b.position ?? Infinity));
    updated.forEach((p, idx) => {
      p.position = idx + 1;
    });

    setLocalPics(updated);
    onUpdate?.(updated);

    // Supprime de editedPositions
    setEditedPositions(prev => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });

    if (hotelId) {
      Promise.all(
        updated.map(p =>
          apiFetch(`/hotels/${hotelId}/pictures/${p.id}`, {
            method: "PUT",
            body: JSON.stringify({ position: p.position }),
          })
        )
      ).catch(err => console.error(err));
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const resolveId = (pic: HotelPicture, idx: number) =>
      pic.id ?? `photo-${idx}`;
    const oldIndex = localPics.findIndex(
      (p, idx) => resolveId(p, idx) === active.id
    );
    const newIndex = localPics.findIndex(
      (p, idx) => resolveId(p, idx) === over.id
    );

    const newList = [...localPics];
    const [moved] = newList.splice(oldIndex, 1);
    newList.splice(newIndex, 0, moved);
    newList.forEach((p, idx) => (p.position = idx + 1));

    setLocalPics(newList);
    onUpdate?.(newList);

    if (hotelId) {
      Promise.all(
        newList.map(p =>
          apiFetch(`/hotels/${hotelId}/pictures/${p.id}`, {
            method: "PUT",
            body: JSON.stringify({ position: p.position }),
          })
        )
      ).catch(err => console.error(err));
    }
  };

  if (!localPics.length) return null;

  return (
    <>
      <PhotoGrid
        pictures={localPics}
        editedPositions={editedPositions}
        setEditedPositions={setEditedPositions}
        savePosition={savePosition}
        confirmDelete={confirmDelete}
        setIndex={setIndex}
        onOpen={onOpen}
        onDragEnd={handleDragEnd}
        buildSrc={buildSrc}
      />

      <HotelGalleryModal
        isOpen={isOpen}
        onClose={onClose}
        pictures={localPics}
        index={index}
        setIndex={setIndex}
      />

      <DeleteConfirmDialog
        isOpen={isConfirmOpen}
        onClose={onConfirmClose}
        onConfirm={handleDeleteConfirmed}
      />
    </>
  );
}
