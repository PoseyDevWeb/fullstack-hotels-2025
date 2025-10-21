<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

/**
 * Class HotelPicture
 *
 * @property int $id
 * @property int $hotel_id
 * @property string $filepath
 * @property int $filesize
 * @property int $position
 */
class HotelPicture extends Model
{
    use HasFactory;

    protected $fillable = [
        'hotel_id',
        'filepath',
        'filesize',
        'position',
    ];

    protected $casts = [
        'filesize' => 'integer',
        'position' => 'integer',
    ];

    /**
     * Relations
     */
    public function hotel()
    {
        return $this->belongsTo(Hotel::class, 'hotel_id');
    }

    /**
     * Boot method to handle file deletion
     */
    protected static function boot()
    {
        parent::boot();

        // Supprimer le fichier physique quand le modèle est supprimé
        static::deleting(function ($picture) {
            if ($picture->filepath && Storage::disk('public')->exists($picture->filepath)) {
                Storage::disk('public')->delete($picture->filepath);
            }
        });
    }
}
