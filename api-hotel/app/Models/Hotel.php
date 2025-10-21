<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

/**
 * Class Hotel
 *
 * @property int $id
 * @property string $name
 * @property string|null $address1
 * @property string|null $address2
 * @property string $zipcode
 * @property string $city
 * @property string $country
 * @property float|null $lat
 * @property float|null $lng
 * @property string|null $description
 * @property int $max_capacity
 * @property float $price_per_night
 */
class Hotel extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'address1',
        'address2',
        'zipcode',
        'city',
        'country',
        'lat',
        'lng',
        'description',
        'max_capacity',
        'price_per_night',
    ];

    protected $casts = [
        'lat' => 'float',
        'lng' => 'float',
        'max_capacity' => 'integer',
        'price_per_night' => 'decimal:2',
    ];

    /**
     * Relations
     */
    public function pictures()
    {
        return $this->hasMany(HotelPicture::class, 'hotel_id');
    }

    /**
     * Boot method to handle file deletion when hotel is deleted
     */
    protected static function boot()
    {
        parent::boot();

        // Supprimer les fichiers physiques des photos quand l'hôtel est supprimé
        static::deleting(function ($hotel) {
            foreach ($hotel->pictures as $picture) {
                if ($picture->filepath && Storage::disk('public')->exists($picture->filepath)) {
                    Storage::disk('public')->delete($picture->filepath);
                }
            }
        });
    }
}
