<?php

declare(strict_types=1);

const SERVICES = [
    'general-dentistry', 'oral-maxillofacial-surgery', 'orthodontics', 'prosthodontics-implants',
    'restorative-dental-care', 'general-dental-consultations', 'dental-examinations',
    'preventive-dental-care', 'professional-teeth-cleaning', 'root-canal-pulp', 'dental-implants',
    'dental-imaging', 'periodontal-treatment',
];

const DOCTORS = [
    'no-preference', 'dr-b-barnabee', 'dr-ernest-hagenimana',
    'dr-uwiringirwa-bwiza-vanessa', 'umutesi-emelyne',
];

function environment(string $name): string
{
    $value = getenv($name);
    return $value === false ? '' : trim($value);
}

function respond(int $status, array $data): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function isLocalHost(string $host): bool
{
    return in_array(strtolower($host), ['localhost', '127.0.0.1', '[::1]', '::1'], true);
}

function configured(): bool
{
    $api = environment('NORA_APPOINTMENT_API_URL');
    $scheme = strtolower((string) parse_url($api, PHP_URL_SCHEME));
    $host = (string) parse_url($api, PHP_URL_HOST);
    $version = environment('NORA_PRIVACY_VERSION') ?: '1';
    $approval = environment('NORA_PRIVACY_APPROVED');
    $privacyApproved = $approval === 'true' || ($approval === '' && $version === '1');

    return $api !== '' && environment('NORA_APPOINTMENT_API_TOKEN') !== ''
        && $privacyApproved
        && ($scheme === 'https' || ($scheme === 'http' && isLocalHost($host)));
}

function value(array $data, string $key, int $maximum): string
{
    $value = $data[$key] ?? '';
    if (!is_string($value) || strlen($value) > $maximum * 4) {
        return '';
    }

    $value = trim($value);
    return mb_strlen($value, 'UTF-8') <= $maximum ? $value : '';
}

function contact(array $data): array
{
    $text = value($data, 'contact', 120);
    if ($text !== '' && filter_var($text, FILTER_VALIDATE_EMAIL)) {
        return ['contact_email' => $text];
    }

    if ($text !== '' && preg_match('/^\+?[0-9 ()-]+$/D', $text)) {
        $digits = preg_replace('/[^0-9]/', '', $text);
        if (strlen($digits) >= 7 && strlen($digits) <= 15) {
            return ['contact_phone' => $text];
        }
    }

    return [];
}

function upstream(array $payload, string $key): array
{
    $handle = curl_init(environment('NORA_APPOINTMENT_API_URL'));
    if ($handle === false) {
        return ['status' => 0, 'body' => ''];
    }

    $body = '';
    curl_setopt_array($handle, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE),
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Accept: application/json',
            'Authorization: ' . (environment('NORA_APPOINTMENT_AUTH_SCHEME') ?: 'Bearer') . ' ' . environment('NORA_APPOINTMENT_API_TOKEN'),
            'Idempotency-Key: ' . $key,
        ],
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 10,
        CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_PROTOCOLS => CURLPROTO_HTTP | CURLPROTO_HTTPS,
        CURLOPT_REDIR_PROTOCOLS => CURLPROTO_HTTPS,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_WRITEFUNCTION => static function ($handle, string $chunk) use (&$body): int {
            if (strlen($body) + strlen($chunk) > 65536) {
                return 0;
            }
            $body .= $chunk;
            return strlen($chunk);
        },
    ]);

    $success = curl_exec($handle);
    $status = (int) curl_getinfo($handle, CURLINFO_RESPONSE_CODE);
    if (!$success) {
        error_log('Appointment upstream request failed: ' . curl_errno($handle));
    }
    curl_close($handle);

    return ['status' => $success ? $status : 0, 'body' => $body];
}

date_default_timezone_set('Africa/Kigali');
header('X-Content-Type-Options: nosniff');

$method = $_SERVER['REQUEST_METHOD'] ?? '';
if (!in_array($method, ['GET', 'POST'], true)) {
    header('Allow: GET, POST');
    respond(405, ['error' => 'Method not allowed.']);
}

$requestHost = strtolower((string) parse_url('http://' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST));
if (environment('NORA_REQUIRE_HTTPS') !== 'false' && !isLocalHost($requestHost)
    && ($_SERVER['HTTPS'] ?? 'off') === 'off' && ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') !== 'https') {
    respond(403, ['error' => 'Please use the secure clinic website.']);
}

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
    $originHost = parse_url($origin, PHP_URL_HOST);
    $originPort = parse_url($origin, PHP_URL_PORT);
    $host = $_SERVER['HTTP_HOST'] ?? '';
    $expectedHost = parse_url('http://' . $host, PHP_URL_HOST);
    $expectedPort = parse_url('http://' . $host, PHP_URL_PORT);
    if (!$originHost || strcasecmp($originHost, $expectedHost ?? '') !== 0 || $originPort !== $expectedPort) {
        respond(403, ['error' => 'This request is not allowed.']);
    }
}

$secure = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'
    || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $secure, 'httponly' => true, 'samesite' => 'Lax']);
session_start();
$_SESSION['csrf'] ??= bin2hex(random_bytes(32));
$noticeVersion = environment('NORA_PRIVACY_VERSION') ?: '1';

