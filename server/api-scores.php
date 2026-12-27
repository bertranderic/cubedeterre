<?php
declare(strict_types=1);

/**
 * API sécurisée pour Tape la marmotte (itch.io -> serveur distant -> MySQL)
 * - GET  : renvoie le plus haut score enregistré (pseudo, score, date)
 * - POST : enregistre ou met à jour le plus haut score d'un pseudo
 *
 * Le mot de passe MySQL reste uniquement côté serveur dans config.php.
 */

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

// --- CORS : autorise les iframes itch.io, ton site et le test local ---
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
        $host === 'itch.io' ||
        seTerminePar($host, '.itch.io') ||
        seTerminePar($host, '.itch.zone') ||
        seTerminePar($host, '.hwcdn.net') ||
        $host === 'localhost' ||
        $host === '127.0.0.1'
    ) {
        $originAutorisee = true;
    }
}

if ($originAutorisee) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
} elseif ($origin === '') {
    header('Access-Control-Allow-Origin: *');
}

header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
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

// --- Chargement sécurisé des identifiants MySQL ---
// 1. Cherche d'abord un fichier .env (hors dossier public en priorité, sinon dans /server/)
// 2. Sinon lit les variables d'environnement système (DB_HOST, DB_NAME, DB_USER, DB_PASS)
// 3. En dernier recours, charge config.php / tapemarmotte-config.php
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
    $docRootParent !== '' ? $docRootParent . '/.env' : null, // juste au-dessus de public_html (via DOCUMENT_ROOT)
    dirname(__DIR__, 2) . '/.env', // ex: /home/user/.env (juste au-dessus de public_html)
    dirname(__DIR__, 3) . '/.env', // ex: si le site est dans un sous-dossier de public_html
    dirname(__DIR__) . '/.env',    // ex: /home/user/public_html/.env
    __DIR__ . '/.env',             // ex: /home/user/public_html/server/.env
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

// --- Connexion PDO MySQL ---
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
} catch (Throwable $e) {
    // Ne jamais renvoyer le message d'erreur SQL complet (pour ne rien divulguer)
    repondreJson(500, [
        'ok' => false,
        'error' => 'Connexion base de données indisponible.',
        'code' => $e instanceof PDOException ? (string)$e->getCode() : 'ERR',
    ]);
}

function assurerTable(PDO $pdo): void
{
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS tapemarmotte_scores (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            pseudo VARCHAR(20) NOT NULL,
            score INT UNSIGNED NOT NULL,
            mode VARCHAR(16) NOT NULL DEFAULT \'classique\',
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            UNIQUE KEY uniq_pseudo (pseudo),
            INDEX idx_score_date (score, created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );

    // Ajoute automatiquement la colonne "mode" si la table existait déjà sans elle
    $col = $pdo->query("SHOW COLUMNS FROM tapemarmotte_scores LIKE 'mode'")->fetch();
    if (!$col) {
        $pdo->exec(
            "ALTER TABLE tapemarmotte_scores ADD COLUMN mode VARCHAR(16) NOT NULL DEFAULT 'classique' AFTER score"
        );
    }
}

function lireTopScores(PDO $pdo, int $limite = 3): array
{
    $stmt = $pdo->prepare(
        'SELECT pseudo, score, mode, created_at FROM tapemarmotte_scores ORDER BY score DESC, created_at ASC LIMIT :limite'
    );
    $stmt->bindValue(':limite', $limite, PDO::PARAM_INT);
    $stmt->execute();

    $resultats = [];
    while ($row = $stmt->fetch()) {
        $resultats[] = [
            'pseudo' => (string)$row['pseudo'],
            'score' => (int)$row['score'],
            'mode' => (string)($row['mode'] ?: 'classique'),
            'date' => (string)$row['created_at'],
        ];
    }

    return $resultats;
}

// --- GET : retourne les 3 plus hauts scores (pseudo, score, date) ---
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        assurerTable($pdo);
        $top = lireTopScores($pdo, 3);
        repondreJson(200, [
            'ok' => true,
            'record' => $top[0] ?? null,
            'top' => $top,
        ]);
    } catch (Throwable $e) {
        repondreJson(500, [
            'ok' => false,
            'error' => 'Erreur lors de la lecture du record.',
            'code' => $e instanceof PDOException ? (string)$e->getCode() : 'ERR',
        ]);
    }
}

