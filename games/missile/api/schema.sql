-- Exécuter ce script dans phpMyAdmin (CyberPanel) dans ta base de données
CREATE TABLE IF NOT EXISTS scores_missile (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pseudo VARCHAR(20) NOT NULL,
  score INT UNSIGNED NOT NULL,
  niveau INT UNSIGNED NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_score_desc (score DESC, created_at ASC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
