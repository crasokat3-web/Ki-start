<?php
declare(strict_types=1);

function auth_config(): array {
    // Optional: private/config.php (liegt außerhalb des Webroots); Umgebungsvariablen haben Vorrang.
    $file = __DIR__ . '/config.php';
    $local = is_file($file) ? (require $file) : [];
    $secret = getenv('KI_START_AUTH_SECRET') ?: ($local['secret'] ?? '');
    if (strlen($secret) < 32) { throw new RuntimeException('Auth secret missing'); }
    $directory = getenv('KI_START_DATA_DIR') ?: ($local['data_dir'] ?? dirname(__DIR__) . '/var');
    if (!is_dir($directory) && !mkdir($directory, 0700, true)) { throw new RuntimeException('Storage unavailable'); }
    $directory = realpath($directory);
    $root = !empty($_SERVER['DOCUMENT_ROOT']) ? realpath($_SERVER['DOCUMENT_ROOT']) : realpath(dirname(__DIR__) . '/public');
    if (!$directory || ($root && ($directory === $root || str_starts_with($directory, $root . DIRECTORY_SEPARATOR)))) {
        throw new RuntimeException('Storage must be outside public root');
    }
    // Ohne KI_START_DB_DSN bleibt SQLite im Datenverzeichnis aktiv. Mit DSN (z. B. mysql:host=localhost;dbname=...;charset=utf8mb4) wird MySQL/MariaDB genutzt.
    $db = [
        'dsn'  => getenv('KI_START_DB_DSN')  ?: ($local['db']['dsn']  ?? ''),
        'user' => getenv('KI_START_DB_USER') ?: ($local['db']['user'] ?? ''),
        'pass' => getenv('KI_START_DB_PASS') ?: ($local['db']['pass'] ?? ''),
    ];
    return ['secret' => $secret, 'directory' => $directory, 'http' => getenv('KI_START_DEV_HTTP') === '1', 'db' => $db];
}

function auth_is_mysql(PDO $db): bool { return $db->getAttribute(PDO::ATTR_DRIVER_NAME) === 'mysql'; }

