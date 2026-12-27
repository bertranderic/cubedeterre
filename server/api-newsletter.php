<?php
declare(strict_types=1);

/**
 * API sécurisée d'abonnement à l'infolettre Cube de terre (MySQL via PDO)
 * - POST : valide et enregistre une adresse email dans la table newsletter_subscribers
 *
 * Aucun endpoint GET n'est exposé afin de ne jamais divulguer la liste des abonnés.
 * Les identifiants MySQL restent uniquement côté serveur (.env ou config.php).
 */

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

// --- CORS : autorise cubedeterre.com et le test local ---
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$originAutorisee = false;

function seTerminePar(string $texte, string $suffixe): bool
{
    if ($suffixe === '') {
        return true;
    }
    return substr($texte, -strlen($suffixe)) === $suffixe;
}

if ($origin !== '') {
    $host = parse_url($origin, PHP_URL_HOST) ?: '';
    if (
        $host === 'cubedeterre.com' ||
        seTerminePar($host, '.cubedeterre.com') ||
        $host === 'localhost' ||
        $host === '127.0.0.1'
    ) {
        $originAutorisee = true;
    }
}

if ($originAutorisee) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
}

header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Max-Age: 86400');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function repondreJson(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    repondreJson(405, ['ok' => false, 'error' => 'Méthode non autorisée.']);
}

// --- Anti-spam simple par IP (1 tentative max toutes les 10 secondes) ---
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$lockFile = sys_get_temp_dir() . '/cubedeterre_nl_rl_' . md5($ip) . '.tmp';
if (is_file($lockFile) && (time() - (int)filemtime($lockFile)) < 10) {
    repondreJson(429, ['ok' => false, 'error' => 'Trop de tentatives, réessaie dans quelques secondes.']);
}
@touch($lockFile);

// --- Lecture des données (JSON ou POST classique) ---
$contentType = $_SERVER['CONTENT_TYPE'] ?? '';
$data = null;
if (stripos($contentType, 'application/json') !== false) {
    $rawBody = file_get_contents('php://input');
    $decoded = json_decode($rawBody ?: '', true);
    if (is_array($decoded)) {
        $data = $decoded;
    }
} else {
    $data = $_POST;
}

if (!is_array($data)) {
    repondreJson(400, ['ok' => false, 'error' => 'Requête invalide.']);
}

// Honeypot anti-bot : si le champ caché est rempli, on répond OK sans rien enregistrer
$honeypot = trim((string)($data['website'] ?? ''));
if ($honeypot !== '') {
    repondreJson(200, [
        'ok' => true,
        'already_subscribed' => false,
        'message' => 'Merci ! Ton inscription est bien enregistrée.',
    ]);
}

// --- Validation de l'adresse email ---
$email = strtolower(trim((string)($data['email'] ?? '')));
if ($email === '' || strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    repondreJson(400, ['ok' => false, 'error' => 'Veuillez saisir une adresse email valide.']);
}