if ($method === 'GET') {
    respond(200, ['csrfToken' => $_SESSION['csrf'], 'enabled' => configured(), 'privacyVersion' => $noticeVersion]);
}

$contentType = $_SERVER['CONTENT_TYPE'] ?? $_SERVER['HTTP_CONTENT_TYPE'] ?? '';
if ($contentType !== '' && stripos($contentType, 'application/json') !== 0) {
    respond(415, ['error' => 'Please submit the form using the clinic website.']);
}

if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 8192) {
    respond(413, ['error' => 'The request is too large.']);
}

$raw = file_get_contents('php://input', false, null, 0, 8193);
$data = $raw === false ? null : json_decode($raw, true);
if (!is_array($data) || strlen($raw) > 8192) {
    respond(400, ['error' => 'The request could not be read.']);
}

$token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
if (!is_string($token) || !hash_equals($_SESSION['csrf'], $token)) {
    respond(403, ['error' => 'Please reload the page and try again.']);
}

if (!configured()) {
    respond(503, ['error' => 'Online requests are temporarily unavailable. Please call or email the clinic.']);
}

if (value($data, 'website', 200) !== '') {
    respond(400, ['error' => 'The request could not be accepted. Please call or email the clinic.']);
}

$now = time();
$_SESSION['attempts'] = array_values(array_filter($_SESSION['attempts'] ?? [], static fn ($time) => $time > $now - 900));
if (count($_SESSION['attempts']) >= 5) {
    respond(429, ['error' => 'Too many requests. Please wait 15 minutes or call the clinic.']);
}
$_SESSION['attempts'][] = $now;

$name = value($data, 'name', 100);
$contact = contact($data);
$service = value($data, 'service', 60);
$doctor = value($data, 'doctor', 60);
$date = value($data, 'preferredDate', 10);
$time = value($data, 'preferredTime', 5);
$note = value($data, 'note', 300);
$errors = [];

if ($name === '') {
    $errors['name'] = 'Enter your name (up to 100 characters).';
}
if (!$contact) {
    $errors['contact'] = 'Enter a valid email or phone number.';
}
if (!in_array($service, SERVICES, true)) {
    $errors['service'] = 'Choose a listed department or service.';
}
if ($doctor !== '' && !in_array($doctor, DOCTORS, true)) {
    $errors['doctor'] = 'Choose a listed doctor or no preference.';
}
$parsedDate = DateTimeImmutable::createFromFormat('!Y-m-d', $date);
if (!$parsedDate || $parsedDate->format('Y-m-d') !== $date || $date < date('Y-m-d')) {
    $errors['preferredDate'] = 'Choose today or a future date.';
}
if (!preg_match('/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/D', $time)) {
    $errors['preferredTime'] = 'Choose a valid preferred time.';
}
if ($date === date('Y-m-d') && preg_match('/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/D', $time) && $time < date('H:i')) {
    $errors['preferredTime'] = 'Choose a time later today or select another date.';
}
if (isset($data['note']) && (!is_string($data['note']) || mb_strlen(trim($data['note']), 'UTF-8') > 300)) {
    $errors['note'] = 'Keep the scheduling note to 300 characters or fewer.';
}
if (($data['privacyAccepted'] ?? false) !== true || ($data['privacyVersion'] ?? '') !== $noticeVersion) {
    $errors['privacyAccepted'] = 'Please review and accept the current privacy notice.';
}
if ($errors) {
    respond(422, ['error' => 'Please check the highlighted fields.', 'fields' => $errors]);
}

$payload = array_merge([
    'name' => $name,
    'service_id' => $service,
    'preferred_doctor' => $doctor === '' || $doctor === 'no-preference' ? null : $doctor,
    'preferred_date' => $date,
    'preferred_time' => $time,
    'note' => $note,
], $contact);
$hash = hash('sha256', json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE));
if (($_SESSION['payload_hash'] ?? '') !== $hash) {
    $_SESSION['payload_hash'] = $hash;
    $_SESSION['request_key'] = bin2hex(random_bytes(16));
    unset($_SESSION['completed']);
}
if (isset($_SESSION['completed'])) {
    respond(200, $_SESSION['completed']);
}
$payload['consent'] = ['notice_version' => $noticeVersion, 'accepted_at' => gmdate('c')];
$result = upstream($payload, $_SESSION['request_key']);

if ($result['status'] < 200 || $result['status'] >= 300) {
    error_log('Appointment upstream returned HTTP ' . $result['status']);
    respond(503, ['error' => 'We could not confirm receipt. Please try again or call or email the clinic.']);
}

$reply = json_decode($result['body'], true);
$reference = is_array($reply) ? ($reply['reference'] ?? $reply['reference_id'] ?? $reply['request_id'] ?? $reply['id'] ?? null) : null;
$status = is_array($reply) ? ($reply['status'] ?? '') : '';
if (!is_scalar($reference) && !in_array($status, ['pending', 'received', 'accepted', 'created'], true)) {
    error_log('Appointment upstream returned an unrecognised success response');
    respond(503, ['error' => 'We could not confirm receipt. Please try again or call or email the clinic.']);
}

$_SESSION['completed'] = ['status' => 'pending', 'reference' => is_scalar($reference) ? (string) $reference : null];
respond(200, $_SESSION['completed']);
