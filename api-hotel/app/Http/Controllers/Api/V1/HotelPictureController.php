<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreHotelPictureRequest;
use App\Http\Requests\UpdateHotelPictureRequest;
use App\Models\Hotel;
use App\Models\HotelPicture;
use App\Services\PictureService;
use Illuminate\Http\JsonResponse;

class HotelPictureController extends Controller
{
    public function __construct(private PictureService $pictureService) {}

    public function store(StoreHotelPictureRequest $request, Hotel $hotel): JsonResponse
    {
        $picture = $this->pictureService->storePicture($hotel, $request->file('picture'));
        return response()->json(['data' => $picture], 201);
    }

    public function update(UpdateHotelPictureRequest $request, Hotel $hotel, HotelPicture $picture): JsonResponse
    {
        $this->pictureService->updatePicturePosition($picture, $request->validated());
        return response()->json(['data' => $picture]);
    }

    public function destroy(Hotel $hotel, HotelPicture $picture): JsonResponse
    {
        $this->pictureService->deletePicture($picture);
        return response()->json(['message' => 'Picture deleted successfully']);
    }
}
