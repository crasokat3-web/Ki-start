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
$english = str_ends_with($path,'-en.html') || (in_array($path,['/login','/logout','/register','/profile'],true) && ($_POST['ui_lang'] ?? '')==='en');
function ui_message(string $message): string {
    global $english;
    if (!$english) { return $message; }
    return strtr($message,[
        'Die Registrierung ist noch nicht verfügbar.'=>'Registration is not available yet.',
        'Bitte prüfe Name, E-Mail und Passwort. Beide Passwörter müssen übereinstimmen; mindestens 12 Zeichen und höchstens 72 UTF-8-Bytes.'=>'Check your name, email and password. Passwords must match and contain at least 12 characters and no more than 72 UTF-8 bytes.',
        'Das Konto konnte mit diesen Angaben nicht angelegt werden. Versuche die Anmeldung oder wende dich an den Betreiber.'=>'An account could not be created with these details. Try signing in or contact the operator.',
        'Zu viele Registrierungsversuche. Bitte versuche es später erneut.'=>'Too many registration attempts. Please try again later.',
        'Die Anfrage ist zu groß.'=>'The request is too large.',
        'Diese Anfrage wird nicht unterstützt.'=>'This request is not supported.',
        'Bitte melde dich zuerst an.'=>'Please sign in first.',
        'Bitte lade die Anmeldung neu und versuche es erneut.'=>'Please reload the login page and try again.',
        'E-Mail-Adresse oder Passwort ist nicht korrekt.'=>'The email address or password is incorrect.',
        'Zu viele Anmeldeversuche. Bitte versuche es später erneut.'=>'Too many login attempts. Please try again later.',
        'Bitte lade die Seite neu.'=>'Please reload the page.',
        'Die gesuchte Seite wurde nicht gefunden.'=>'The requested page was not found.',
        'Die Anmeldung ist noch nicht verfügbar. Bitte versuche es später erneut.'=>'Login is not available yet. Please try again later.'
    ]);
}
function stop_request(int $status,string $message): never { global $english; http_response_code($status); echo '<!doctype html><html lang="'.($english?'en':'de').'"><meta charset="utf-8"><title>Calvyn</title><p>'.ui_message($message).'</p></html>'; exit; }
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
    $registrationEnabled = getenv('KI_START_REGISTRATION_ENABLED') === '1';
    $registrationValues = ['name'=>'', 'email'=>''];
    if ($path==='/register' && $method==='POST') {
        if (!$registrationEnabled) { stop_request(503,'Die Registrierung ist noch nicht verfügbar.'); }
        if (!auth_csrf()) { stop_request(403,'Bitte lade die Seite neu.'); }
        if ($user) { go($english?'/plattform-en.html':'/plattform.html'); }
        foreach (['name','email'] as $key) {
            $registrationValues[$key] = is_string($_POST[$key] ?? null) ? trim($_POST[$key]) : '';
        }
        $registrationValues['email'] = strtolower($registrationValues['email']);
        $password = is_string($_POST['password'] ?? null) ? $_POST['password'] : '';
        $confirmation = is_string($_POST['password_confirm'] ?? null) ? $_POST['password_confirm'] : '';
        if (!auth_limit($db,$config,$registrationValues['email'],true)) {
            header('Retry-After: 900'); stop_request(429,'Zu viele Registrierungsversuche. Bitte versuche es später erneut.');
        }
        if (!auth_registration_valid($registrationValues['name'],$registrationValues['email'],$password,$confirmation)) {
            http_response_code(422);
            $message = 'Bitte prüfe Name, E-Mail und Passwort. Beide Passwörter müssen übereinstimmen; mindestens 12 Zeichen und höchstens 72 UTF-8-Bytes.';
        } else {
            try {
                auth_create_user($db,$registrationValues['email'],$password,$registrationValues['name']);
                session_regenerate_id(true);
                $_SESSION['csrf'] = bin2hex(random_bytes(32));
                $_SESSION['registration_notice'] = true;
                go($english?'/login-en.html':'/login.html');
            } catch (PDOException $error) {
                if ($error->getCode() !== '23000') { throw $error; }
                http_response_code(422);
                $message = 'Das Konto konnte mit diesen Angaben nicht angelegt werden. Versuche die Anmeldung oder wende dich an den Betreiber.';
            }
        }
        $file = $english?'registrieren-en.html':'registrieren.html';
    } elseif ($path==='/login' && $method==='POST') {
        if (!auth_csrf()) { stop_request(403,'Bitte lade die Anmeldung neu und versuche es erneut.'); }
        $email = is_string($_POST['email'] ?? null) ? strtolower(trim($_POST['email'])) : '';
        $password = is_string($_POST['password'] ?? null) ? $_POST['password'] : '';
        if (!filter_var($email,FILTER_VALIDATE_EMAIL) || strlen($email)>254 || strlen($password)>72 || $password==='') {
            $message='E-Mail-Adresse oder Passwort ist nicht korrekt.';
        } elseif (!auth_limit($db,$config,$email)) {
            header('Retry-After: 900'); stop_request(429,'Zu viele Anmeldeversuche. Bitte versuche es später erneut.');
        } elseif (auth_login($db,$email,$password)) { go($english?'/plattform-en.html':'/plattform.html'); }
        else { $message='E-Mail-Adresse oder Passwort ist nicht korrekt.'; }
        $file=$english?'login-en.html':'login.html';
    } elseif ($path==='/logout' && $method==='POST') {
        if (!auth_csrf()) { stop_request(403,'Bitte lade die Seite neu.'); }
        $_SESSION=[];session_destroy();
        setcookie(session_name(),'', ['expires'=>time()-3600,'path'=>'/','secure'=>!$config['http'],'httponly'=>true,'samesite'=>'Lax']);
        go($english?'/login-en.html':'/login.html');
    } elseif ($path==='/profile' && $method==='POST') {
        if (!$user) { go($english?'/login-en.html':'/login.html'); }
        if (!auth_csrf()) { stop_request(403,'Bitte lade die Seite neu.'); }
        require_once dirname(__DIR__).'/private/profile.php';
        $result = profile_handle($db,$config,$user,$english);
        if (isset($result['redirect'])) { go($result['redirect']); }
        http_response_code($result['status']); $message = $result['message'];
        $file = $english?'profil-en.html':'profil.html';
    } elseif ($method!=='GET') { stop_request(405,'Diese Anfrage wird nicht unterstützt.'); }
    $public = in_array($file,$manifest['public'],true);
    $protected = in_array($file,$manifest['protected'],true);
    if (!$public && !$protected) { stop_request(404,'Die gesuchte Seite wurde nicht gefunden.'); }
    if ($protected && !$user) { go($english?'/login-en.html':'/login.html'); }
    if (in_array($file,['login.html','login-en.html','registrieren.html','registrieren-en.html'],true) && $user) { go($english?'/plattform-en.html':'/plattform.html'); }
    $html = file_get_contents(dirname(__DIR__).'/private/pages/'.$file);
    if ($html===false) { throw new RuntimeException('Page missing'); }
    $csrf = auth_escape($_SESSION['csrf']);
    if ($user) {
        // Angemeldet: Login-Knopf in der Kopfzeile durch Link zum Lernbereich ersetzen
        $html = preg_replace('/<a class="btn" href="login(-en)?\.html">[^<]*<\/a>/', $english ? '<a class="btn" href="plattform-en.html">My area</a>' : '<a class="btn" href="plattform.html">Mein Bereich</a>', $html);
    }
    if ($file==='index-en.html') {
        $html = preg_replace('/<!--ACCESS_STATUS-->[\s\S]*?<!--\/ACCESS_STATUS-->/', 'Your personal learning area requires a login.', $html);
        $html = preg_replace('/<!--PREVIEW_LINK-->[\s\S]*?<!--\/PREVIEW_LINK-->/', '', $html);
        $html = str_replace('Server-side login is being prepared for future hosting. User accounts cannot yet be created in this GitHub preview.', 'Create an account or sign in with your existing account.', $html);
    }
    if ($file==='index.html') {
        $html = str_replace('<!--ACCESS_STATUS-->Die GitHub-Vorschau ist öffentlich. Der geschützte Zugang wird nach der Serverbereitstellung aktiviert.<!--/ACCESS_STATUS-->','Der persönliche Lernbereich ist nur nach Anmeldung zugänglich.',$html);
        $html = str_replace('<!--PREVIEW_LINK--><a class="secondary" href="plattform.html">Öffentliche Vorschau ansehen</a><!--/PREVIEW_LINK-->','',$html);
        $html = str_replace('Die serverseitige Anmeldung wird für die spätere Bereitstellung vorbereitet. Nutzerkonten können in dieser GitHub-Vorschau noch nicht angelegt werden.', 'Registriere dich oder melde dich mit deinem bestehenden Konto an, um die Lernplattform zu öffnen.', $html);
    }
    if (in_array($file,['login.html','login-en.html'],true)) {
        $html = preg_replace('/<!--AUTH_COPY-->[\s\S]*?<!--\/AUTH_COPY-->/', ($english?'Sign in with your account to access your learning area.':'Melde dich mit deinem Konto an, um deinen Lernbereich zu öffnen.'), $html);
        $form='<form method="post" action="/login"><input type="hidden" name="ui_lang" value="'.($english?'en':'de').'"><input type="hidden" name="csrf" value="'.$csrf.'"><h2>Bei Calvyn anmelden</h2>';
        if (!empty($_SESSION['registration_notice'])) {
            $form.='<p role="status">'.($english?'Your account has been created. You can now sign in.':'Dein Konto wurde angelegt. Du kannst dich jetzt anmelden.').'</p>';
            unset($_SESSION['registration_notice']);
        }
        if ($message!=='') { $form.='<p role="alert">'.auth_escape($message).'</p>'; }
        $form.='<label for="email">E-Mail-Adresse<input id="email" name="email" type="email" autocomplete="username" required maxlength="254"></label>';
        $form.='<label for="password">Passwort<input id="password" name="password" type="password" autocomplete="current-password" required maxlength="72"></label>';
        $form.='<button class="mainbutton" type="submit">Anmelden →</button><p>Noch kein Konto? Nutze den Registrierungslink unter diesem Formular. Bei Problemen wende dich an den Kontakt im Impressum.</p></form>';
        if ($english) {
            $form=strtr($form,[
                'Bei Calvyn anmelden'=>'Sign in to Calvyn',
                'E-Mail-Adresse oder Passwort ist nicht korrekt.'=>'The email address or password is incorrect.',
                'E-Mail-Adresse'=>'Email address',
                'Passwort'=>'Password',
                'Anmelden →'=>'Sign in →',
                'Noch kein Konto? Nutze den Registrierungslink unter diesem Formular. Bei Problemen wende dich an den Kontakt im Impressum.'=>'No account yet? Use the registration link below this form. If you need help, use the contact in the legal notice.'
            ]);
        }
        $html = preg_replace_callback('/<!--AUTH_FORM-->[\s\S]*?<!--\/AUTH_FORM-->/',fn()=>$form,$html);
    }
    if (in_array($file,['registrieren.html','registrieren-en.html'],true)) {
        if ($registrationEnabled) {
            $copy=$english?'Registration creates your learning account. Then sign in with your email address and password.':'Die Registrierung legt dein Lernkonto an. Melde dich anschließend mit E-Mail-Adresse und Passwort an.';
            $html=preg_replace('/<!--REGISTER_COPY-->[\s\S]*?<!--\/REGISTER_COPY-->/', $copy, $html);
            $labels=$english
                ? ['title'=>'Create your account','name'=>'Name','email'=>'Email address','password'=>'Password','confirm'=>'Confirm password','help'=>'At least 12 characters and no more than 72 UTF-8 bytes. Accented characters and emojis use more bytes.','submit'=>'Register now →']
                : ['title'=>'Dein Nutzerkonto anlegen','name'=>'Name','email'=>'E-Mail-Adresse','password'=>'Passwort','confirm'=>'Passwort bestätigen','help'=>'Mindestens 12 Zeichen, höchstens 72 UTF-8-Bytes. Passwörter mit Umlauten oder Emojis benötigen mehr Bytes.','submit'=>'Jetzt registrieren →'];
            $form='<form method="post" action="/register"><h2>'.$labels['title'].'</h2><input type="hidden" name="ui_lang" value="'.($english?'en':'de').'"><input type="hidden" name="csrf" value="'.$csrf.'">';
            if ($message!=='') { $form.='<p role="alert">'.auth_escape(ui_message($message)).'</p>'; }
            $form.='<label for="register-name">'.$labels['name'].'<input id="register-name" name="name" type="text" autocomplete="name" required maxlength="100" value="'.auth_escape($registrationValues['name']).'"></label>';
            $form.='<label for="register-email">'.$labels['email'].'<input id="register-email" name="email" type="email" autocomplete="username" autocapitalize="none" required maxlength="254" value="'.auth_escape($registrationValues['email']).'"></label>';
            $form.='<label for="register-password">'.$labels['password'].'<input id="register-password" name="password" type="password" autocomplete="new-password" required minlength="12" maxlength="72" aria-describedby="password-help"></label>';
            $form.='<label for="register-confirm">'.$labels['confirm'].'<input id="register-confirm" name="password_confirm" type="password" autocomplete="new-password" required minlength="12" maxlength="72" aria-describedby="password-help"></label>';
            $form.='<p id="password-help">'.$labels['help'].'</p><button class="mainbutton" type="submit">'.$labels['submit'].'</button></form>';
            $html=preg_replace_callback('/<!--REGISTER_FORM-->[\s\S]*?<!--\/REGISTER_FORM-->/', fn()=>$form, $html);
        }
    }
    if (in_array($file,['profil.html','profil-en.html'],true) && $user) {
        require_once dirname(__DIR__).'/private/profile.php';
        $html = preg_replace_callback('/<!--PROFILE-->[\s\S]*?<!--\/PROFILE-->/', fn()=>profile_render($db,$user,$english,$message,$csrf), $html);
    }
    if ($protected) {
        $bar='<div class="session-bar"><span>Dein Lernbereich'.($user['display_name']!==''?' · '.auth_escape($user['display_name']):'').' <a class="barlink" href="profil.html">Profil</a></span><form action="/logout" method="post"><input type="hidden" name="ui_lang" value="'.($english?'en':'de').'"><input type="hidden" name="csrf" value="'.$csrf.'"><button class="action" type="submit">Abmelden</button></form></div>';
        if ($english) { $bar=strtr($bar,['Dein Lernbereich'=>'Your learning area','Abmelden'=>'Sign out','href="profil.html">Profil'=>'href="profil-en.html">Profile']); }
        $html=preg_replace('/<\/header>/', '</header>'.$bar, $html,1);
    }
    echo $html;
} catch (Throwable $error) { stop_request(503,'Die Anmeldung ist noch nicht verfügbar. Bitte versuche es später erneut.'); }