// --- POST : enregistre le score si meilleur pour ce pseudo ---
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Anti-spam simple par IP (1 envoi max toutes les 4 secondes)
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $lockFile = sys_get_temp_dir() . '/tapemarmotte_rl_' . md5($ip) . '.tmp';
    if (is_file($lockFile) && (time() - (int)filemtime($lockFile)) < 4) {
        repondreJson(429, ['ok' => false, 'error' => 'Trop de requêtes, réessaie dans quelques secondes.']);
    }
    @touch($lockFile);

    $rawBody = file_get_contents('php://input');
    $data = json_decode($rawBody ?: '', true);
    if (!is_array($data)) {
        repondreJson(400, ['ok' => false, 'error' => 'JSON invalide.']);
    }

    // Nettoyage & validation du pseudo (2 à 20 caractères)
    $pseudo = trim((string)($data['pseudo'] ?? ''));
    $pseudo = preg_replace('/[\x00-\x1F\x7F<>]/u', '', $pseudo) ?? '';
    $pseudo = preg_replace('/\s+/u', ' ', $pseudo) ?? '';
    $len = function_exists('mb_strlen') ? mb_strlen($pseudo, 'UTF-8') : strlen($pseudo);

    if ($len < 2 || $len > 20) {
        repondreJson(400, ['ok' => false, 'error' => 'Le pseudo doit contenir entre 2 et 20 caractères.']);
    }

    // Validation du score (entier plausible pour une partie de 30 secondes)
    if (!isset($data['score']) || !is_numeric($data['score'])) {
        repondreJson(400, ['ok' => false, 'error' => 'Score invalide.']);
    }
    $score = (int)$data['score'];
    if ($score < 1 || $score > 300) {
        repondreJson(400, ['ok' => false, 'error' => 'Score hors limites (1 à 300).']);
    }

    // Validation du mode de vitesse
    $modesAutorises = ['cool', 'classique', 'turbo'];
    $modeBrut = strtolower(trim((string)($data['mode'] ?? 'classique')));
    $mode = in_array($modeBrut, $modesAutorises, true) ? $modeBrut : 'classique';

    try {
        assurerTable($pdo);
        // Insère le joueur ou met à jour sa ligne uniquement si le nouveau score est supérieur
        $stmt = $pdo->prepare(
            'INSERT INTO tapemarmotte_scores (pseudo, score, mode, created_at)
             VALUES (:pseudo, :score, :mode, NOW())
             ON DUPLICATE KEY UPDATE
               mode = IF(VALUES(score) > score, VALUES(mode), mode),
               created_at = IF(VALUES(score) > score, NOW(), created_at),
               score = GREATEST(score, VALUES(score))'
        );
        $stmt->execute([
            ':pseudo' => $pseudo,
            ':score' => $score,
            ':mode' => $mode,
        ]);

        $top = lireTopScores($pdo, 3);
        repondreJson(200, [
            'ok' => true,
            'saved' => [
                'pseudo' => $pseudo,
                'score' => $score,
                'mode' => $mode,
            ],
            'record' => $top[0] ?? null,
            'top' => $top,
        ]);
    } catch (Throwable $e) {
        repondreJson(500, [
            'ok' => false,
            'error' => 'Impossible d\'enregistrer le score.',
            'code' => $e instanceof PDOException ? (string)$e->getCode() : 'ERR',
        ]);
    }
}

repondreJson(405, ['ok' => false, 'error' => 'Méthode non autorisée.']);
