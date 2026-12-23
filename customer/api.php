<?php
/* SHARK admin API (PHP, for shared hosting such as HostGator).
   Stores the site data in data/site-data.json and publishes data/site-data.js, which the public pages load.
   The admin login lives in data/admin.php (password is hashed). */
declare(strict_types=1);
require __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

const MAX_BODY = 40 * 1024 * 1024;
const KEYS = ['sharkEdits', 'sharkMedia', 'sharkCat'];
$dir = __DIR__ . '/data';
$adminFile = $dir . '/admin.php';
$jsonFile = $dir . '/site-data.json';
$jsFile = $dir . '/site-data.js';
$tryFile = $dir . '/attempts.json';

function out(array $a, int $code = 200): void { http_response_code($code); echo json_encode($a, JSON_UNESCAPED_UNICODE); exit; }
function fail(string $msg, int $code = 400): void { out(['ok' => false, 'error' => $msg], $code); }

function atomicWrite(string $file, string $content): bool {
    $tmp = $file . '.' . bin2hex(random_bytes(4)) . '.tmp';
    if (file_put_contents($tmp, $content, LOCK_EX) === false) return false;
    if (!rename($tmp, $file)) { @unlink($tmp); return false; }
    return true;
}
function readAdmin(string $f): ?array {
    if (!is_file($f)) return null;
    $s = (string)file_get_contents($f);
    $nl = strpos($s, "\n");
    $j = json_decode($nl === false ? '' : substr($s, $nl + 1), true);
    return is_array($j) && isset($j['u'], $j['h']) ? $j : null;
}
function writeAdmin(string $f, string $user, string $pass): bool {
    return atomicWrite($f, "<?php exit; ?>\n" . json_encode(['u' => $user, 'h' => password_hash($pass, PASSWORD_DEFAULT)]));
}

if (!is_dir($dir) && !@mkdir($dir, 0755, true)) fail('data folder missing and cannot be created', 500);

session_name('shark_admin');
session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax', 'secure' => !empty($_SERVER['HTTPS'])]);
session_start();

$action = (string)($_GET['action'] ?? '');
$admin = readAdmin($adminFile);
$authed = !empty($_SESSION['in']) && $admin !== null;

