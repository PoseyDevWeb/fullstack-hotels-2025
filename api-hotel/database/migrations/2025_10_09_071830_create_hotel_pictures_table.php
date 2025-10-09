<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('hotel_pictures', function (Blueprint $table) {
            $table->id();

            // Relation avec l'hôtel parent
            $table->foreignId('hotel_id')
                  ->constrained('hotels')
                  ->onDelete('cascade'); // Supprime les photos si l'hôtel est supprimé

            // Métadonnées du fichier
            $table->string('filepath'); // Chemin local (obligatoire)
            $table->unsignedInteger('filesize')->default(0); // Taille en octets
            $table->unsignedTinyInteger('position')->default(1); // Ordre d’affichage

            // Horodatage
            $table->timestamps();

            // Index pour les requêtes fréquentes
            $table->index(['hotel_id', 'position']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('hotel_pictures');
    }
};
