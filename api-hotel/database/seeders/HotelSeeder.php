<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Hotel;
use Faker\Factory as Faker;
use Illuminate\Support\Facades\Storage;

class HotelSeeder extends Seeder
{
    public function run(): void
{
    $faker = Faker::create();

    // Déterminer le chemin selon l'environnement
    $storagePath = app()->environment('testing') ? 'test' : 'hotels';

    // Nettoyer complètement avant de commencer
    $this->command->info('🧹 Nettoyage des données existantes...');
    
    // Supprimer tous les fichiers photos du storage
    $files = Storage::disk('public')->files($storagePath);
    foreach ($files as $file) {
        Storage::disk('public')->delete($file);
    }
    
    // Supprimer tous les hôtels et leurs photos (méthode compatible avec les FK)
    Hotel::query()->delete();
    
    $this->command->info('✅ Nettoyage terminé. Génération de nouvelles données...');

    Hotel::factory(20)->create()->each(function ($hotel) use ($faker, $storagePath) {
        $photoCount = rand(1, 3);

        for ($i = 1; $i <= $photoCount; $i++) {
            $filename = "hotel_{$hotel->id}_{$i}.jpg";
            $filepath = "{$storagePath}/{$filename}";

            // Créer une image simple avec GD si disponible, sinon écrire un JPEG 1x1 valide
            if (extension_loaded('gd')) {
                $image = imagecreate(800, 600);
                $bgColor = imagecolorallocate($image, rand(50, 200), rand(50, 200), rand(50, 200));
                $textColor = imagecolorallocate($image, 255, 255, 255);
                imagestring($image, 5, 300, 280, "Hotel {$hotel->id}", $textColor);
                ob_start();
                imagejpeg($image, null, 80);
                $imageData = ob_get_contents();
                ob_end_clean();
                imagedestroy($image);
                Storage::disk('public')->put($filepath, $imageData);
            } else {
                $oneByOneJpegBase64 = '/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAICAgICAgMCAgMDAwQDAwQFBAQFBQUGBQUHBwcHBwcICQgJCQgKCgoKCgoMDAwMDAwMDAwMDAwMDAwMDAwMDAz/2wCEAQMDAwQDBAQFBQUHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBz/wAARCAAQABADASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAb/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAgP/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCfAA//2Q==';
                $imageData = base64_decode($oneByOneJpegBase64);
                Storage::disk('public')->put($filepath, $imageData);
            }

            $hotel->pictures()->create([
                'filepath' => $filepath,
                'filesize' => Storage::disk('public')->size($filepath),
                'position' => $i,
            ]);
        }
    });

    $this->command->info('✅ 20 hôtels avec 1 à 3 photos chacun ont été créés.');
}
}
