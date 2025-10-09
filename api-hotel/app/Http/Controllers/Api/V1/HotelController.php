<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Hotel;
use App\Http\Resources\HotelResource;
use Illuminate\Http\Request;

class HotelController extends Controller
{
    public function index()
    {
        $perPage = request()->query('per_page', 10);

        $hotels = Hotel::query()
            ->when(request('q'), fn($q) => $q->where('name', 'like', '%' . request('q') . '%')
                                              ->orWhere('city', 'like', '%' . request('q') . '%'))
            ->orderBy(request('sort', 'name'), request('order', 'asc'))
            ->paginate($perPage);

        return HotelResource::collection($hotels)
            ->additional([
                'meta' => [
                    'current_page' => $hotels->currentPage(),
                    'per_page' => $hotels->perPage(),
                    'total' => $hotels->total(),
                    'last_page' => $hotels->lastPage(),
                ]
            ]);
    }

    // Ajoute ici create/store/update/delete...
}
