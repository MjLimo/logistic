<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOrderRequest;
use App\Http\Requests\UpdateOrderStatusRequest;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    /**
     * Create a new OrderController instance.
     */
    public function __construct()
    {
        // Middleware is registered in routes, not in controller constructor
    }

    /**
     * Create a new order (Admin only).
     *
     * @param StoreOrderRequest $request
     * @return JsonResponse
     */
    public function store(StoreOrderRequest $request): JsonResponse
    {
        try {
            $user = auth()->user();
            $order = Order::create([
                'public_id' => (string) Str::ulid(),
                'tracking_number' => $this->generateTrackingNumber(),
                'sender' => $request->sender,
                'receiver' => $request->receiver,
                'origin' => $request->origin,
                'destination' => $request->destination,
                'status' => 'pending',
                'current_location' => $request->current_location ?? $request->origin,
                'created_by' => $user->user_uid,
                'history' => [
                    [
                        'action' => 'created',
                        'from_status' => null,
                        'to_status' => 'pending',
                        'current_location' => $request->current_location ?? $request->origin,
                        'note' => 'Order created.',
                        'user_uid' => $user->user_uid,
                        'user' => $user->name,
                        'created_at' => now()->format('c'),
                    ],
                ],
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Order created successfully.',
                'data' => $this->formatOrderResponse($order),
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to create order.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get all orders with pagination and search (Admin only).
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $perPage = $request->input('per_page', 15);
            $search = $request->input('search', '');

            $query = Order::query();

            // Search by tracking_number if provided
            if ($search) {
                $query->where('tracking_number', 'like', '%' . $search . '%');
            }

            $orders = $query->latest()->paginate($perPage);

            return response()->json([
                'success' => true,
                'message' => 'Orders retrieved successfully.',
                'data' => $orders->map(fn($order) => $this->formatOrderResponse($order)),
                'pagination' => [
                    'current_page' => $orders->currentPage(),
                    'per_page' => $orders->perPage(),
                    'total' => $orders->total(),
                    'last_page' => $orders->lastPage(),
                ],
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve orders.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get a single order by ID (Admin only).
     *
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        try {
            $order = Order::findOrFail($id);

            return response()->json([
                'success' => true,
                'message' => 'Order retrieved successfully.',
                'data' => $this->formatOrderResponse($order),
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Order not found.',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve order.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Track a shipment by tracking number (Public).
     *
     * @param string $tracking_number
     * @return JsonResponse
     */
    public function track(string $tracking_number): JsonResponse
    {
        try {
            $order = Order::where('tracking_number', $tracking_number)->first();

            if (!$order) {
                return response()->json([
                    'success' => false,
                    'message' => 'Tracking number not found.',
                ], 404);
            }

            return response()->json([
                'success' => true,
                'message' => 'Shipment tracked successfully.',
                'data' => $this->formatTrackingResponse($order),
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to track shipment.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update order status (Admin only).
     *
     * @param UpdateOrderStatusRequest $request
     * @param int $id
     * @return JsonResponse
     */
    public function updateStatus(UpdateOrderStatusRequest $request, int $id): JsonResponse
    {
        try {
            $order = Order::findOrFail($id);
            $fromStatus = $order->status;

            $order->update([
                'status' => $request->status,
                'current_location' => $request->current_location ?? $order->current_location,
                'history' => $this->appendOrderHistory(
                    $order,
                    $fromStatus,
                    $request->status,
                    $request->current_location ?? $order->current_location,
                    'Order status updated.'
                ),
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Order status updated successfully.',
                'data' => $this->formatOrderResponse($order),
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Order not found.',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update order status.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Generate a unique tracking number.
     *
     * @return string
     */
    private function generateTrackingNumber(): string
    {
        do {
            $trackingNumber = 'KJ-' . strtoupper(bin2hex(random_bytes(6)));
        } while (Order::where('tracking_number', $trackingNumber)->exists());

        return $trackingNumber;
    }

    private function appendOrderHistory(
        Order $order,
        ?string $fromStatus,
        string $toStatus,
        ?string $currentLocation,
        string $note
    ): array {
        $user = auth()->user();
        $history = $order->history ?? [];

        $history[] = [
            'action' => 'status_updated',
            'from_status' => $fromStatus,
            'to_status' => $toStatus,
            'current_location' => $currentLocation,
            'note' => $note,
            'user_uid' => $user?->user_uid,
            'user' => $user?->name,
            'created_at' => now()->format('c'),
        ];

        return $history;
    }

    /**
     * Format order response for API.
     *
     * @param Order $order
     * @return array
     */
    private function formatOrderResponse(Order $order): array
    {
        return [
            'id' => $order->id,
            'public_id' => $order->public_id,
            'tracking_number' => $order->tracking_number,
            'sender' => $order->sender,
            'receiver' => $order->receiver,
            'origin' => $order->origin,
            'destination' => $order->destination,
            'status' => $order->status,
            'current_location' => $order->current_location,
            'created_by' => $order->created_by,
            'created_at' => $order->created_at?->format('c'),
            'updated_at' => $order->updated_at?->format('c'),
            'history' => collect($order->history ?? [])->reverse()->values(),
        ];
    }

    /**
     * Format tracking response for frontend consumption.
     *
     * @param Order $order
     * @return array
     */
    private function formatTrackingResponse(Order $order): array
    {
        return [
            'tracking_number' => $order->tracking_number,
            'status' => $order->status,
            'sender' => $order->sender,
            'receiver' => $order->receiver,
            'origin' => $order->origin,
            'destination' => $order->destination,
            'current_location' => $order->current_location,
            'created_at' => $order->created_at?->format('c'),
            'updated_at' => $order->updated_at?->format('c'),
        ];
    }
}
