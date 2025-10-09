<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use App\Models\Hotel;

class HotelFactory extends Factory
{
    protected $model = Hotel::class;

    public function definition(): array
    {
        return [
            'name' => $this->faker->company . ' Hotel',
            'address1' => $this->faker->streetAddress,
            'address2' => $this->faker->optional()->secondaryAddress,
            'zipcode' => $this->faker->postcode,
            'city' => $this->faker->city,
            'country' => $this->faker->country,
            'lat' => $this->faker->latitude(-90, 90),
            'lng' => $this->faker->longitude(-180, 180),
            'description' => $this->faker->optional()->text(200),
            'max_capacity' => $this->faker->numberBetween(2, 200),
            'price_per_night' => $this->faker->randomFloat(2, 50, 500), // min 50€, max 500€
        ];
    }
}
