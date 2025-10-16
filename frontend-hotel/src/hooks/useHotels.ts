import { apiFetch } from "@/services/api";
import { useQuery, keepPreviousData } from "@tanstack/react-query";

// export interface Hotel {
//   id: number
//   name: string
//   city: string
//   price_per_night: number
//   max_capacity: number
//   description: string
//   pictures?: Array<{
//     id?: number
//     filepath?: string
//     url?: string
//     path?: string
//     src?: string
//     filename?: string
//   }>
// }

export type HotelPicture = {
  id?: number;
  filepath?: string;
  url?: string;
  position?: number;
};

export type Hotel = {
  id: number;
  name: string;
  address1?: string;
  address2?: string | null;
  zipcode?: string;
  city?: string;
  country?: string;
  lat?: number;
  lng?: number;
  description?: string;
  max_capacity?: number;
  price_per_night?: number;
  pictures?: HotelPicture[];
};

interface ApiResponse {
  data: Hotel[];
  meta: { current_page: number; last_page: number; total: number };
}

export function useHotels(
  query: string,
  sort: string,
  order: string,
  page: number
) {
  const params = new URLSearchParams({
    q: query,
    sort,
    order,
    page: page.toString(),
  });
  const queryKey = ["hotels", { q: query, sort, order, page }];

  const { data, isLoading, isError, error } = useQuery<ApiResponse>({
    queryKey,
    queryFn: async () => apiFetch<ApiResponse>(`/hotels?${params}`),
    placeholderData: keepPreviousData,
  });

  const hotels = data?.data || [];
  const meta = data
    ? {
        current_page: Number(data.meta?.current_page) || 1,
        last_page: Number(data.meta?.last_page) || 1,
        total: Number(data.meta?.total) || 0,
      }
    : undefined;

  return {
    hotels,
    meta,
    loading: isLoading,
    error: isError
      ? error instanceof Error
        ? error.message
        : "Une erreur est survenue"
      : null,
  };
}
