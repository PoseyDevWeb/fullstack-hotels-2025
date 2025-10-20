<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreHotelRequest;
use App\Http\Requests\UpdateHotelRequest;
use App\Http\Resources\HotelCollection;
use App\Http\Resources\HotelResource;
use App\Http\Resources\HotelPictureResource;
use App\Models\Hotel;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class HotelController extends Controller
{
    /**
     * GET /api/hotels
     * Liste paginée avec filtres et tri
     */
    public function index(Request $request): JsonResponse
    {
        $query = Hotel::with('pictures');

        // 🔍 Filtre simple (nom, ville, pays)
        if ($request->has('q')) {
            $search = $request->get('q');
            $query->where(function ($query) use ($search) {
                $query->where('name', 'like', "%$search%")
                      ->orWhere('city', 'like', "%$search%")
                      ->orWhere('country', 'like', "%$search%");
            });

        }

        // 🔀 Tri
        $sort = $request->get('sort', 'id');
        $order = $request->get('order', 'asc');
        $allowedSorts = ['name', 'city', 'price_per_night'];
        if (in_array($sort, $allowedSorts) && in_array($order, ['asc', 'desc'])) {
            $query->orderBy($sort, $order);
        }

        // 📄 Pagination
        $perPage = (int) $request->get('per_page', 10);
        $hotels = $query->paginate($perPage)->appends($request->query());

        // 💎 Utilisation de la Resource Collection
        return (new HotelCollection($hotels))->response();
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

        return (new HotelResource($hotel))->response();
    }

    /**
     * POST /api/hotels
     */
    public function store(StoreHotelRequest $request): JsonResponse
    {
        $hotel = Hotel::create($request->validated());
        return (new HotelResource($hotel))->response()->setStatusCode(201);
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
        return (new HotelResource($hotel))->response();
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
     * Retourne la liste des images avec position
     */
    public function pictures($hotel): JsonResponse
    {
        $hotel = Hotel::with('pictures')->find($hotel);

        if (!$hotel) {
            return response()->json(['error' => 'Hotel not found'], 404);
        }

        return response()->json([
            'data' => HotelPictureResource::collection(
                $hotel->pictures->sortBy('position')->values()
            )
        ]);
    }
}