// --- Chargement sécurisé des identifiants MySQL (identique à api-scores.php) ---
function chargerFichierEnv(string $chemin): ?array
{
    if (!@is_file($chemin) || !@is_readable($chemin)) {
        return null;
    }

    $lignes = file($chemin, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if (!is_array($lignes)) {
        return null;
    }

    $vars = [];
    foreach ($lignes as $index => $ligne) {
        if ($index === 0) {
            $ligne = preg_replace('/^\xEF\xBB\xBF/', '', $ligne) ?? $ligne;
        }
        $ligne = trim($ligne);
        if ($ligne === '' || $ligne[0] === '#' || strpos($ligne, '=') === false) {
            continue;
        }
        [$cle, $valeur] = explode('=', $ligne, 2);
        $cle = trim($cle);
        $valeur = trim($valeur);

        if (
            strlen($valeur) >= 2 &&
            (($valeur[0] === '"' && substr($valeur, -1) === '"') ||
             ($valeur[0] === "'" && substr($valeur, -1) === "'"))
        ) {
            $valeur = substr($valeur, 1, -1);
        }

        if ($cle !== '') {
            $vars[$cle] = $valeur;
        }
    }

    if (
        empty($vars['DB_NAME']) ||
        empty($vars['DB_USER']) ||
        $vars['DB_NAME'] === 'NOM_DE_TA_BASE' ||
        $vars['DB_USER'] === 'UTILISATEUR_MYSQL'
    ) {
        return null;
    }

    return [
        'db_host' => $vars['DB_HOST'] ?? '127.0.0.1',
        'db_port' => $vars['DB_PORT'] ?? '3306',
        'db_name' => $vars['DB_NAME'],
        'db_user' => $vars['DB_USER'],
        'db_pass' => $vars['DB_PASS'] ?? '',
    ];
}

$config = null;

$docRootParent = !empty($_SERVER['DOCUMENT_ROOT']) ? dirname(rtrim((string)$_SERVER['DOCUMENT_ROOT'], '/\\')) : '';

$cheminsEnv = array_values(array_unique(array_filter([
    $docRootParent !== '' ? $docRootParent . '/.env' : null,
    dirname(__DIR__, 2) . '/.env',
    dirname(__DIR__, 3) . '/.env',
    dirname(__DIR__) . '/.env',
    __DIR__ . '/.env',
])));
foreach ($cheminsEnv as $cheminEnv) {
    $config = chargerFichierEnv($cheminEnv);
    if (is_array($config)) {
        break;
    }
}

if (!is_array($config) && getenv('DB_NAME') && getenv('DB_USER')) {
    $config = [
        'db_host' => getenv('DB_HOST') ?: '127.0.0.1',
        'db_port' => getenv('DB_PORT') ?: '3306',
        'db_name' => (string)getenv('DB_NAME'),
        'db_user' => (string)getenv('DB_USER'),
        'db_pass' => (string)(getenv('DB_PASS') ?: ''),
    ];
}

if (!is_array($config)) {
    $cheminsConfig = array_values(array_unique(array_filter([
        $docRootParent !== '' ? $docRootParent . '/config.php' : null,
        $docRootParent !== '' ? $docRootParent . '/tapemarmotte-config.php' : null,
        dirname(__DIR__, 2) . '/config.php',
        dirname(__DIR__, 2) . '/tapemarmotte-config.php',
        dirname(__DIR__, 3) . '/config.php',
        dirname(__DIR__) . '/config.php',
        dirname(__DIR__) . '/tapemarmotte-config.php',
        __DIR__ . '/config.php',
    ])));
    foreach ($cheminsConfig as $chemin) {
        if (@is_file($chemin) && @is_readable($chemin)) {
            $loaded = require $chemin;
            if (is_array($loaded)) {
                $config = $loaded;
                break;
            }
        }
    }
}

if (!is_array($config)) {
    repondreJson(500, ['ok' => false, 'error' => 'Configuration serveur manquante.']);
}

// --- Connexion PDO MySQL & enregistrement ---
try {
    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
        $config['db_host'] ?? '127.0.0.1',
        $config['db_port'] ?? '3306',
        $config['db_name'] ?? ''
    );
    $pdo = new PDO($dsn, (string)($config['db_user'] ?? ''), (string)($config['db_pass'] ?? ''), [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS newsletter_subscribers (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            email VARCHAR(254) NOT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            UNIQUE KEY uniq_email (email)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );

    $stmt = $pdo->prepare(
        'INSERT IGNORE INTO newsletter_subscribers (email, created_at) VALUES (:email, NOW())'
    );
    $stmt->execute([':email' => $email]);

    $dejaInscrit = $stmt->rowCount() === 0;
    repondreJson(200, [
        'ok' => true,
        'already_subscribed' => $dejaInscrit,
        'message' => $dejaInscrit
            ? 'Cette adresse email est déjà inscrite.'
            : 'Merci ! Ton inscription est bien enregistrée.',
    ]);
} catch (Throwable $e) {
    repondreJson(500, [
        'ok' => false,
        'error' => 'Impossible d\'enregistrer ton inscription pour le moment.',
        'code' => $e instanceof PDOException ? (string)$e->getCode() : 'ERR',
    ]);
}
