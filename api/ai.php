<?php
declare(strict_types=1);
// PHP 8.1+, cURL. Deploy on a PHP host, not GitHub Pages.
// Secrets must be injected into PHP-FPM/Apache's environment, never committed.
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function respond(int $status, array $data): never {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowed = array_filter(array_map('trim', explode(',', getenv('AI_ALLOWED_ORIGINS') ?: '')));
if ($origin === '' || !in_array($origin, $allowed, true)) {
    respond(403, ['error' => 'origin_not_allowed']);
}
header('Access-Control-Allow-Origin: ' . $origin);
header('Vary: Origin');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
$method = $_SERVER['REQUEST_METHOD'] ?? '';
if ($method === 'OPTIONS') { http_response_code(204); exit; }
if ($method !== 'POST') { header('Allow: POST, OPTIONS'); respond(405, ['error' => 'method_not_allowed']); }
$key = getenv('OPENAI_API_KEY') ?: '';
$model = getenv('OPENAI_MODEL') ?: '';
$stateDir = realpath(getenv('AI_STATE_DIR') ?: '/path/that/must/not/exist');
$docRoot = realpath($_SERVER['DOCUMENT_ROOT'] ?? __DIR__);
if (getenv('AI_ENABLED') !== '1' || $key === '' || $model === '' || !function_exists('curl_init')
    || !$stateDir || !$docRoot || !is_writable($stateDir)
    || $stateDir === $docRoot || str_starts_with($stateDir, $docRoot . DIRECTORY_SEPARATOR)) {
    respond(503, ['error' => 'not_configured']);
}
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) {
    respond(400, ['error' => 'json_required']);
}
$raw = file_get_contents('php://input', false, null, 0, 30001);
if ($raw === false || strlen($raw) > 30000) { respond(413, ['error' => 'body_too_large']); }
try { $body = json_decode($raw, true, 16, JSON_THROW_ON_ERROR); }
catch (JsonException $e) { respond(400, ['error' => 'invalid_json']); }
$prompt = is_array($body) ? ($body['prompt'] ?? null) : null;
if (!is_string($prompt) || trim($prompt) === '' || !preg_match('//u', $prompt)) {
    respond(400, ['error' => 'invalid_prompt']);
}
preg_match_all('/./us', $prompt, $characters);
if (count($characters[0]) > 6000) { respond(413, ['error' => 'prompt_too_large']); }
// Atomic fixed limits for a small public pilot: 100 upstream calls/day,
// 10/IP/hour, at most 5 starts/minute globally. No prompts in this state.
// REMOTE_ADDR is intentional: never trust forwarded IP headers from arbitrary clients.
$fh = @fopen($stateDir . DIRECTORY_SEPARATOR . 'limits.json', 'c+');
if (!$fh || !flock($fh, LOCK_EX)) { respond(503, ['error' => 'limits_unavailable']); }
function unlockState($fh): void { flock($fh, LOCK_UN); fclose($fh); }
$existing = stream_get_contents($fh);
$state = $existing === '' ? [] : json_decode($existing, true);
if (!is_array($state)) { unlockState($fh); respond(503, ['error' => 'limits_invalid']); }
$now = time();
$day = gmdate('Y-m-d', $now);
if (($state['day'] ?? '') !== $day) { $state = ['day' => $day, 'total' => 0, 'minute' => 0, 'starts' => 0, 'clients' => []]; }
$minute = intdiv($now, 60);
if (($state['minute'] ?? 0) !== $minute) { $state['minute'] = $minute; $state['starts'] = 0; }
foreach ($state['clients'] as $id => $client) {
    if (($client['until'] ?? 0) <= $now) { unset($state['clients'][$id]); }
}
$clientId = hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? 'unknown', $key);
$client = $state['clients'][$clientId] ?? ['until' => $now + 3600, 'count' => 0];
if ($state['total'] >= 100 || $state['starts'] >= 5 || $client['count'] >= 10) {
    unlockState($fh); header('Retry-After: 60'); respond(429, ['error' => 'limit_reached']);
}
$client['count']++;
$state['clients'][$clientId] = $client;
$state['total']++; $state['starts']++;
$serialized = json_encode($state);
if ($serialized === false || !rewind($fh) || !ftruncate($fh, 0)
    || fwrite($fh, $serialized) !== strlen($serialized) || !fflush($fh)) {
    unlockState($fh); respond(503, ['error' => 'limits_write_failed']);
}
unlockState($fh);
$payload = json_encode([
    'model' => $model,
    'instructions' => 'Du bist der Assistent der Lernplattform KI START. Bearbeite den konkreten Auftrag des Nutzers, statt nur seinen Prompt zu bewerten. Antworte verständlich auf Deutsch, sofern keine andere Sprache verlangt wird. Frage bei entscheidenden fehlenden Informationen nach. Kennzeichne Unsicherheit. Behaupte keine aktuelle Recherche, wenn du keine durchgeführt hast. Erzeuge nur Text; behaupte nicht, Bilder erstellt oder Code ausgeführt zu haben.',
    'input' => trim($prompt),
    'max_output_tokens' => 1200,
    'store' => false
], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
$curl = curl_init('https://api.openai.com/v1/responses');
curl_setopt_array($curl, [
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $key, 'Content-Type: application/json'],
    CURLOPT_POSTFIELDS => $payload,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CONNECTTIMEOUT => 10,
    CURLOPT_TIMEOUT => 45,
    CURLOPT_FOLLOWLOCATION => false,
    CURLOPT_PROTOCOLS => CURLPROTO_HTTPS
]);
$rawResponse = curl_exec($curl);
$status = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
curl_close($curl);
if ($rawResponse === false || $status < 200 || $status >= 300) {
    respond($status === 429 ? 429 : 502, ['error' => 'provider_unavailable']);
}
$data = json_decode($rawResponse, true);
if (!is_array($data) || !in_array($data['status'] ?? '', ['completed', 'incomplete'], true)) {
    respond(502, ['error' => 'invalid_provider_response']);
}
$texts = [];
foreach ($data['output'] ?? [] as $item) {
    if (($item['type'] ?? '') !== 'message') { continue; }
    foreach ($item['content'] ?? [] as $part) {
        if (($part['type'] ?? '') === 'output_text' && is_string($part['text'] ?? null)) { $texts[] = $part['text']; }
        if (($part['type'] ?? '') === 'refusal' && is_string($part['refusal'] ?? null)) { $texts[] = $part['refusal']; }
    }
}
$answer = trim(implode("\n", $texts));
if ($answer === '') { respond(502, ['error' => 'empty_answer']); }
respond(200, ['answer' => $answer, 'incomplete' => ($data['status'] ?? '') === 'incomplete']);
