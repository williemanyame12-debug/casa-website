<?php
declare(strict_types=1);

/**
 * CASA de MIAMIE contact form handler (requires PHP 8.1+).
 * Edit ONLY the three config lines below.
 */
const RECIPIENT      = 'casademiamie@protonmail.com'; // where enquiries are delivered
const SENDER_ADDRESS = '[SENDER EMAIL]';  // must be a mailbox on YOUR domain, e.g. no-reply@yourdomain.com
const SENDER_NAME    = 'CASA de MIAMIE Website';

const RATE_MAX       = 3;     // max submissions...
const RATE_WINDOW    = 600;   // ...per this many seconds, per IP

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function respond(int $status, string $message): never
{
    http_response_code($status);
    echo json_encode(['ok' => $status >= 200 && $status < 300, 'message' => $message]);
    exit;
}

/** Works whether or not the server has the mbstring extension. */
function text_len(string $value): int
{
    return function_exists('mb_strlen') ? mb_strlen($value) : strlen($value);
}

ini_set('display_errors', '0');
set_exception_handler(static function (Throwable $e): void {
    error_log('contact-handler: ' . $e->getMessage());
    respond(500, 'Unable to process your message right now. Please email us directly.');
});

/** Strip CR/LF and other control characters so values can never inject mail headers. */
function clean_line(string $value): string
{
    return trim(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $value) ?? '');
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    respond(405, 'Method not allowed.');
}

// Same-origin check (blocks cross-site posts from other websites).
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
    $originHost = parse_url($origin, PHP_URL_HOST);
    $thisHost   = preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? '');
    if (!is_string($originHost) || strcasecmp($originHost, (string) $thisHost) !== 0) {
        respond(403, 'Request not allowed.');
    }
}

// Honeypot: bots fill this in, people never see it.
if (trim((string) ($_POST['website'] ?? '')) !== '') {
    respond(400, 'Unable to submit this request.');
}

$name    = clean_line((string) ($_POST['name'] ?? ''));
$email   = trim((string) ($_POST['email'] ?? ''));
$service = trim((string) ($_POST['service'] ?? ''));
$budget  = clean_line((string) ($_POST['budget'] ?? ''));
$message = trim(str_replace("\r\n", "\n", (string) ($_POST['message'] ?? '')));

$allowed = [
    'video-editing'       => 'Video editing',
    'website-development' => 'Website development and hosting',
    'social-media'        => 'Social media management',
    'not-sure'            => 'Not sure yet',
];

if (
    $name === '' || text_len($name) > 100 ||
    $email === '' || strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    $message === '' || text_len($message) > 5000 ||
    text_len($budget) > 100
) {
    respond(400, 'Please complete the required fields with valid information.');
}
if (!array_key_exists($service, $allowed)) {
    respond(400, 'Please choose a valid service.');
}

// Sender address: use the one set above, otherwise build no-reply@<your domain> automatically.
$host   = strtolower(preg_replace('/:\d+$/', '', (string) ($_SERVER['HTTP_HOST'] ?? '')));
$host   = preg_replace('/^www\./', '', $host);
$sender = SENDER_ADDRESS !== '[SENDER EMAIL]' ? SENDER_ADDRESS : 'no-reply@' . $host;
if (!filter_var($sender, FILTER_VALIDATE_EMAIL) || !str_contains($host, '.') || filter_var($host, FILTER_VALIDATE_IP)) {
    respond(503, 'Email delivery is not configured yet.');
}

// Per-IP rate limit. Store files outside public_html if possible; otherwise lock the folder down.
$dir = dirname(__DIR__) . '/casa-rate-limit';
if (!is_dir($dir) && !@mkdir($dir, 0750, true)) {
    $dir = __DIR__ . '/cache/contact-rate-limit';
    if (!is_dir($dir) && !@mkdir($dir, 0750, true) && !is_dir($dir)) {
        respond(500, 'Unable to process this request.');
    }
    @file_put_contents(__DIR__ . '/cache/.htaccess', "Require all denied\n");
}
$file = $dir . '/' . hash('sha256', $_SERVER['REMOTE_ADDR'] ?? 'unknown') . '.json';
$now  = time();
$hits = [];
if (is_file($file)) {
    $decoded = json_decode((string) @file_get_contents($file), true);
    if (is_array($decoded)) {
        $hits = array_values(array_filter($decoded, static fn ($t): bool => is_int($t) && $t > $now - RATE_WINDOW));
    }
}
if (count($hits) >= RATE_MAX) {
    respond(429, 'Please wait a few minutes before sending another message.');
}
$hits[] = $now;
@file_put_contents($file, json_encode($hits), LOCK_EX);

$subject = 'Website enquiry: ' . $allowed[$service];
$body = implode("\n", [
    'Name: ' . $name,
    'Email: ' . $email,
    'Service: ' . $allowed[$service],
    'Budget: ' . ($budget !== '' ? $budget : 'Not provided'),
    '',
    'Message:',
    $message,
]);

$headers = implode("\r\n", [
    'From: ' . SENDER_NAME . ' <' . $sender . '>',
    'Reply-To: ' . $email,           // validated address only, never free text
    'Content-Type: text/plain; charset=UTF-8',
    'X-Mailer: CASA-contact-form',
]);

if (!mail(RECIPIENT, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, $headers)) {
    respond(500, 'Unable to send your message. Please email us directly.');
}

respond(200, 'Thanks, your message has been sent.');
