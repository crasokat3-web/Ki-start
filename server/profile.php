<?php
declare(strict_types=1);

const PROFILE_LEVELS = ['', 'einsteiger', 'fortgeschritten', 'profi'];

function profile_t(bool $en): array {
    return $en ? [
        'saved'=>'Your changes have been saved.', 'email_saved'=>'Your email address has been changed.', 'password_saved'=>'Your password has been changed.',
        'invalid'=>'Please check your entries. Some values are too long or contain invalid characters.',
        'wrong_password'=>'The current password is incorrect.', 'limited'=>'Too many attempts. Please try again later.',
        'email_invalid'=>'This email address cannot be used.', 'password_invalid'=>'The new passwords must match and contain at least 12 characters (at most 72 UTF-8 bytes).',
        'delete_confirm'=>'Please confirm that you want to delete your account.',
        'h_person'=>'Personal details', 'first'=>'First name', 'last'=>'Last name', 'display'=>'Display name', 'display_help'=>'Shown in your learning area.',
        'h_contact'=>'Contact', 'phone'=>'Phone', 'street'=>'Street and number', 'zip'=>'Postcode', 'city'=>'City', 'country'=>'Country',
        'h_learn'=>'Learning profile', 'level'=>'Experience with AI', 'level_none'=>'No answer', 'einsteiger'=>'Beginner', 'fortgeschritten'=>'Some experience', 'profi'=>'Advanced',
        'field'=>'Job or field', 'goal'=>'What do you want to learn?', 'optional'=>'All details are optional.', 'save'=>'Save',
        'h_account'=>'Account', 'email'=>'Email address', 'new_email'=>'New email address', 'current_pw'=>'Current password', 'change_email'=>'Change email address',
        'new_pw'=>'New password', 'confirm_pw'=>'Confirm new password', 'pw_help'=>'At least 12 characters, at most 72 UTF-8 bytes.', 'change_pw'=>'Change password',
        'h_delete'=>'Delete account', 'delete_text'=>'This permanently deletes your account and all profile details. It cannot be undone.',
        'delete_check'=>'Yes, delete my account permanently.', 'delete'=>'Delete account',
    ] : [
        'saved'=>'Deine Änderungen wurden gespeichert.', 'email_saved'=>'Deine E-Mail-Adresse wurde geändert.', 'password_saved'=>'Dein Passwort wurde geändert.',
        'invalid'=>'Bitte prüfe deine Angaben. Einige Werte sind zu lang oder enthalten ungültige Zeichen.',
        'wrong_password'=>'Das aktuelle Passwort ist nicht korrekt.', 'limited'=>'Zu viele Versuche. Bitte versuche es später erneut.',
        'email_invalid'=>'Diese E-Mail-Adresse kann nicht verwendet werden.', 'password_invalid'=>'Die neuen Passwörter müssen übereinstimmen und mindestens 12 Zeichen haben (höchstens 72 UTF-8-Bytes).',
        'delete_confirm'=>'Bitte bestätige, dass du dein Konto löschen willst.',
        'h_person'=>'Persönliche Angaben', 'first'=>'Vorname', 'last'=>'Nachname', 'display'=>'Anzeigename', 'display_help'=>'Wird in deinem Lernbereich angezeigt.',
        'h_contact'=>'Kontakt', 'phone'=>'Telefon', 'street'=>'Straße und Hausnummer', 'zip'=>'PLZ', 'city'=>'Ort', 'country'=>'Land',
        'h_learn'=>'Lernprofil', 'level'=>'Erfahrung mit KI', 'level_none'=>'Keine Angabe', 'einsteiger'=>'Einsteiger', 'fortgeschritten'=>'Schon etwas Erfahrung', 'profi'=>'Fortgeschritten',
        'field'=>'Beruf oder Bereich', 'goal'=>'Was möchtest du lernen?', 'optional'=>'Alle Angaben sind freiwillig.', 'save'=>'Speichern',
        'h_account'=>'Konto', 'email'=>'E-Mail-Adresse', 'new_email'=>'Neue E-Mail-Adresse', 'current_pw'=>'Aktuelles Passwort', 'change_email'=>'E-Mail-Adresse ändern',
        'new_pw'=>'Neues Passwort', 'confirm_pw'=>'Neues Passwort bestätigen', 'pw_help'=>'Mindestens 12 Zeichen, höchstens 72 UTF-8-Bytes.', 'change_pw'=>'Passwort ändern',
        'h_delete'=>'Konto löschen', 'delete_text'=>'Dein Konto und alle Profilangaben werden dauerhaft gelöscht. Das lässt sich nicht rückgängig machen.',
        'delete_check'=>'Ja, mein Konto dauerhaft löschen.', 'delete'=>'Konto löschen',
    ];
}

