<?php
declare(strict_types=1);
ini_set('display_errors','0');
$path = rawurldecode(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/');
if (PHP_SAPI === 'cli-server' && str_starts_with($path,'/assets/') && !str_contains($path,'..') && is_file(__DIR__.$path)) { return false; }
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Cache-Control: no-store');
header('Content-Type: text/html; charset=utf-8');
function stop_request(int $status,string $message): never { http_response_code($status); echo '<!doctype html><html lang="de"><meta charset="utf-8"><title>KI START</title><p>'.$message.'</p></html>'; exit; }
function go(string $path): never { header('Location: '.$path,true,303); exit; }
try {
    require dirname(__DIR__).'/private/auth.php';
    $manifest = require dirname(__DIR__).'/private/manifest.php';
    $config = auth_config();
    auth_start($config);
    $db = auth_db($config);
    $user = auth_user($db);
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0)>8192) { stop_request(413,'Die Anfrage ist zu groß.'); }
    if ($path==='/' || $path==='/index.php') { $path='/index.html'; }
    $file = ltrim($path,'/');
    if (in_array($file,$manifest['protected_assets'],true)) {
        if ($method!=='GET') { stop_request(405,'Diese Anfrage wird nicht unterstützt.'); }
        if (!$user) { stop_request(401,'Bitte melde dich zuerst an.'); }
        $type=['js'=>'text/javascript; charset=utf-8','png'=>'image/png','jpg'=>'image/jpeg','svg'=>'image/svg+xml'];
        header('Content-Type: '.($type[pathinfo($file,PATHINFO_EXTENSION)] ?? 'application/octet-stream'));
        readfile(dirname(__DIR__).'/private/'.$file); exit;
    }
    $message = '';
    if ($path==='/login' && $method==='POST') {
        if (!auth_csrf()) { stop_request(403,'Bitte lade die Anmeldung neu und versuche es erneut.'); }
        $email = is_string($_POST['email'] ?? null) ? strtolower(trim($_POST['email'])) : '';
        $password = is_string($_POST['password'] ?? null) ? $_POST['password'] : '';
        if (!filter_var($email,FILTER_VALIDATE_EMAIL) || strlen($email)>254 || strlen($password)>72 || $password==='') {
            $message='E-Mail-Adresse oder Passwort ist nicht korrekt.';
        } elseif (!auth_limit($db,$config,$email)) {
            header('Retry-After: 900'); stop_request(429,'Zu viele Anmeldeversuche. Bitte versuche es später erneut.');
        } elseif (auth_login($db,$email,$password)) { go('/plattform.html'); }
        else { $message='E-Mail-Adresse oder Passwort ist nicht korrekt.'; }
        $file='login.html';
    } elseif ($path==='/logout' && $method==='POST') {
        if (!auth_csrf()) { stop_request(403,'Bitte lade die Seite neu.'); }
        $_SESSION=[];session_destroy();
        setcookie(session_name(),'', ['expires'=>time()-3600,'path'=>'/','secure'=>!$config['http'],'httponly'=>true,'samesite'=>'Lax']);
        go('/login.html');
    } elseif ($method!=='GET') { stop_request(405,'Diese Anfrage wird nicht unterstützt.'); }
    $public = in_array($file,$manifest['public'],true);
    $protected = in_array($file,$manifest['protected'],true);
    if (!$public && !$protected) { stop_request(404,'Die gesuchte Seite wurde nicht gefunden.'); }
    if ($protected && !$user) { go('/login.html'); }
    if ($file==='login.html' && $user) { go('/plattform.html'); }
    $html = file_get_contents(dirname(__DIR__).'/private/pages/'.$file);
    if ($html===false) { throw new RuntimeException('Page missing'); }
    $csrf = auth_escape($_SESSION['csrf']);
    if ($file==='index-en.html') {
        $html = preg_replace('/<!--ACCESS_STATUS-->[\s\S]*?<!--\/ACCESS_STATUS-->/', 'Your personal learning area requires a login.', $html);
        $html = preg_replace('/<!--PREVIEW_LINK-->[\s\S]*?<!--\/PREVIEW_LINK-->/', '', $html);
        $html = str_replace('Server-side login is being prepared for future hosting. User accounts cannot yet be created in this GitHub preview.', 'Sign in with the account enabled for you by the platform operator.', $html);
    }
    if ($file==='index.html') {
        $html = str_replace('<!--ACCESS_STATUS-->Die GitHub-Vorschau ist öffentlich. Der geschützte Zugang wird nach der Serverbereitstellung aktiviert.<!--/ACCESS_STATUS-->','Der persönliche Lernbereich ist nur nach Anmeldung zugänglich.',$html);
        $html = str_replace('<!--PREVIEW_LINK--><a class="secondary" href="plattform.html">Öffentliche Vorschau ansehen</a><!--/PREVIEW_LINK-->','',$html);
        $html = str_replace('Die serverseitige Anmeldung wird für die spätere Bereitstellung vorbereitet. Nutzerkonten können in dieser GitHub-Vorschau noch nicht angelegt werden.', 'Melde dich mit deinem durch den Betreiber freigeschalteten Zugang an, um die Lernplattform zu öffnen.', $html);
    }
    if ($file==='login.html') {
        $html = preg_replace('/<!--AUTH_COPY-->[\s\S]*?<!--\/AUTH_COPY-->/', 'Deine Anmeldung führt dich zu den freigeschalteten Lerninhalten. Ein Konto wird durch den Betreiber angelegt.', $html);
        $form='<form method="post" action="/login"><input type="hidden" name="csrf" value="'.$csrf.'"><h2>Bei KI START anmelden</h2>';
        if ($message!=='') { $form.='<p role="alert">'.auth_escape($message).'</p>'; }
        $form.='<label for="email">E-Mail-Adresse<input id="email" name="email" type="email" autocomplete="username" required maxlength="254"></label>';
        $form.='<label for="password">Passwort<input id="password" name="password" type="password" autocomplete="current-password" required maxlength="72"></label>';
        $form.='<button class="mainbutton" type="submit">Anmelden →</button><p>Zugangsdaten erhältst du vom Betreiber. Bei Problemen wende dich an den Kontakt im Impressum.</p></form>';
        $html = preg_replace_callback('/<!--AUTH_FORM-->[\s\S]*?<!--\/AUTH_FORM-->/',fn()=>$form,$html);
    }
    if ($protected) {
        $bar='<div class="session-bar"><span>Dein Lernbereich</span><form action="/logout" method="post"><input type="hidden" name="csrf" value="'.$csrf.'"><button class="action" type="submit">Abmelden</button></form></div>';
        $html=preg_replace('/<\/header>/', '</header>'.$bar, $html,1);
    }
    echo $html;
} catch (Throwable $error) { stop_request(503,'Die Anmeldung ist noch nicht verfügbar. Bitte versuche es später erneut.'); }
