<?php

namespace App\Http\Controllers\Api\V1;


use App\Http\Controllers\Controller;
use App\Models\Hotel;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class HotelController extends Controller
{
    /**
     * GET /api/hotels
     * Liste paginée, filtres, tri
     */
    public function index(Request $request): JsonResponse
    {
        $query = Hotel::query();

        // 🔍 Filtre simple (nom ou ville) - index utilisés
        if ($request->has('q')) {
            $search = $request->get('q');
            $query->where(function($q) use ($search) {
                // Recherche dans nom, ville et description
                $q->where('name', 'ILIKE', "%{$search}%")
                  ->orWhere('city', 'ILIKE', "%{$search}%")
                  ->orWhere('country', 'ILIKE', "%{$search}%");
            });
            
        }

        // 🔀 Tri (vérifie index utiles)
        $sort = $request->get('sort', 'id');
        $order = $request->get('order', 'asc');

        // Limite tri aux colonnes indexées pour performance
        $allowedSorts = ['name','city','price_per_night'];
        if (in_array($sort, $allowedSorts) && in_array($order, ['asc','desc'])) {
            $query->orderBy($sort, $order);
        }

        // 📄 Pagination
        $perPage = (int) $request->get('per_page', 10);
        $hotels = $query->paginate($perPage)->appends($request->query());

        // Debug: afficher le nombre total d'hôtels en base
        $totalHotels = Hotel::count();

        // Retour JSON cohérent
        return response()->json([
            'data' => $hotels->items(),
            'meta' => [
                'page' => $hotels->currentPage(),
                'per_page' => $hotels->perPage(),
                'total' => $hotels->total(),
                'debug' => [
                    'total_hotels_in_db' => $totalHotels,
                    'search_term' => $request->get('q'),
                ]
            ]
        ]);
    }

    /**
     * GET /api/hotels/{id}
     */
    public function show($id): JsonResponse
    {
        $hotel = Hotel::with('pictures')->find($id);

        if (!$hotel) {
            return response()->json(['error' => 'Hotel not found'], 404);
        }

        return response()->json(['data' => $hotel]);
    }

    /**
     * POST /api/hotels
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $hotel = Hotel::create($request->all());

            return response()->json(['data' => $hotel]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Unable to create hotel'], 500);
        }
    }

    /**
     * PUT /api/hotels/{id}
     */
    public function update(Request $request, $id): JsonResponse
    {
        $hotel = Hotel::find($id);

        if (!$hotel) {
            return response()->json(['error' => 'Hotel not found'], 404);
        }

        try {
            $hotel->update($request->all());
            return response()->json(['data' => $hotel]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Unable to update hotel'], 500);
        }
    }

    /**
     * DELETE /api/hotels/{id}
     */
    public function destroy($id): JsonResponse
    {
        $hotel = Hotel::find($id);

        if (!$hotel) {
            return response()->json(['error' => 'Hotel not found'], 404);
        }

        try {
            $hotel->delete();
            return response()->json(['message' => 'Hotel deleted']);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Unable to delete hotel'], 500);
        }
    }

    /**
     * GET /api/v1/hotels/{hotel}/pictures
     * Liste les images d'un hôtel
     */
    public function pictures($hotel): JsonResponse
    {
        $hotel = Hotel::with('pictures')->find($hotel);

        if (!$hotel) {
            return response()->json(['error' => 'Hotel not found'], 404);
        }

        return response()->json([
            'data' => $hotel->pictures->sortBy('position')->values()
        ]);
    }
}
