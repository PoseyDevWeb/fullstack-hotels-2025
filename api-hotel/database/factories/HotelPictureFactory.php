<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use App\Models\HotelPicture;

class HotelPictureFactory extends Factory
{
    protected $model = HotelPicture::class;

    public function definition(): array
    {
        return [
            'filepath' => 'hotels/' . $this->faker->unique()->image('storage/app/public/hotels', 640, 480, null, false),
            'filesize' => $this->faker->numberBetween(50000, 5000000), // 50KB à 5MB
            'position' => 1, // sera réajusté dans le seeder
        ];
    }
}
