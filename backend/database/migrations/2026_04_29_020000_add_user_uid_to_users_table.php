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
        Schema::table('users', function (Blueprint $table) {
            $table->string('user_uid')->nullable()->unique()->after('id');
        });

        $year = now()->format('Y');
        $users = DB::table('users')->orderBy('id')->get(['id']);

        foreach ($users as $index => $user) {
            DB::table('users')
                ->where('id', $user->id)
                ->update([
                    'user_uid' => $year . str_pad((string) ($index + 1), 4, '0', STR_PAD_LEFT),
                ]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('user_uid');
        });
    }
};
