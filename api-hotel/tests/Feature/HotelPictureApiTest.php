<?php

namespace Tests\Feature;

use App\Models\Hotel;
use App\Models\HotelPicture;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class HotelPictureApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_upload_picture(): void
    {
        Storage::fake('public');
        $hotel = Hotel::factory()->create();

        // Avoid GD dependency: create a fake file with jpeg mime
        $file = UploadedFile::fake()->create('photo.jpg', 500, 'image/jpeg');

        $response = $this->postJson("/api/v1/hotels/{$hotel->id}/pictures", [
            'picture' => $file,
            'position' => 1,
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure(['data' => ['id', 'hotel_id', 'filepath', 'filesize', 'position']]);

        // Ensure DB record exists
        $this->assertDatabaseHas('hotel_pictures', [
            'hotel_id' => $hotel->id,
            'position' => 1,
        ]);

        // Ensure file stored
        $picture = HotelPicture::first();
        Storage::disk('public')->assertExists($picture->filepath);
    }

    public function test_delete_picture(): void
    {
        Storage::fake('public');
        $hotel = Hotel::factory()->create();

        // Seed one stored picture using the service flow via API
        // Avoid GD dependency: create a fake file with jpeg mime
        $file = UploadedFile::fake()->create('delete.jpg', 400, 'image/jpeg');
        $create = $this->postJson("/api/v1/hotels/{$hotel->id}/pictures", [
            'picture' => $file,
        ]);
        $create->assertStatus(201);
        $pictureId = $create->json('data.id');

        $response = $this->deleteJson("/api/v1/hotels/{$hotel->id}/pictures/{$pictureId}");

        $response->assertStatus(200)
            ->assertJson(['message' => 'Picture deleted successfully']);

        $this->assertDatabaseMissing('hotel_pictures', ['id' => $pictureId]);
    }
}


