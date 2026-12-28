<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

// CORS : indispensable pour que le jeu hébergé sur itch.io puisse appeler cette API
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
  http_response_code(204);
  exit;
}

function sendJson(int $statusCode, array $payload): void {
  http_response_code($statusCode);
  echo json_encode($payload, JSON_UNESCAPED_UNICODE);
  exit;
}

$configPath = __DIR__ . '/config.php';
if (!is_file($configPath)) {
  sendJson(500, ['ok' => false, 'error' => 'Fichier api/config.php introuvable.']);
}

$config = require $configPath;
if (
  !is_array($config) ||
  ($config['dbname'] ?? '') === 'NOM_DE_TA_BASE' ||
  ($config['user'] ?? '') === 'NOM_UTILISATEUR_DB'
) {
  sendJson(503, ['ok' => false, 'error' => 'Base de données non configurée dans api/config.php.']);
}

try {
  $dsn = sprintf(
    'mysql:host=%s;dbname=%s;charset=%s',
    $config['host'] ?? 'localhost',
    $config['dbname'],
    $config['charset'] ?? 'utf8mb4'
  );

  $pdo = new PDO($dsn, $config['user'], $config['password'], [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
  ]);
} catch (PDOException $e) {
  error_log('[missile/scores.php] Erreur connexion DB : ' . $e->getMessage());
  sendJson(500, ['ok' => false, 'error' => 'Impossible de se connecter à la base de données.']);
}

function getTopScores(PDO $pdo, int $limit = 10): array {
  $stmt = $pdo->prepare(
    'SELECT id, pseudo, score, niveau, created_at
     FROM scores_missile
     ORDER BY score DESC, created_at ASC
     LIMIT :limit'
  );
  $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
  $stmt->execute();
  return $stmt->fetchAll();
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
  try {
    sendJson(200, ['ok' => true, 'scores' => getTopScores($pdo, 10)]);
  } catch (PDOException $e) {
    error_log('[missile/scores.php] Erreur GET : ' . $e->getMessage());
    sendJson(500, ['ok' => false, 'error' => 'Erreur lors de la lecture du classement.']);
  }
}

if ($method === 'POST') {
  $rawBody = file_get_contents('php://input');
  $data = json_decode($rawBody ?: '', true);

  if (!is_array($data)) {
    sendJson(400, ['ok' => false, 'error' => 'Données JSON invalides.']);
  }

  $pseudo = trim((string)($data['pseudo'] ?? ''));
  $pseudo = preg_replace('/\s+/u', ' ', $pseudo) ?? '';

  $pseudoLen = function_exists('mb_strlen') ? mb_strlen($pseudo, 'UTF-8') : strlen($pseudo);
  if ($pseudoLen < 2 || $pseudoLen > 20) {
    sendJson(400, ['ok' => false, 'error' => 'Le pseudo doit contenir entre 2 et 20 caractères.']);
  }

  if (!preg_match('/^[\p{L}\p{N} _-]+$/u', $pseudo)) {
    sendJson(400, ['ok' => false, 'error' => 'Le pseudo contient des caractères non autorisés.']);
  }

  $score = filter_var($data['score'] ?? null, FILTER_VALIDATE_INT, [
    'options' => ['min_range' => 0, 'max_range' => 100000],
  ]);
  if ($score === false) {
    sendJson(400, ['ok' => false, 'error' => 'Score invalide.']);
  }

  $niveau = filter_var($data['niveau'] ?? 1, FILTER_VALIDATE_INT, [
    'options' => ['min_range' => 1, 'max_range' => 10000],
  ]);
  if ($niveau === false) {
    $niveau = 1;
  }

  try {
    $stmt = $pdo->prepare(
      'INSERT INTO scores_missile (pseudo, score, niveau) VALUES (:pseudo, :score, :niveau)'
    );
    $stmt->execute([
      ':pseudo' => $pseudo,
      ':score' => $score,
      ':niveau' => $niveau,
    ]);

    $insertedId = (int)$pdo->lastInsertId();

    sendJson(201, [
      'ok' => true,
      'id' => $insertedId,
      'scores' => getTopScores($pdo, 10),
    ]);
  } catch (PDOException $e) {
    error_log('[missile/scores.php] Erreur POST : ' . $e->getMessage());
    sendJson(500, ['ok' => false, 'error' => 'Erreur lors de l\'enregistrement du score.']);
  }
}

sendJson(405, ['ok' => false, 'error' => 'Méthode non autorisée.']);
