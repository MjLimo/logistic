<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $users = DB::table('users')
            ->where('user_uid', 'like', '%-%')
            ->orderBy('id')
            ->get(['id', 'user_uid']);

        foreach ($users as $user) {
            [$year, $sequence] = explode('-', $user->user_uid, 2);
            $newUid = $year . str_pad($sequence, 4, '0', STR_PAD_LEFT);
            $this->replaceUidEverywhere($user->user_uid, $newUid);

            DB::table('users')
                ->where('id', $user->id)
                ->update(['user_uid' => $newUid]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $users = DB::table('users')
            ->whereRaw('user_uid REGEXP "^[0-9]{8}$"')
            ->orderBy('id')
            ->get(['id', 'user_uid']);

        foreach ($users as $user) {
            $oldUid = substr($user->user_uid, 0, 4) . '-' . str_pad(substr($user->user_uid, 5), 3, '0', STR_PAD_LEFT);
            $this->replaceUidEverywhere($user->user_uid, $oldUid);

            DB::table('users')
                ->where('id', $user->id)
                ->update(['user_uid' => $oldUid]);
        }
    }

    private function replaceUidEverywhere(string $oldUid, string $newUid): void
    {
        DB::table('orders')
            ->where('created_by', $oldUid)
            ->update(['created_by' => $newUid]);

        foreach (['orders', 'inquiries'] as $table) {
            DB::table($table)
                ->where('history', 'like', '%' . $oldUid . '%')
                ->orderBy('id')
                ->get(['id', 'history'])
                ->each(function ($record) use ($table, $oldUid, $newUid) {
                    DB::table($table)
                        ->where('id', $record->id)
                        ->update(['history' => str_replace($oldUid, $newUid, $record->history)]);
                });
        }
    }
};
