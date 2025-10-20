"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch, deleteHotel } from "@/services/api";
import type { Hotel } from "@/hooks/useHotels";
import type { PhotoFile } from "@/hooks/useHotelPhotos";

export function useCreateHotel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (values: Partial<Hotel>) => {
      type ApiResponse<T> = { data: T };
      return (await apiFetch("/hotels", {
        method: "POST",
        body: JSON.stringify(values),
      })) as ApiResponse<Hotel>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hotels"] });
    },
  });
}

export function useUpdateHotel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      values,
    }: {
      id: string;
      values: Partial<Hotel>;
    }) => {
      return await apiFetch(`/hotels/${id}`, {
        method: "PUT",
        body: JSON.stringify(values),
      });
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["hotels"] });
      if (variables?.id) {
        queryClient.invalidateQueries({ queryKey: ["hotel", variables.id] });
      }
    },
  });
}

export function useDeleteHotel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await deleteHotel(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hotels"] });
    },
  });
}

export function useUploadHotelPictures() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      hotelId,
      files,
    }: {
      hotelId: string;
      files: PhotoFile[];
    }) => {
      if (!files?.length || !hotelId) return;
      await Promise.all(
        files.map(async fileWithPosition => {
          const formData = new FormData();
          formData.append("picture", fileWithPosition.file);
          if (fileWithPosition.position) {
            formData.append("position", fileWithPosition.position.toString());
          }
          await apiFetch(`/hotels/${hotelId}/pictures`, {
            method: "POST",
            body: formData,
          });
        })
      );
    },
    onSuccess: (_data, variables) => {
      if (variables?.hotelId) {
        queryClient.invalidateQueries({
          queryKey: ["hotel", variables.hotelId],
        });
      }
    },
  });
}
