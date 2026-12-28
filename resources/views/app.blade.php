<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title inertia>{{ config('app.name', 'Obsidian Notes') }}</title>
    <link rel="stylesheet" href="/app.css">
    <link rel="stylesheet" href="/notes-sidebar.css">
    @inertiaHead
</head>
<body>
    @inertia
    <script type="module" src="/build/app.js"></script>
</body>
</html>
