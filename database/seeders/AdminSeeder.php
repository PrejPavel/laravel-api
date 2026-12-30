<?php

namespace Database\Seeders;

use App\Models\User;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $email = config('services.admin.email');
        $password = config('services.admin.password');

        if (!$email || !$password) {
            throw new RuntimeException("V .env není email nebo heslo");
        }

        User::updateOrCreate(["email" => $email],["name" => "test", "password" => Hash::make($password)]);
    }
}