function auth_db_mysql(array $config): PDO {
    $db = new PDO($config['db']['dsn'], $config['db']['user'], $config['db']['pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    $table = ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin';
    $db->exec('CREATE TABLE IF NOT EXISTS users (id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, email VARCHAR(254) NOT NULL, password_hash VARCHAR(255) NOT NULL, active TINYINT NOT NULL DEFAULT 1, display_name VARCHAR(400) NOT NULL DEFAULT \'\', created_at BIGINT NOT NULL DEFAULT 0, UNIQUE KEY users_email (email))' . $table);
    $db->exec('CREATE TABLE IF NOT EXISTS limits (`key` VARCHAR(190) NOT NULL PRIMARY KEY, `count` INT NOT NULL, expires BIGINT NOT NULL)' . $table);
    $db->exec('CREATE TABLE IF NOT EXISTS settings (`key` VARCHAR(64) NOT NULL PRIMARY KEY, `value` TEXT NOT NULL)' . $table);
    auth_profile_table($db);
    $dummy = $db->query("SELECT `value` FROM settings WHERE `key`='dummy'")->fetchColumn();
    if (!$dummy) {
        $query = $db->prepare("INSERT IGNORE INTO settings(`key`,`value`) VALUES ('dummy',?)");
        $query->execute([password_hash(bin2hex(random_bytes(24)), PASSWORD_DEFAULT)]);
    }
    return $db;
}

function auth_profile_table(PDO $db): void {
    $mysql = auth_is_mysql($db);
    $text = fn(int $n) => $mysql ? "VARCHAR($n) NOT NULL DEFAULT ''" : "TEXT NOT NULL DEFAULT ''";
    $db->exec('CREATE TABLE IF NOT EXISTS user_profiles (user_id ' . ($mysql ? 'INT UNSIGNED' : 'INTEGER') . ' NOT NULL PRIMARY KEY, first_name ' . $text(400) . ', last_name ' . $text(400)
        . ', phone ' . $text(160) . ', street ' . $text(600) . ', zip ' . $text(80) . ', city ' . $text(400) . ', country ' . $text(400) . ', level ' . $text(20)
        . ', field ' . $text(400) . ', goal ' . $text(2000) . ', updated_at ' . ($mysql ? 'BIGINT' : 'INTEGER') . ' NOT NULL DEFAULT 0)' . ($mysql ? ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin' : ''));
}

function auth_db(array $config): PDO {
    if ($config['db']['dsn'] !== '') { return auth_db_mysql($config); }
    $db = new PDO('sqlite:' . $config['directory'] . '/users.sqlite', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    $db->exec('PRAGMA busy_timeout=5000');
    $db->exec('CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1)');
    // Migrate existing operator-created accounts without replacing their data.
    $columns = $db->query('PRAGMA table_info(users)')->fetchAll(PDO::FETCH_COLUMN, 1);
    if (!in_array('display_name', $columns, true)) { $db->exec("ALTER TABLE users ADD COLUMN display_name TEXT NOT NULL DEFAULT ''"); }
    if (!in_array('created_at', $columns, true)) { $db->exec('ALTER TABLE users ADD COLUMN created_at INTEGER NOT NULL DEFAULT 0'); }
    $db->exec('CREATE TABLE IF NOT EXISTS limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL)');
    $db->exec('CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
    auth_profile_table($db);
    $dummy = $db->query("SELECT `value` FROM settings WHERE `key`='dummy'")->fetchColumn();
    if (!$dummy) {
        $query = $db->prepare("INSERT OR IGNORE INTO settings(key,value) VALUES ('dummy',?)");
        $query->execute([password_hash(bin2hex(random_bytes(24)), PASSWORD_DEFAULT)]);
    }
    @chmod($config['directory'] . '/users.sqlite', 0600);
    return $db;
}

function auth_start(array $config): void {
    if (!$config['http'] && ($_SERVER['HTTPS'] ?? '') !== 'on') { throw new RuntimeException('HTTPS required'); }
    $sessions = $config['directory'] . '/sessions';
    if (!is_dir($sessions) && !mkdir($sessions, 0700)) { throw new RuntimeException('Sessions unavailable'); }
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.use_trans_sid', '0');
    session_save_path($sessions);
    session_name('ki_start_session');
    session_set_cookie_params(['lifetime'=>0,'path'=>'/','secure'=>!$config['http'],'httponly'=>true,'samesite'=>'Lax']);
    if (!session_start()) { throw new RuntimeException('Session unavailable'); }
    $now = time();
    if (isset($_SESSION['user']) && ($now - ($_SESSION['last'] ?? 0) > 1800 || $now - ($_SESSION['created'] ?? 0) > 43200)) {
        $_SESSION = [];
        session_regenerate_id(true);
    }
    $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
}

function auth_user(PDO $db): ?array {
    if (!isset($_SESSION['user'])) { return null; }
    $query = $db->prepare('SELECT id,email,display_name FROM users WHERE id=? AND active=1');
    $query->execute([$_SESSION['user']]);
    $user = $query->fetch(PDO::FETCH_ASSOC);
    if (!$user) { $_SESSION = ['csrf'=>bin2hex(random_bytes(32))]; return null; }
    $_SESSION['last'] = time();
    return $user;
}

function auth_csrf(): bool {
    $token = $_POST['csrf'] ?? null;
    return is_string($token) && strlen($token) === 64 && hash_equals($_SESSION['csrf'], $token);
}

function auth_limit(PDO $db, array $config, string $email, bool $registration = false): bool {
    $prefix = $registration ? "register:" : "login:";
    $keys = [
        $prefix . 'ip:' . hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? 'unknown', $config['secret']) => ($registration ? 5 : 20),
        $prefix . 'email:' . hash_hmac('sha256', $email, $config['secret']) => ($registration ? 3 : 8)
    ];
    $now = time();
    $mysql = auth_is_mysql($db);
    if ($mysql) { $db->beginTransaction(); } else { $db->exec('BEGIN IMMEDIATE'); }
    $end = fn(bool $commit) => $mysql ? ($commit ? $db->commit() : ($db->inTransaction() ? $db->rollBack() : null)) : $db->exec($commit ? 'COMMIT' : 'ROLLBACK');
    try {
        $db->prepare('DELETE FROM limits WHERE expires<=?')->execute([$now]);
        foreach ($keys as $key => $maximum) {
            $query = $db->prepare('SELECT `count` FROM limits WHERE `key`=?' . ($mysql ? ' FOR UPDATE' : '')); $query->execute([$key]);
            if ((int)$query->fetchColumn() >= $maximum) { $end(false); return false; }
        }
        foreach ($keys as $key => $maximum) {
            $query = $db->prepare('INSERT INTO limits(`key`,`count`,expires) VALUES (?,1,?) ' . ($mysql ? 'ON DUPLICATE KEY UPDATE `count`=`count`+1' : 'ON CONFLICT(`key`) DO UPDATE SET count=count+1'));
            $query->execute([$key, $now + 900]);
        }
        $end(true); return true;
    } catch (Throwable $error) { $end(false); throw $error; }
}

function auth_login(PDO $db, string $email, string $password): bool {
    $query = $db->prepare('SELECT id,password_hash,active FROM users WHERE email=?');
    $query->execute([$email]); $user = $query->fetch(PDO::FETCH_ASSOC);
    $hash = $user['password_hash'] ?? $db->query("SELECT `value` FROM settings WHERE `key`='dummy'")->fetchColumn();
    $valid = password_verify($password, $hash);
    if (!$valid || !$user || !(int)$user['active']) { return false; }
    session_regenerate_id(true);
    $_SESSION = ['user'=>(int)$user['id'],'created'=>time(),'last'=>time(),'csrf'=>bin2hex(random_bytes(32))];
    if (password_needs_rehash($hash, PASSWORD_DEFAULT)) {
        $db->prepare('UPDATE users SET password_hash=? WHERE id=?')->execute([password_hash($password,PASSWORD_DEFAULT),$user['id']]);
    }
    return true;
}

function auth_create_user(PDO $db, string $email, string $password, string $name = ""): void {
    $email = strtolower(trim($email));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email)>254 || !preg_match('//u',$password)
        || str_contains($password, chr(0)) || preg_match_all('/./us',$password)<12 || strlen($password)>72) { throw new InvalidArgumentException('Invalid email or password length'); }
    $db->prepare('INSERT INTO users(email,password_hash,display_name,created_at) VALUES (?,?,?,?)')->execute([$email,password_hash($password,PASSWORD_DEFAULT),$name,time()]);
}

function auth_registration_valid(string $name, string $email, string $password, string $confirmation): bool {
    return $name !== '' && preg_match('//u', $name) === 1 && !preg_match('/[\x00-\x1F\x7F]/u', $name)
        && preg_match_all('/./us', $name) <= 100
        && filter_var($email, FILTER_VALIDATE_EMAIL) !== false && strlen($email) <= 254
        && preg_match('//u', $password) === 1 && preg_match_all('/./us', $password) >= 12
        && !str_contains($password, chr(0)) && strlen($password) <= 72 && $password === $confirmation;
}

function auth_escape(string $value): string { return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
