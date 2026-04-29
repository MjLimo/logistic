<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Inquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InquiryController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'full_name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'required|string|max:50',
            'address' => 'required|string|max:255',
            'notes' => 'required|string|max:2000',
        ]);

        $inquiry = Inquiry::create($validated + [
            'status' => 'new',
            'history' => [
                [
                    'action' => 'created',
                    'from_status' => null,
                    'to_status' => 'new',
                    'note' => 'Inquiry submitted by customer.',
                    'user_uid' => null,
                    'user' => null,
                    'created_at' => now()->format('c'),
                ],
            ],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Inquiry submitted successfully.',
            'data' => $this->formatInquiry($inquiry),
        ], 201);
    }

    public function index(Request $request): JsonResponse
    {
        $perPage = $request->input('per_page', 15);
        $search = $request->input('search', '');
        $status = $request->input('status', '');

        $query = Inquiry::query()->with(['acknowledgedBy']);

        if ($status) {
            $query->where('status', $status);
        }

        if ($search) {
            $query->where(function ($innerQuery) use ($search) {
                $innerQuery
                    ->where('id', 'like', '%' . $search . '%')
                    ->orWhere('full_name', 'like', '%' . $search . '%')
                    ->orWhere('email', 'like', '%' . $search . '%')
                    ->orWhere('phone', 'like', '%' . $search . '%')
                    ->orWhere('address', 'like', '%' . $search . '%');
            });
        }

        $inquiries = $query->latest()->paginate($perPage);
        $needsAttention = Inquiry::where('status', 'new')->count();

        return response()->json([
            'success' => true,
            'message' => 'Inquiries retrieved successfully.',
            'data' => $inquiries->map(fn (Inquiry $inquiry) => $this->formatInquiry($inquiry)),
            'needs_attention' => $needsAttention,
            'pagination' => [
                'current_page' => $inquiries->currentPage(),
                'per_page' => $inquiries->perPage(),
                'total' => $inquiries->total(),
                'last_page' => $inquiries->lastPage(),
            ],
        ]);
    }

    public function acknowledge(Request $request, string $id): JsonResponse
    {
        $validated = $request->validate([
            'note' => 'nullable|string|max:2000',
        ]);

        $inquiry = Inquiry::findOrFail($id);
        $fromStatus = $inquiry->status;

        $inquiry->update([
            'status' => 'acknowledged',
            'acknowledged_by' => $request->user()->id,
            'acknowledged_at' => now(),
            'history' => $this->appendInquiryHistory(
                $inquiry,
                'acknowledged',
                $fromStatus,
                'acknowledged',
                $validated['note'] ?? 'Customer needs call or email follow-up.'
            ),
        ]);

        $inquiry->load(['acknowledgedBy']);

        return response()->json([
            'success' => true,
            'message' => $inquiry->email
                ? 'Inquiry acknowledged. Email follow-up can be sent.'
                : 'Inquiry acknowledged. Phone call follow-up needed.',
            'email_available' => (bool) $inquiry->email,
            'data' => $this->formatInquiry($inquiry),
        ]);
    }

    private function formatInquiry(Inquiry $inquiry): array
    {
        return [
            'id' => $inquiry->id,
            'full_name' => $inquiry->full_name,
            'email' => $inquiry->email,
            'phone' => $inquiry->phone,
            'address' => $inquiry->address,
            'notes' => $inquiry->notes,
            'status' => $inquiry->status,
            'acknowledged_by' => $inquiry->acknowledgedBy?->name,
            'acknowledged_at' => $inquiry->acknowledged_at?->format('c'),
            'created_at' => $inquiry->created_at?->format('c'),
            'updated_at' => $inquiry->updated_at?->format('c'),
            'history' => collect($inquiry->history ?? [])->reverse()->values(),
        ];
    }

    private function appendInquiryHistory(
        Inquiry $inquiry,
        string $action,
        ?string $fromStatus,
        string $toStatus,
        string $note
    ): array {
        $user = auth()->user();
        $history = $inquiry->history ?? [];

        $history[] = [
            'action' => $action,
            'from_status' => $fromStatus,
            'to_status' => $toStatus,
            'note' => $note,
            'user_uid' => $user?->user_uid,
            'user' => $user?->name,
            'created_at' => now()->format('c'),
        ];

        return $history;
    }
}