if ($action === 'status') {
    out(['ok' => true, 'setup' => $admin === null, 'authed' => $authed, 'user' => $authed ? $admin['u'] : '']);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('POST required', 405);
if (($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') !== 'shark') fail('bad request', 403);
$raw = (string)file_get_contents('php://input');
if (strlen($raw) > MAX_BODY) fail('too large', 413);
$body = json_decode($raw);
if (!is_object($body)) fail('bad json');

function throttleCheck(string $f): void {
    $ip = $_SERVER['REMOTE_ADDR'] ?? '?';
    $all = is_file($f) ? json_decode((string)file_get_contents($f), true) : [];
    $recent = array_values(array_filter($all[$ip] ?? [], fn($t) => $t > time() - 900));
    if (count($recent) >= 8) fail('Too many attempts. Try again in 15 minutes.', 429);
}
function throttleFail(string $f): void {
    $ip = $_SERVER['REMOTE_ADDR'] ?? '?';
    $all = is_file($f) ? json_decode((string)file_get_contents($f), true) : [];
    if (!is_array($all)) $all = [];
    $all[$ip] = array_values(array_filter($all[$ip] ?? [], fn($t) => $t > time() - 900));
    $all[$ip][] = time();
    atomicWrite($f, json_encode($all));
    sleep(1);
}

if ($action === 'setup') {
    if ($admin !== null) fail('Admin already exists', 403);
    if (SETUP_CODE === 'change-me') fail('Set your own SETUP_CODE in config.php first', 403);
    throttleCheck($tryFile);
    if (!hash_equals(SETUP_CODE, (string)($body->code ?? ''))) { throttleFail($tryFile); fail('Wrong setup code', 403); }
    $u = trim((string)($body->user ?? '')); $p = (string)($body->pass ?? '');
    if (strlen($u) < 3 || strlen($u) > 40) fail('Username must be 3-40 characters');
    if (strlen($p) < 6) fail('Password must be at least 6 characters');
    if (!writeAdmin($adminFile, $u, $p)) fail('Cannot write data/admin.php. Make the data folder writable (755 or 775).', 500);
    session_regenerate_id(true); $_SESSION['in'] = true;
    out(['ok' => true, 'user' => $u]);
}

if ($action === 'login') {
    if ($admin === null) fail('No admin yet', 409);
    throttleCheck($tryFile);
    $u = trim((string)($body->user ?? '')); $p = (string)($body->pass ?? '');
    if (strcasecmp($u, $admin['u']) !== 0 || !password_verify($p, $admin['h'])) { throttleFail($tryFile); fail('Wrong username or password', 401); }
    session_regenerate_id(true); $_SESSION['in'] = true;
    out(['ok' => true, 'user' => $admin['u']]);
}

if ($action === 'logout') {
    $_SESSION = []; session_destroy();
    out(['ok' => true]);
}

if (!$authed) fail('Not signed in', 401);

if ($action === 'load') {
    $json = is_file($jsonFile) ? trim((string)file_get_contents($jsonFile)) : '{}';
    if ($json === '' || json_decode($json) === null) $json = '{}';
    header('Content-Type: application/json; charset=utf-8');
    echo '{"ok":true,"data":' . $json . '}';
    exit;
}

if ($action === 'save') {
    $d = $body->data ?? null;
    if (!is_object($d)) fail('no data');
    $isObj = fn($v) => is_object($v) || is_array($v);
    $clean = new stdClass();
    foreach (KEYS as $k) {
        if (!isset($d->$k) || $d->$k === null) continue;
        $v = $d->$k;
        $ok = is_object($v);
        if ($ok && $k === 'sharkEdits') $ok = isset($v->ar, $v->en) && $isObj($v->ar) && $isObj($v->en);
        if ($ok && $k === 'sharkMedia') $ok = isset($v->c, $v->l) && $isObj($v->c) && $isObj($v->l);
        if ($ok && $k === 'sharkCat') $ok = isset($v->i, $v->a, $v->t) && $isObj($v->i) && $isObj($v->a) && $isObj($v->t);
        if (!$ok) fail('Invalid data for ' . $k);
        $clean->$k = $v;
    }
    $flags = JSON_UNESCAPED_SLASHES;
    $enc = json_encode($clean, $flags);
    if ($enc === false) fail('Cannot encode data');
    if (!atomicWrite($jsonFile, $enc) || !atomicWrite($jsFile, 'window.SHARK_DATA=' . $enc . ";\n")) {
        fail('Cannot write to the data folder. Make it writable (755 or 775).', 500);
    }
    out(['ok' => true, 'bytes' => strlen($enc)]);
}

if ($action === 'upload') {
    if (!preg_match('#^data:image/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$#', (string)($body->image ?? ''), $m)) fail('Not a picture');
    $bin = base64_decode($m[2], true);
    if ($bin === false || strlen($bin) > 3 * 1024 * 1024) fail('Picture too large', 413);
    $info = @getimagesizefromstring($bin);
    $types = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
    if (!$info || !isset($types[$info['mime']])) fail('Not a picture');
    if (!is_dir($dir . '/img') && !mkdir($dir . '/img', 0755)) fail('Cannot create data/img', 500);
    $name = substr(hash('sha256', $bin), 0, 24) . '.' . $types[$info['mime']];
    if (!is_file("$dir/img/$name") && !atomicWrite("$dir/img/$name", $bin)) fail('Cannot write the picture', 500);
    out(['ok' => true, 'path' => 'data/img/' . $name]);
}

if ($action === 'password') {
    $old = (string)($body->old ?? ''); $new = (string)($body->pass ?? '');
    if (!password_verify($old, $admin['h'])) fail('Current password is wrong', 403);
    if (strlen($new) < 6) fail('Password must be at least 6 characters');
    if (!writeAdmin($adminFile, $admin['u'], $new)) fail('Cannot write data/admin.php', 500);
    out(['ok' => true]);
}

fail('Unknown action', 404);
