<?php

namespace App\Services;

use App\Helpers\ImageHelper;
use App\Models\Hotel;
use App\Models\HotelPicture;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class PictureService
{
    public function storePicture(Hotel $hotel, UploadedFile $file, ?int $position = null): HotelPicture
    {
        // Utiliser ImageHelper pour générer le nom selon le format: hotel_idhotel_nom.ext
        $filename = ImageHelper::generateHotelFileName($hotel->id, $hotel->name, $file);

        // Stocker dans app/public/hotels/ directement (pas de sous-dossier par ID)
        $path = $file->storeAs('hotels', $filename, 'public');

        // Récupérer la taille du fichier
        $filesize = $file->getSize();

        // Utiliser la position fournie ou calculer automatiquement
        $finalPosition = $position ?? ($hotel->pictures()->count() + 1);

        return $hotel->pictures()->create([
            'filepath' => "hotels/{$filename}",
            'filesize' => $filesize,
            'position' => $finalPosition,
        ]);
    }

    public function updatePicturePosition(HotelPicture $picture, array $data): void
    {
        $picture->update(['position' => $data['position']]);
    }

    public function deletePicture(HotelPicture $picture): void
    {
        // Supprimer le fichier physique sur le disque "public"
        if ($picture->filepath && Storage::disk('public')->exists($picture->filepath)) {
            Storage::disk('public')->delete($picture->filepath);
        }

        // Supprimer l'enregistrement en base
        $picture->delete();
    }
}