function profile_load(PDO $db, int $id): array {
    $q = $db->prepare('SELECT u.email, u.display_name, p.first_name, p.last_name, p.phone, p.street, p.zip, p.city, p.country, p.level, p.field, p.goal
        FROM users u LEFT JOIN user_profiles p ON p.user_id=u.id WHERE u.id=?');
    $q->execute([$id]);
    $row = $q->fetch(PDO::FETCH_ASSOC) ?: [];
    return array_map(fn($v) => (string)($v ?? ''), $row);
}

function profile_text_ok(string $v, int $max): bool {
    return preg_match('//u', $v) === 1 && preg_match('/[\x00-\x1F\x7F]/u', $v) !== 1 && preg_match_all('/./us', $v) <= $max;
}

function profile_post(string $key): string {
    return is_string($_POST[$key] ?? null) ? trim($_POST[$key]) : '';
}

function profile_password_check(PDO $db, array $config, array $user): int {
    if (!auth_limit($db, $config, (string)$user['email'])) { return -1; }
    $q = $db->prepare('SELECT password_hash FROM users WHERE id=?');
    $q->execute([$user['id']]);
    $hash = (string)$q->fetchColumn();
    $pw = is_string($_POST['current_password'] ?? null) ? $_POST['current_password'] : '';
    return ($hash !== '' && strlen($pw) <= 72 && password_verify($pw, $hash)) ? 1 : 0;
}

/** Verarbeitet POST /profile. Gibt ['status'=>int,'message'=>string] zurück oder ['redirect'=>pfad]. */
function profile_handle(PDO $db, array $config, array $user, bool $en): array {
    $t = profile_t($en);
    $page = $en ? '/profil-en.html' : '/profil.html';
    $fail = fn(int $status, string $key) => ['status'=>$status, 'message'=>$t[$key]];
    $action = profile_post('action');
    $id = (int)$user['id'];

    if ($action === 'save') {
        $limits = ['display_name'=>100, 'first_name'=>100, 'last_name'=>100, 'phone'=>40, 'street'=>150, 'zip'=>20, 'city'=>100, 'country'=>100, 'field'=>100, 'goal'=>500];
        $v = [];
        foreach ($limits as $key => $max) {
            $v[$key] = profile_post($key);
            if (!profile_text_ok($v[$key], $max)) { return $fail(422, 'invalid'); }
        }
        $v['level'] = profile_post('level');
        if (!in_array($v['level'], PROFILE_LEVELS, true) || preg_match('/^[0-9 +()\/.-]*$/', $v['phone']) !== 1) { return $fail(422, 'invalid'); }
        $db->beginTransaction();
        $db->prepare('UPDATE users SET display_name=? WHERE id=?')->execute([$v['display_name'], $id]);
        $cols = ['first_name','last_name','phone','street','zip','city','country','level','field','goal','updated_at'];
        $vals = [$v['first_name'], $v['last_name'], $v['phone'], $v['street'], $v['zip'], $v['city'], $v['country'], $v['level'], $v['field'], $v['goal'], time()];
        $mysql = auth_is_mysql($db);
        $set = implode(', ', array_map(fn($c) => $mysql ? "$c=VALUES($c)" : "$c=excluded.$c", $cols));
        $db->prepare('INSERT INTO user_profiles(user_id,' . implode(',', $cols) . ') VALUES (?' . str_repeat(',?', count($cols)) . ') '
            . ($mysql ? 'ON DUPLICATE KEY UPDATE ' : 'ON CONFLICT(user_id) DO UPDATE SET ') . $set)->execute(array_merge([$id], $vals));
        $db->commit();
        $_SESSION['profile_notice'] = 'saved';
        return ['redirect'=>$page];
    }

    if (!in_array($action, ['email', 'password', 'delete'], true)) { return $fail(422, 'invalid'); }

    // Eingaben prüfen, bevor das Passwort geprüft wird
    $newEmail = strtolower(profile_post('new_email'));
    $newPw = is_string($_POST['new_password'] ?? null) ? $_POST['new_password'] : '';
    $confirm = is_string($_POST['new_password_confirm'] ?? null) ? $_POST['new_password_confirm'] : '';
    if ($action === 'email' && (!filter_var($newEmail, FILTER_VALIDATE_EMAIL) || strlen($newEmail) > 254)) { return $fail(422, 'email_invalid'); }
    if ($action === 'password' && (preg_match('//u', $newPw) !== 1 || preg_match_all('/./us', $newPw) < 12 || strlen($newPw) > 72 || str_contains($newPw, chr(0)) || $newPw !== $confirm)) { return $fail(422, 'password_invalid'); }
    if ($action === 'delete' && ($_POST['confirm_delete'] ?? '') !== '1') { return $fail(422, 'delete_confirm'); }

    $check = profile_password_check($db, $config, $user);
    if ($check === -1) { header('Retry-After: 900'); return $fail(429, 'limited'); }
    if ($check === 0) { return $fail(403, 'wrong_password'); }

    if ($action === 'email') {
        try { $db->prepare('UPDATE users SET email=? WHERE id=?')->execute([$newEmail, $id]); }
        catch (PDOException $e) { if ($e->getCode() !== '23000') { throw $e; } return $fail(422, 'email_invalid'); }
        $_SESSION['profile_notice'] = 'email_saved';
        return ['redirect'=>$page];
    }
    if ($action === 'password') {
        $db->prepare('UPDATE users SET password_hash=? WHERE id=?')->execute([password_hash($newPw, PASSWORD_DEFAULT), $id]);
        session_regenerate_id(true);
        $_SESSION['profile_notice'] = 'password_saved';
        return ['redirect'=>$page];
    }
    // delete
    $db->beginTransaction();
    $db->prepare('DELETE FROM user_profiles WHERE user_id=?')->execute([$id]);
    $db->prepare('DELETE FROM users WHERE id=?')->execute([$id]);
    $db->commit();
    $_SESSION = [];
    session_destroy();
    setcookie(session_name(), '', ['expires'=>time()-3600, 'path'=>'/', 'secure'=>!$config['http'], 'httponly'=>true, 'samesite'=>'Lax']);
    return ['redirect'=>$en ? '/index-en.html' : '/index.html'];
}

function profile_render(PDO $db, array $user, bool $en, string $message, string $csrf): string {
    $t = profile_t($en);
    $x = $en ? [
        'person_d'=>'How we address you.', 'contact_d'=>'Optional. For questions and future invoices.', 'learn_d'=>'Optional. Helps us see what interests you.',
        'profile'=>'Profile', 'security'=>'Account and security', 'security_d'=>'Sign-in details and account management.',
        'email_d'=>'Used to sign in.', 'pw'=>'Password', 'pw_d'=>'Change it regularly and use it only here.', 'del_d'=>'Permanently remove your account and all details.',
        'change'=>'Change', 'cancel'=>'Close', 'nameless'=>'Your profile',
    ] : [
        'person_d'=>'So sprechen wir dich an.', 'contact_d'=>'Freiwillig. Für Rückfragen und spätere Rechnungen.', 'learn_d'=>'Freiwillig. Hilft uns einzuschätzen, was dich interessiert.',
        'profile'=>'Profil', 'security'=>'Konto und Sicherheit', 'security_d'=>'Anmeldedaten und Kontoverwaltung.',
        'email_d'=>'Damit meldest du dich an.', 'pw'=>'Passwort', 'pw_d'=>'Ändere es regelmäßig und nutze es nur hier.', 'del_d'=>'Konto und alle Angaben dauerhaft entfernen.',
        'change'=>'Ändern', 'cancel'=>'Schließen', 'nameless'=>'Dein Profil',
    ];
    $d = profile_load($db, (int)$user['id']);
    $e = 'auth_escape';
    $lang = $en ? 'en' : 'de';
    $hidden = fn(string $action) => '<input type="hidden" name="ui_lang" value="'.$lang.'"><input type="hidden" name="csrf" value="'.$csrf.'"><input type="hidden" name="action" value="'.$action.'">';
    $field = fn(string $name, string $label, string $max, string $type = 'text', string $extra = '', string $cls = '') =>
        '<label class="pf '.$cls.'" for="f-'.$name.'"><span>'.$label.'</span><input id="f-'.$name.'" name="'.$name.'" type="'.$type.'" maxlength="'.$max.'" value="'.$e($d[$name] ?? '').'" '.$extra.'></label>';
    $section = fn(string $id, string $title, string $desc, string $body) =>
        '<section class="p-sec" aria-labelledby="h-'.$id.'"><div class="p-head"><h3 id="h-'.$id.'">'.$title.'</h3><p>'.$desc.'</p></div><div class="p-body">'.$body.'</div></section>';
    $row = fn(string $id, string $title, string $desc, string $value, string $form, string $btn, string $cls = '') =>
        '<details class="p-row '.$cls.'" id="r-'.$id.'"><summary><span class="p-rt"><strong>'.$title.'</strong><span>'.($value !== '' ? $value : $desc).'</span></span><span class="p-rb">'.$btn.'</span></summary><div class="p-rf">'.$form.'</div></details>';
    $pwField = '<label class="pf" for="cp-%1$s"><span>'.$t['current_pw'].'</span><input id="cp-%1$s" name="current_password" type="password" autocomplete="current-password" required maxlength="72"></label>';

    $notice = '';
    if (!empty($_SESSION['profile_notice'])) {
        $notice = '<p role="status" class="profile-note">'.$e($t[$_SESSION['profile_notice']] ?? '').'</p>';
        unset($_SESSION['profile_notice']);
    }
    if ($message !== '') { $notice .= '<p role="alert">'.$e($message).'</p>'; }

    $label = $d['display_name'] !== '' ? $d['display_name'] : trim($d['first_name'].' '.$d['last_name']);
    $initial = mb_strtoupper(mb_substr($label !== '' ? $label : $d['email'], 0, 1, 'UTF-8'), 'UTF-8');
    $out = '<div class="p-id"><span class="p-avatar" aria-hidden="true">'.$e($initial).'</span><div><strong>'.$e($label !== '' ? $label : $x['nameless']).'</strong><span>'.$e($d['email']).'</span></div></div>'.$notice;

    $opts = '';
    foreach (PROFILE_LEVELS as $lv) {
        $opts .= '<option value="'.$lv.'"'.($d['level'] === $lv ? ' selected' : '').'>'.$e($lv === '' ? $t['level_none'] : $t[$lv]).'</option>';
    }
    $out .= '<form method="post" action="/profile" class="p-card" aria-label="'.$x['profile'].'">'.$hidden('save');
    $out .= $section('person', $t['h_person'], $x['person_d'],
        '<div class="p-grid">'.$field('first_name', $t['first'], '100', 'text', 'autocomplete="given-name"').$field('last_name', $t['last'], '100', 'text', 'autocomplete="family-name"')
        .$field('display_name', $t['display'], '100', 'text', '', 'wide').'</div><p class="profile-help">'.$t['display_help'].'</p>');
    $out .= $section('contact', $t['h_contact'], $x['contact_d'],
        '<div class="p-grid">'.$field('phone', $t['phone'], '40', 'tel', 'autocomplete="tel"', 'wide').$field('street', $t['street'], '150', 'text', 'autocomplete="street-address"', 'wide')
        .$field('zip', $t['zip'], '20', 'text', 'autocomplete="postal-code"').$field('city', $t['city'], '100', 'text', 'autocomplete="address-level2"')
        .$field('country', $t['country'], '100', 'text', 'autocomplete="country-name"', 'wide').'</div>');
    $out .= $section('learn', $t['h_learn'], $x['learn_d'],
        '<div class="p-grid"><label class="pf wide" for="f-level"><span>'.$t['level'].'</span><select id="f-level" name="level">'.$opts.'</select></label>'
        .$field('field', $t['field'], '100', 'text', '', 'wide')
        .'<label class="pf wide" for="f-goal"><span>'.$t['goal'].'</span><textarea id="f-goal" name="goal" rows="3" maxlength="500">'.$e($d['goal']).'</textarea></label></div>');
    $out .= '<div class="p-save"><button class="mainbutton" type="submit">'.$t['save'].'</button></div></form>';

    $emailForm = '<form method="post" action="/profile">'.$hidden('email')
        .'<label class="pf" for="f-new_email"><span>'.$t['new_email'].'</span><input id="f-new_email" name="new_email" type="email" required maxlength="254" autocomplete="off"></label>'
        .sprintf($pwField, 'email').'<button class="mainbutton" type="submit">'.$t['change_email'].'</button></form>';
    $pwForm = '<form method="post" action="/profile">'.$hidden('password').sprintf($pwField, 'pw')
        .'<label class="pf" for="f-new_password"><span>'.$t['new_pw'].'</span><input id="f-new_password" name="new_password" type="password" required minlength="12" maxlength="72" autocomplete="new-password"></label>'
        .'<label class="pf" for="f-new_password_confirm"><span>'.$t['confirm_pw'].'</span><input id="f-new_password_confirm" name="new_password_confirm" type="password" required minlength="12" maxlength="72" autocomplete="new-password"></label>'
        .'<p class="profile-help">'.$t['pw_help'].'</p><button class="mainbutton" type="submit">'.$t['change_pw'].'</button></form>';
    $delForm = '<form method="post" action="/profile">'.$hidden('delete').'<p>'.$t['delete_text'].'</p>'.sprintf($pwField, 'del')
        .'<label class="profile-check" for="f-confirm_delete"><input id="f-confirm_delete" name="confirm_delete" type="checkbox" value="1" required><span>'.$t['delete_check'].'</span></label>'
        .'<button class="mainbutton profile-delete" type="submit">'.$t['delete'].'</button></form>';
    $out .= '<div class="p-card p-account"><div class="p-accounthead"><h3>'.$x['security'].'</h3><p>'.$x['security_d'].'</p></div>'
        .$row('email', $t['email'], $x['email_d'], $e($d['email']), $emailForm, $x['change'])
        .$row('pw', $x['pw'], $x['pw_d'], '', $pwForm, $x['change'])
        .$row('del', $t['h_delete'], $x['del_d'], '', $delForm, $t['h_delete'], 'p-danger').'</div>';
    return $out;
}
