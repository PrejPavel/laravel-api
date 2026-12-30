<!DOCTYPE html>
<html lang="cs">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Player</title>
    @error('email')
        <div style="color: red;">{{ $message }}</div>
    @enderror
</head>
<body>
    <form method="POST" action="/login">
        @csrf
        <label for="formEmail">E-mail: </label>
        <input id="formEmail" name="email" placeholder="jmeno.prijmeni@seznam.cz" value="{{ old('email') }}" required>
        <label for="formPass">Heslo: </label>
        <input id="formPass" name="password" placeholder="supermegatajne123" required>
        <label for="formRemember">Zapamatovat?</label>
        <input type="checkbox" id="formRemember" name="remember">
        <button type="submit">Přihlásit</button>
    </form>
</body>
</html>
