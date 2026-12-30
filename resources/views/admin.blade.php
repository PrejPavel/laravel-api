<!DOCTYPE html>
<html lang="cs">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Admin</title>
    @viteReactRefresh
    @vite('resources/js/admin.jsx')
    <style>
        .row-cancelled { text-decoration: line-through; opacity: 0.75; }
    </style>
</head>
    <body>
        <div id="admin"></div>
    </body>
</html>
