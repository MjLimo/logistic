<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::table('orders')->whereNull('created_by')->delete();

        foreach (['sender_email', 'sender_phone', 'customer_note', 'proof_image_path'] as $column) {
            $exists = DB::selectOne(
                'select column_name from information_schema.columns where table_schema = database() and table_name = ? and column_name = ?',
                ['orders', $column]
            );

            if ($exists) {
                Schema::table('orders', function (Blueprint $table) use ($column) {
                    $table->dropColumn($column);
                });
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('sender_email')->nullable()->after('sender');
            $table->string('sender_phone', 50)->nullable()->after('sender_email');
            $table->text('customer_note')->nullable()->after('destination');
            $table->string('proof_image_path')->nullable()->after('customer_note');
        });
    }
};
