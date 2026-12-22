const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('node:path');
const Database = require('better-sqlite3');

let database;

function createWindow() {
    const window = new BrowserWindow({
        width: 1280,
        height: 900,
        minWidth: 800,
        minHeight: 650,
        title: 'Simulasi Ujian',
        icon: path.join(__dirname, 'cbt-logo.png'),
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true
        }
    });

    window.loadFile(path.join(__dirname, 'index.html'));
}

function initializeDatabase() {
    const databasePath = path.join(app.getPath('userData'), 'questions.sqlite');
    database = new Database(databasePath);
    database.pragma('journal_mode = WAL');
    database.exec(`
        CREATE TABLE IF NOT EXISTS imported_banks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            filename TEXT NOT NULL,
            questions_json TEXT NOT NULL,
            question_count INTEGER NOT NULL,
            time_limit INTEGER,
            imported_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    `);
}

ipcMain.handle('question-banks:list', () => {
    return database.prepare(`
        SELECT id, filename, question_count AS questionCount,
               time_limit AS timeLimit, imported_at AS importedAt
        FROM imported_banks
        ORDER BY id DESC
    `).all();
});

ipcMain.handle('question-banks:save', (_event, bank) => {
    if (!bank || typeof bank.filename !== 'string' ||
        !Array.isArray(bank.questions) || bank.questions.length === 0) {
        throw new Error('Data bank soal tidak valid.');
    }

    const result = database.prepare(`
        INSERT INTO imported_banks (filename, questions_json, question_count, time_limit)
        VALUES (?, ?, ?, ?)
    `).run(
        path.basename(bank.filename),
        JSON.stringify(bank.questions),
        bank.questions.length,
        Number.isFinite(bank.timeLimit) && bank.timeLimit > 0 ? bank.timeLimit : null
    );

    return { id: Number(result.lastInsertRowid) };
});

ipcMain.handle('question-banks:get', (_event, id) => {
    const bank = database.prepare(`
        SELECT id, filename, questions_json AS questionsJson, time_limit AS timeLimit
        FROM imported_banks
        WHERE id = ?
    `).get(id);

    if (!bank) {
        throw new Error('Bank soal tidak ditemukan.');
    }

    return {
        id: bank.id,
        filename: bank.filename,
        questions: JSON.parse(bank.questionsJson),
        timeLimit: bank.timeLimit
    };
});

ipcMain.handle('question-banks:delete', (_event, id) => {
    const result = database.prepare('DELETE FROM imported_banks WHERE id = ?').run(id);
    if (result.changes === 0) {
        throw new Error('Bank soal tidak ditemukan.');
    }
});

app.whenReady().then(() => {
    initializeDatabase();
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('before-quit', () => {
    if (database) database.close();
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
