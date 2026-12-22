(function () {
    if (window.questionBanks) return;

    const DATABASE_NAME = 'simulasi-ujian';
    const STORE_NAME = 'question-banks';

    function openDatabase() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DATABASE_NAME, 1);

            request.onupgradeneeded = () => {
                request.result.createObjectStore(STORE_NAME, {
                    keyPath: 'id',
                    autoIncrement: true
                });
            };
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error || new Error('Gagal membuka penyimpanan bank soal.'));
        });
    }

    async function runTransaction(mode, operation) {
        const database = await openDatabase();

        return new Promise((resolve, reject) => {
            const transaction = database.transaction(STORE_NAME, mode);
            const store = transaction.objectStore(STORE_NAME);
            let result;
            let operationError;

            try {
                operation(store, transaction, value => {
                    result = value;
                }, error => {
                    operationError = error;
                    transaction.abort();
                });
            } catch (error) {
                operationError = error;
                transaction.abort();
            }

            transaction.oncomplete = () => resolve(result);
            transaction.onerror = () => reject(operationError || transaction.error || new Error('Gagal mengakses penyimpanan bank soal.'));
            transaction.onabort = () => reject(operationError || transaction.error || new Error('Akses ke penyimpanan bank soal dibatalkan.'));
        });
    }

    window.questionBanks = {
        list: () => runTransaction('readonly', (store, _transaction, setResult) => {
            const request = store.getAll();
            request.onsuccess = () => setResult(request.result.sort((a, b) => b.id - a.id));
        }),

        save: bank => {
            if (!bank || typeof bank.filename !== 'string' ||
                !Array.isArray(bank.questions) || bank.questions.length === 0) {
                return Promise.reject(new Error('Data bank soal tidak valid.'));
            }

            return runTransaction('readwrite', (store, _transaction, setResult) => {
                const request = store.add({
                    filename: bank.filename.split(/[\\/]/).pop(),
                    questions: bank.questions,
                    questionCount: bank.questions.length,
                    timeLimit: Number.isFinite(bank.timeLimit) && bank.timeLimit > 0 ? bank.timeLimit : null,
                    importedAt: new Date().toISOString()
                });
                request.onsuccess = () => setResult({ id: request.result });
            });
        },

        get: id => runTransaction('readonly', (store, _transaction, setResult, fail) => {
            const request = store.get(id);
            request.onsuccess = () => {
                const bank = request.result;
                if (!bank) {
                    fail(new Error('Bank soal tidak ditemukan.'));
                    return;
                }

                setResult({
                    id: bank.id,
                    filename: bank.filename,
                    questions: bank.questions,
                    timeLimit: bank.timeLimit
                });
            };
        }),

        delete: id => runTransaction('readwrite', (store, _transaction, _setResult, fail) => {
            const request = store.get(id);
            request.onsuccess = () => {
                if (!request.result) {
                    fail(new Error('Bank soal tidak ditemukan.'));
                    return;
                }
                store.delete(id);
            };
        })
    };
})();
