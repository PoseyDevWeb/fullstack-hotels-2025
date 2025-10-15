<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\UploadPictureRequest;
use App\Http\Requests\UpdateHotelPictureRequest;
use App\Models\Hotel;
use App\Models\HotelPicture;
use App\Services\PictureService;
use Illuminate\Http\JsonResponse;

class HotelPictureController extends Controller
{
    public function __construct(private PictureService $pictureService)
    {
    }

    /**
     * POST /api/hotels/{hotel}/pictures
     */
    public function store(UploadPictureRequest $request, Hotel $hotel): JsonResponse
    {
        $position = $request->input('position');
        $picture = $this->pictureService->storePicture($hotel, $request->file('picture'), $position);
        return response()->json(['data' => $picture], 201);
    }

    /**
     * PUT /api/hotels/{hotel}/pictures/{picture}
     */
    public function update(UpdateHotelPictureRequest $request, Hotel $hotel, HotelPicture $picture): JsonResponse
    {
        $this->pictureService->updatePicturePosition($picture, $request->validated());
        return response()->json(['data' => $picture]);
    }

    /**
     * DELETE /api/hotels/{hotel}/pictures/{picture}
     */
    public function destroy(Hotel $hotel, HotelPicture $picture): JsonResponse
    {
        $this->pictureService->deletePicture($picture);
        return response()->json(['message' => 'Picture deleted successfully']);
    }
}
