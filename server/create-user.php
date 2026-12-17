<?php
declare(strict_types=1);
if (PHP_SAPI!=='cli') { http_response_code(404); exit; }
require __DIR__.'/auth.php';
try {
    $email=$argv[1] ?? '';
    if (!filter_var($email,FILTER_VALIDATE_EMAIL)) { throw new InvalidArgumentException(); }
    // Password is read from stdin, never from a command-line argument or source file.
    $password=rtrim(stream_get_contents(STDIN),"\r\n");
    auth_create_user(auth_db(auth_config()),$email,$password);
    fwrite(STDOUT,"Konto angelegt.\n");
} catch (Throwable $error) { fwrite(STDERR,"Konto konnte nicht angelegt werden. E-Mail, Passwortlänge und Konfiguration prüfen.\n"); exit(1); }
