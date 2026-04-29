<?php

namespace App\Models;

use Laravel\Sanctum\HasApiTokens; // ✅ ADD THIS
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable(['user_uid', 'name', 'email', 'password', 'role'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable; // ✅ ADD HERE

    protected static function booted(): void
    {
        static::creating(function (User $user) {
            if ($user->user_uid) {
                return;
            }

            $year = now()->format('Y');
            $latest = static::where('user_uid', 'like', $year . '%')
                ->orderByDesc('user_uid')
                ->value('user_uid');

            $nextNumber = $latest ? ((int) substr($latest, 4)) + 1 : 1;
            $user->user_uid = $year . str_pad((string) $nextNumber, 4, '0', STR_PAD_LEFT);
        });
    }

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isClient(): bool
    {
        return $this->role === 'client';
    }
}
