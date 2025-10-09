<?php

namespace App\Helpers;

use Illuminate\Http\UploadedFile;

class ImageHelper
{
    
    public static function generateHotelFileName(int $hotelId, string $hotelName, UploadedFile $file): string
    {
        $extension = $file->getClientOriginalExtension();
        $uniqueId = uniqid('', true); // Génère un ID unique
        $filename = "hotel_{$hotelId}_{$uniqueId}.{$extension}";
        
        // Nettoyer le nom du fichier (enlever caractères spéciaux)
        return preg_replace('/[^a-zA-Z0-9._-]/', '_', $filename);
    }
}
