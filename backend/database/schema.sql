-- ============================================
-- SCHÉMA COMPLET SCHOOL-MANAGEMENT
-- À importer DANS la base school_management
-- Ce script supprime les anciennes tables et les recrée
-- ============================================

-- 1. Désactiver la vérification des clés étrangères
SET FOREIGN_KEY_CHECKS = 0;

-- 2. Supprimer les tables si elles existent déjà (dans le bon ordre)
DROP TABLE IF EXISTS Log;
DROP TABLE IF EXISTS Grade;
DROP TABLE IF EXISTS PaymentDetail;
DROP TABLE IF EXISTS Payment;
DROP TABLE IF EXISTS ClassSubject;
DROP TABLE IF EXISTS Student;
DROP TABLE IF EXISTS Class;
DROP TABLE IF EXISTS Level;
DROP TABLE IF EXISTS Cycle;
DROP TABLE IF EXISTS Section;
DROP TABLE IF EXISTS Subject;
DROP TABLE IF EXISTS RefreshToken;
DROP TABLE IF EXISTS User;
DROP TABLE IF EXISTS School;

-- 3. Réactiver la vérification
SET FOREIGN_KEY_CHECKS = 1;

-- ==================== ÉCOLE ====================
CREATE TABLE School (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address VARCHAR(255),
  phone VARCHAR(50),
  email VARCHAR(255),
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ==================== UTILISATEURS ====================
CREATE TABLE User (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  passwordHash VARCHAR(255) NOT NULL,
  firstName VARCHAR(100) NOT NULL,
  lastName VARCHAR(100) NOT NULL,
  phone VARCHAR(50),
  role ENUM('SUPER_ADMIN','DIRECTOR','SECRETARY','ECONOMIST','ACCOUNTANT','TEACHER','PARENT') DEFAULT 'TEACHER',
  status ENUM('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
  schoolId VARCHAR(36),
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (schoolId) REFERENCES School(id)
);

CREATE TABLE RefreshToken (
  id VARCHAR(36) PRIMARY KEY,
  token VARCHAR(500) NOT NULL UNIQUE,
  userId VARCHAR(36) NOT NULL,
  expiresAt DATETIME NOT NULL,
  revokedAt DATETIME,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
);

-- ==================== STRUCTURE PÉDAGOGIQUE ====================
CREATE TABLE Section (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  language VARCHAR(50),
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Cycle (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  sectionId VARCHAR(36),
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sectionId) REFERENCES Section(id)
);

CREATE TABLE Level (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  priority INT DEFAULT 0,
  cycleId VARCHAR(36),
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cycleId) REFERENCES Cycle(id)
);

CREATE TABLE Class (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  level VARCHAR(100),
  capacity INT DEFAULT 30,
  schoolId VARCHAR(36) NOT NULL,
  sectionId VARCHAR(36),
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (schoolId) REFERENCES School(id),
  FOREIGN KEY (sectionId) REFERENCES Section(id)
);

-- ==================== ÉLÈVES ====================
CREATE TABLE Student (
  id VARCHAR(36) PRIMARY KEY,
  matricule VARCHAR(50) NOT NULL UNIQUE,
  firstName VARCHAR(100) NOT NULL,
  lastName VARCHAR(100) NOT NULL,
  gender VARCHAR(10),
  birthDate DATE,
  address VARCHAR(255),
  status ENUM('ACTIVE','ARCHIVED','GRADUATED','TRANSFERRED') DEFAULT 'ACTIVE',
  schoolId VARCHAR(36) NOT NULL,
  classId VARCHAR(36),
  totalTuition DECIMAL(10,2) DEFAULT 95000,
  discount DECIMAL(10,2) DEFAULT 0,
  tuitionInscription DECIMAL(10,2) DEFAULT NULL,
  tuitionTranche1 DECIMAL(10,2) DEFAULT NULL,
  tuitionTranche2 DECIMAL(10,2) DEFAULT NULL,
  tuitionTranche3 DECIMAL(10,2) DEFAULT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (schoolId) REFERENCES School(id),
  FOREIGN KEY (classId) REFERENCES Class(id)
);

-- ==================== MATIÈRES ====================
CREATE TABLE Subject (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  code VARCHAR(50) UNIQUE,
  coefficient FLOAT DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ClassSubject (
  id VARCHAR(36) PRIMARY KEY,
  classId VARCHAR(36) NOT NULL,
  subjectId VARCHAR(36) NOT NULL,
  UNIQUE KEY (classId, subjectId),
  FOREIGN KEY (classId) REFERENCES Class(id) ON DELETE CASCADE,
  FOREIGN KEY (subjectId) REFERENCES Subject(id) ON DELETE CASCADE
);

-- ==================== PAIEMENTS ====================
CREATE TABLE Payment (
  id VARCHAR(36) PRIMARY KEY,
  reference VARCHAR(100) NOT NULL UNIQUE,
  studentId VARCHAR(36) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  method ENUM('CASH','MOBILE_MONEY','BANK_TRANSFER','CHECK') DEFAULT 'CASH',
  status ENUM('PENDING','PARTIAL','PAID','OVERDUE','CANCELLED') DEFAULT 'PENDING',
  notes TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (studentId) REFERENCES Student(id) ON DELETE CASCADE
);

CREATE TABLE PaymentDetail (
  id VARCHAR(36) PRIMARY KEY,
  paymentId VARCHAR(36) NOT NULL,
  label VARCHAR(100) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (paymentId) REFERENCES Payment(id) ON DELETE CASCADE
);

-- ==================== NOTES ====================
CREATE TABLE Grade (
  id VARCHAR(36) PRIMARY KEY,
  studentId VARCHAR(36) NOT NULL,
  subjectId VARCHAR(36) NOT NULL,
  classId VARCHAR(36),
  score FLOAT NOT NULL,
  maxScore FLOAT DEFAULT 20,
  term VARCHAR(20) DEFAULT 'T1',
  comment VARCHAR(255),
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (studentId) REFERENCES Student(id) ON DELETE CASCADE,
  FOREIGN KEY (subjectId) REFERENCES Subject(id),
  FOREIGN KEY (classId) REFERENCES Class(id)
);

-- ==================== LOGS ====================
CREATE TABLE Log (
  id VARCHAR(36) PRIMARY KEY,
  userId VARCHAR(36),
  action VARCHAR(100) NOT NULL,
  entity VARCHAR(100),
  entityId VARCHAR(36),
  details TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES User(id) ON DELETE SET NULL
);