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
        $this->addColumnIfMissing('orders', 'history', 'LONGTEXT NULL');
        $this->addColumnIfMissing('inquiries', 'history', 'LONGTEXT NULL');

        DB::statement('ALTER TABLE orders MODIFY created_by VARCHAR(20) NULL');
        DB::statement(
            'UPDATE orders o
             JOIN users u ON CAST(o.created_by AS UNSIGNED) = u.id
             SET o.created_by = u.user_uid
             WHERE o.created_by REGEXP "^[0-9]+$"'
        );

        $this->backfillOrderHistory();
        $this->backfillInquiryHistory();
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement('ALTER TABLE orders DROP COLUMN history');
        DB::statement('ALTER TABLE inquiries DROP COLUMN history');
    }

    private function addColumnIfMissing(string $table, string $column, string $definition): void
    {
        $exists = DB::selectOne(
            'select column_name from information_schema.columns where table_schema = database() and table_name = ? and column_name = ?',
            [$table, $column]
        );

        if (!$exists) {
            DB::statement("ALTER TABLE {$table} ADD {$column} {$definition}");
        }
    }

    private function backfillOrderHistory(): void
    {
        $histories = DB::table('order_status_histories')
            ->leftJoin('users', 'order_status_histories.user_id', '=', 'users.id')
            ->orderBy('order_status_histories.created_at')
            ->get([
                'order_status_histories.order_id',
                'order_status_histories.from_status',
                'order_status_histories.to_status',
                'order_status_histories.current_location',
                'order_status_histories.note',
                'order_status_histories.created_at',
                'users.user_uid',
                'users.name',
            ])
            ->groupBy('order_id');

        DB::table('orders')->orderBy('id')->get()->each(function ($order) use ($histories) {
            $events = ($histories[$order->id] ?? collect())->map(fn ($history) => [
                'action' => $history->from_status ? 'status_updated' : 'created',
                'from_status' => $history->from_status,
                'to_status' => $history->to_status,
                'current_location' => $history->current_location,
                'note' => $history->note,
                'user_uid' => $history->user_uid,
                'user' => $history->name,
                'created_at' => $history->created_at,
            ])->values()->all();

            if (!$events) {
                $events[] = [
                    'action' => 'created',
                    'from_status' => null,
                    'to_status' => $order->status,
                    'current_location' => $order->current_location,
                    'note' => 'Order created.',
                    'user_uid' => $order->created_by,
                    'user' => null,
                    'created_at' => $order->created_at,
                ];
            }

            DB::table('orders')
                ->where('id', $order->id)
                ->update(['history' => json_encode($events)]);
        });
    }

    private function backfillInquiryHistory(): void
    {
        $histories = DB::table('inquiry_histories')
            ->leftJoin('users', 'inquiry_histories.user_id', '=', 'users.id')
            ->orderBy('inquiry_histories.created_at')
            ->get([
                'inquiry_histories.inquiry_id',
                'inquiry_histories.action',
                'inquiry_histories.from_status',
                'inquiry_histories.to_status',
                'inquiry_histories.note',
                'inquiry_histories.created_at',
                'users.user_uid',
                'users.name',
            ])
            ->groupBy('inquiry_id');

        DB::table('inquiries')->orderBy('created_at')->get()->each(function ($inquiry) use ($histories) {
            $events = ($histories[$inquiry->id] ?? collect())->map(fn ($history) => [
                'action' => $history->action,
                'from_status' => $history->from_status,
                'to_status' => $history->to_status,
                'note' => $history->note,
                'user_uid' => $history->user_uid,
                'user' => $history->name,
                'created_at' => $history->created_at,
            ])->values()->all();

            if (!$events) {
                $events[] = [
                    'action' => 'created',
                    'from_status' => null,
                    'to_status' => $inquiry->status,
                    'note' => 'Inquiry submitted by customer.',
                    'user_uid' => null,
                    'user' => null,
                    'created_at' => $inquiry->created_at,
                ];
            }

            DB::table('inquiries')
                ->where('id', $inquiry->id)
                ->update(['history' => json_encode($events)]);
        });
    }
};
