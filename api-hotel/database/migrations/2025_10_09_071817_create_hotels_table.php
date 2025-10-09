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
        Schema::create('hotels', function (Blueprint $table) {
            $table->id();

            // Informations principales
            $table->string('name', 255); // NOT NULL par défaut
            $table->string('address1', 255); // Requis
            $table->string('address2', 255)->nullable(); // Optionnel
            $table->string('zipcode', 20);
            $table->string('city', 100);
            $table->string('country', 100);

            // Coordonnées géographiques (précision 10,7)
            $table->decimal('lat', 10, 7);
            $table->decimal('lng', 10, 7);

            // Informations descriptives
            $table->text('description')->nullable(); // Champ facultatif

            // Données métier
            $table->unsignedSmallInteger('max_capacity'); // 1 à 200
            $table->decimal('price_per_night', 8, 2); // >= 0

            // Horodatage automatique
            $table->timestamps();

            // Index utiles
            $table->index('name');
            $table->index('price_per_night');
            $table->index(['city', 'country']);
            $table->index(['lat', 'lng']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('hotels');
    }
};
