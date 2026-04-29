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
            Schema::create('orders', function (Blueprint $table) {
            $table->id();

            // 🔥 Tracking number (CLIENT USES THIS)
            $table->string('tracking_number')->unique()->index();

            // 📦 Shipment details
            $table->string('sender')->index();
            $table->string('receiver')->index();
            $table->string('origin')->index();
            $table->string('destination')->index();

            // 🚚 Status flow
            $table->string('status')->default('pending')->index();

            // 📍 Current location
            $table->string('current_location')->nullable();

            // 👤 Admin who created it
            $table->foreignId('created_by')->nullable()->index();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
