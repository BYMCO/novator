-- Barter Cooperative Payment System - Database Schema
-- MySQL 8.0 compatible
-- Double-entry append-only ledger for agricultural cooperatives

-- ===== Organizations & Users =====

CREATE TABLE IF NOT EXISTS cooperatives (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  cooperative_id BIGINT NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(20),
  face_id VARCHAR(512),
  first_name VARCHAR(128),
  last_name VARCHAR(128),
  is_individual BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE,
  FOREIGN KEY (cooperative_id) REFERENCES cooperatives(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===== Accounts & Balances =====

CREATE TABLE IF NOT EXISTS accounts (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  account_type ENUM('deposit', 'credit_line', 'medical_escrow') NOT NULL,
  balance_cents BIGINT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_user_account_type (user_id, account_type),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===== Credit Lines =====

CREATE TABLE IF NOT EXISTS credit_lines (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL UNIQUE,
  total_limit_cents BIGINT NOT NULL,
  available_cents BIGINT NOT NULL,
  interest_rate_bps INT DEFAULT 300,
  is_approved BOOLEAN DEFAULT FALSE,
  approved_by_user_id BIGINT,
  approved_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (approved_by_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===== Double-Entry Ledger (Append-Only) =====

CREATE TABLE IF NOT EXISTS ledger_entries (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  transaction_id BIGINT NOT NULL,
  debit_account_id BIGINT NOT NULL,
  credit_account_id BIGINT NOT NULL,
  amount_cents BIGINT NOT NULL,
  entry_type ENUM('barter', 'interest', 'payment', 'adjustment', 'medical_fee') NOT NULL,
  description VARCHAR(512),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (debit_account_id) REFERENCES accounts(id) ON DELETE RESTRICT,
  FOREIGN KEY (credit_account_id) REFERENCES accounts(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===== Transactions =====

CREATE TABLE IF NOT EXISTS transactions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  buyer_user_id BIGINT NOT NULL,
  seller_user_id BIGINT NOT NULL,
  amount_cents BIGINT NOT NULL,
  transaction_type ENUM('barter', 'medical_fee', 'deposit_transfer') NOT NULL,
  status ENUM('pending', 'confirmed', 'cancelled', 'failed') DEFAULT 'pending',
  payment_intent_id VARCHAR(255) UNIQUE,
  qr_code_data LONGTEXT,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (buyer_user_id) REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (seller_user_id) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_payment_intent (payment_intent_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===== Medical Advice & Triage =====

CREATE TABLE IF NOT EXISTS medical_requests (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  symptoms TEXT NOT NULL,
  ai_triage_result JSON,
  recommended_level ENUM('self_care', 'local_clinic', 'specialist', 'emergency') DEFAULT 'self_care',
  cost_cents BIGINT DEFAULT 0,
  status ENUM('pending', 'triaged', 'provided', 'cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===== Interest Accrual Tracking =====

CREATE TABLE IF NOT EXISTS interest_accruals (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  account_id BIGINT NOT NULL,
  accrual_date DATE NOT NULL,
  average_balance_cents BIGINT NOT NULL,
  daily_rate_bps INT NOT NULL,
  interest_cents BIGINT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_account_date (account_id, accrual_date),
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===== Offers & Barter Catalog =====

CREATE TABLE IF NOT EXISTS offers (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  price_cents BIGINT NOT NULL,
  category VARCHAR(64),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_active (is_active),
  INDEX idx_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===== Payment Intents =====

CREATE TABLE IF NOT EXISTS payment_intents (
  id VARCHAR(255) PRIMARY KEY,
  transaction_id BIGINT NOT NULL UNIQUE,
  status ENUM('pending', 'paid', 'expired', 'cancelled') DEFAULT 'pending',
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  paid_at TIMESTAMP NULL,
  FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===== Indexes for Performance =====

CREATE INDEX idx_users_coop ON users(cooperative_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_ledger_debit ON ledger_entries(debit_account_id);
CREATE INDEX idx_ledger_credit ON ledger_entries(credit_account_id);
CREATE INDEX idx_ledger_created ON ledger_entries(created_at);
CREATE INDEX idx_transactions_buyer ON transactions(buyer_user_id);
CREATE INDEX idx_transactions_seller ON transactions(seller_user_id);
CREATE INDEX idx_transactions_created ON transactions(created_at);
CREATE INDEX idx_accounts_user ON accounts(user_id);
CREATE INDEX idx_medical_user ON medical_requests(user_id);
CREATE INDEX idx_offers_user ON offers(user_id);
