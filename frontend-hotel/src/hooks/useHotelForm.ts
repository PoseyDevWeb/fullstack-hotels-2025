"use client";

import { useState, useEffect, ChangeEvent } from "react";
import { getHotel } from "@/services/api";
import { useQuery } from "@tanstack/react-query";
import type { Hotel } from "@/hooks/useHotels";
import type { PhotoFile } from "./useHotelPhotos";
import {
  useCreateHotel,
  useUpdateHotel,
  useUploadHotelPictures,
} from "@/hooks/useHotelMutations";

type InputChange =
  | ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  | { target: { name: string; value: unknown } };

export type ReturnTypeUseHotelForm = {
  values: Partial<Hotel>;
  errors: Record<string, string>;
  handleChange: (e: InputChange) => void;
  validate: () => boolean;
  submit: (files: PhotoFile[]) => Promise<void>;
  reset: () => void;
  loading: boolean;
};

export function useHotelForm(hotelId?: string): ReturnTypeUseHotelForm {
  const [values, setValues] = useState<Partial<Hotel>>({});
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const createHotel = useCreateHotel();
  const updateHotel = useUpdateHotel();
  const uploadPictures = useUploadHotelPictures();

  const { data: hotelData, isError: hotelError } = useQuery<Hotel>({
    queryKey: ["hotel", hotelId as string],
    queryFn: async () => (await getHotel(hotelId as string)) as Hotel,
    enabled: !!hotelId,
  });

  useEffect(() => {
    if (hotelData) {
      setValues({ ...hotelData });
    }
  }, [hotelData]);

  useEffect(() => {
    if (hotelError) {
      console.error("Erreur lors du chargement de l’hôtel");
    }
  }, [hotelError]);

  const handleChange = (e: InputChange) => {
    const { name, value } = e.target;
    setValues(prev => ({ ...prev, [name]: value }));
    setErrors(prev => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};

    const required = [
      ["name", "Nom obligatoire"],
      ["address1", "Adresse obligatoire"],
      ["zipcode", "Code postal obligatoire"],
      ["city", "Ville obligatoire"],
      ["country", "Pays obligatoire"],
    ] as const;

    required.forEach(([key, message]) => {
      const val = (values as Record<string, unknown>)[key];
      if (val === undefined || val === null || String(val).trim() === "") {
        nextErrors[key] = message;
      }
    });

    const toNumber = (v: unknown): number | undefined =>
      typeof v === "number"
        ? v
        : v === undefined || v === null || v === ""
          ? undefined
          : Number(v);

    const maxCapacity = toNumber(values.max_capacity);
    if (
      maxCapacity === undefined ||
      Number.isNaN(maxCapacity) ||
      maxCapacity < 1
    ) {
      nextErrors.max_capacity = "Capacité minimale: 2";
    }

    const price = toNumber(values.price_per_night);
    if (price === undefined || Number.isNaN(price) || price < 0) {
      nextErrors.price_per_night = "Le prix doit être supérieur ou égal à 0";
    }

    const lat = toNumber(values.lat);
    if (lat === undefined || Number.isNaN(lat) || lat < -90 || lat > 90) {
      nextErrors.lat = "Latitude invalide (entre -90 et 90)";
    }

    const lng = toNumber(values.lng);
    if (lng === undefined || Number.isNaN(lng) || lng < -180 || lng > 180) {
      nextErrors.lng = "Longitude invalide (entre -180 et 180)";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submit = async (files: PhotoFile[]) => {
    setLoading(true);
    try {
      if (!validate()) {
        const error = new Error(
          "Veuillez corriger les champs en erreur avant de continuer"
        ) as Error & { code?: string };
        error.code = "VALIDATION_ERROR";
        throw error;
      }
      let currentHotelId = hotelId;

      if (hotelId) {
        await updateHotel.mutateAsync({ id: hotelId, values });
      } else {
        const created = (await createHotel.mutateAsync(values)) as {
          data?: Hotel;
        };
        currentHotelId = created?.data?.id?.toString();
      }
      // ✅ Upload photos via mutation dédiée (hook top-level + variables)
      if (files.length && currentHotelId) {
        await uploadPictures.mutateAsync({ hotelId: currentHotelId, files });
      }
    } catch (err) {
      console.error("Erreur lors de la sauvegarde :", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const reset = () => setValues({});

  return { values, errors, handleChange, validate, submit, reset, loading };
}
