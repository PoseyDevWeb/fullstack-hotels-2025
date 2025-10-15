<?php

namespace Tests\Feature;

use App\Models\Hotel;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HotelApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_list_hotels(): void
    {
        Hotel::factory()->count(3)->create();

        $response = $this->getJson('/api/v1/hotels?per_page=10');

        $response
            ->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => [
                        'id', 'name', 'address1', 'address2', 'zipcode', 'city', 'country',
                        'lat', 'lng', 'description', 'max_capacity', 'price_per_night',
                        'pictures', 'created_at', 'updated_at'
                    ]
                ],
                'meta' => ['total', 'per_page', 'current_page']
            ]);
    }

    public function test_create_hotel_validation_error(): void
    {
        // Missing required fields
        $payload = [
            'name' => '',
            'address1' => '',
        ];

        $response = $this->postJson('/api/v1/hotels', $payload);

        $response
            ->assertStatus(422)
            ->assertJsonStructure(['errors' => [
                'name', 'address1', 'zipcode', 'city', 'country', 'lat', 'lng', 'max_capacity', 'price_per_night'
            ]]);
    }

    public function test_delete_hotel(): void
    {
        $hotel = Hotel::factory()->create();

        $response = $this->deleteJson('/api/v1/hotels/' . $hotel->id);

        $response->assertStatus(200)
            ->assertJson(['message' => 'Hotel deleted']);

        $this->assertDatabaseMissing('hotels', ['id' => $hotel->id]);
    }
}


