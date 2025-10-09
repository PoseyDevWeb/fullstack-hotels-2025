<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreHotelRequest;
use App\Http\Requests\UpdateHotelRequest;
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

        // 🔍 Filtre simple (nom, ville, pays)
        if ($request->has('q')) {
            $search = $request->get('q');
            $query->where(function($q) use ($search) {
                $q->where('name', 'ILIKE', "%{$search}%")
                  ->orWhere('city', 'ILIKE', "%{$search}%")
                  ->orWhere('country', 'ILIKE', "%{$search}%");
            });
        }

        // 🔀 Tri
        $sort = $request->get('sort', 'id');
        $order = $request->get('order', 'asc');
        $allowedSorts = ['name','city','price_per_night'];
        if (in_array($sort, $allowedSorts) && in_array($order, ['asc','desc'])) {
            $query->orderBy($sort, $order);
        }

        // 📄 Pagination
        $perPage = (int) $request->get('per_page', 10);
        $hotels = $query->paginate($perPage)->appends($request->query());

        return response()->json([
            'data' => $hotels->items(),
            'meta' => [
                'page' => $hotels->currentPage(),
                'per_page' => $hotels->perPage(),
                'total' => $hotels->total(),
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
    public function store(StoreHotelRequest $request): JsonResponse
    {
        $hotel = Hotel::create($request->validated());
        return response()->json(['data' => $hotel], 201);
    }

    /**
     * PUT /api/hotels/{id}
     */
    public function update(UpdateHotelRequest $request, $id): JsonResponse
    {
        $hotel = Hotel::find($id);

        if (!$hotel) {
            return response()->json(['error' => 'Hotel not found'], 404);
        }

        $hotel->update($request->validated());
        return response()->json(['data' => $hotel]);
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

        $hotel->delete();
        return response()->json(['message' => 'Hotel deleted']);
    }

    /**
     * GET /api/v1/hotels/{hotel}/pictures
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
