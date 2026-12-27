-- Exécute ce script une seule fois dans phpMyAdmin (ou MySQL CLI) sur ton serveur distant.
CREATE TABLE IF NOT EXISTS tapemarmotte_scores (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pseudo VARCHAR(20) NOT NULL,
  score INT UNSIGNED NOT NULL,
  mode VARCHAR(16) NOT NULL DEFAULT 'classique',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_pseudo (pseudo),
  INDEX idx_score_date (score, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(254) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
