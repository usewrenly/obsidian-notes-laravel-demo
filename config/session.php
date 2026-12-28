<?php
return ['driver' => env('SESSION_DRIVER', 'file'), 'lifetime' => 120, 'encrypt' => false,
    'files' => storage_path('framework/sessions'), 'cookie' => 'app_session', 'path' => '/',
    'domain' => null, 'secure' => null, 'http_only' => true, 'same_site' => 'lax', 'lottery' => [2, 100]];
