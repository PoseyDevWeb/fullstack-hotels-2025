<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Hotel;
use App\Models\HotelPicture;
use Faker\Factory as Faker;

class HotelSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create();

        // Crée 20 hôtels
        Hotel::factory(20)->create()->each(function ($hotel) {
            // Nom du fichier basé sur l'ID de l'hôtel
            $filename = "hotel_{$hotel->id}.jpg";
            $filepath = storage_path("app/public/hotels/{$filename}");

            // Crée un fichier vide si il n'existe pas (placeholder simple)
            if (!file_exists($filepath)) {
                file_put_contents($filepath, ''); // fichier vide juste pour test
            }

            // Enregistre la photo dans la table
            HotelPicture::create([
                'hotel_id' => $hotel->id,
                'filepath' => "hotels/{$filename}",
                'filesize' => filesize($filepath),
                'position' => 1,
            ]);
        });

        $this->command->info('✅ 20 hôtels avec 1 photo chacun ont été créés.');
    }
}
