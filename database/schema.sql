CREATE TABLE IF NOT EXISTS pessoas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    idade INTEGER NOT NULL,
    altura REAL NOT NULL,
    matricula TEXT NOT NULL UNIQUE,
    tipo TEXT NOT NULL CHECK (tipo IN ('PACIENTE', 'MEDICO', 'ATENDENTE'))
);

CREATE TABLE IF NOT EXISTS pacientes (
    pessoa_id INTEGER PRIMARY KEY,
    cartao_sus TEXT NOT NULL,
    FOREIGN KEY (pessoa_id) REFERENCES pessoas(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS medicos (
    pessoa_id INTEGER PRIMARY KEY,
    especialidade TEXT NOT NULL,
    crm TEXT NOT NULL,
    FOREIGN KEY (pessoa_id) REFERENCES pessoas(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS atendentes (
    pessoa_id INTEGER PRIMARY KEY,
    setor TEXT NOT NULL,
    FOREIGN KEY (pessoa_id) REFERENCES pessoas(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS consultas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    paciente_id INTEGER NOT NULL,
    medico_id INTEGER NOT NULL,
    data_consulta TEXT NOT NULL,
    horario TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'AGENDADA',
    FOREIGN KEY (paciente_id) REFERENCES pacientes(pessoa_id) ON DELETE CASCADE,
    FOREIGN KEY (medico_id) REFERENCES medicos(pessoa_id) ON DELETE CASCADE
);
