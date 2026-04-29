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
        DB::table('users')
            ->orderBy('id')
            ->get(['id', 'user_uid'])
            ->each(function ($user) {
                if (!ctype_digit((string) $user->user_uid) || strlen((string) $user->user_uid) !== 7) {
                    return;
                }

                $newUid = substr($user->user_uid, 0, 4)
                    . str_pad(substr($user->user_uid, 4), 4, '0', STR_PAD_LEFT);

                $this->replaceUidEverywhere($user->user_uid, $newUid);

                DB::table('users')
                    ->where('id', $user->id)
                    ->update(['user_uid' => $newUid]);
            });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::table('users')
            ->orderBy('id')
            ->get(['id', 'user_uid'])
            ->each(function ($user) {
                if (!ctype_digit((string) $user->user_uid) || strlen((string) $user->user_uid) !== 8) {
                    return;
                }

                $oldUid = substr($user->user_uid, 0, 4) . ltrim(substr($user->user_uid, 4), '0');
                $this->replaceUidEverywhere($user->user_uid, $oldUid);

                DB::table('users')
                    ->where('id', $user->id)
                    ->update(['user_uid' => $oldUid]);
            });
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
