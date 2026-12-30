<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class LoginController extends Controller
{
    public function login(Request $request)
    {
        $credentials = $request->validate([
            "email" => ["required", "email"],
            "password" => ["required"],
        ]);

        if (!Auth::attempt($credentials, $request->Boolean("remember"))) {
            return back()->withErrors([
                'email' => 'Špatný email nebo heslo',
            ])->onlyInput('email');
        }

        $request->session()->regenerate();

        return redirect()->intended("/admin");
    }

    public function logout(Request $request) {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect()->route('login');
    }
}
