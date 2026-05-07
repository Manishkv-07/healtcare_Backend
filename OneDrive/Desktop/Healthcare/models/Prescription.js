const db = require('./db');

class Prescription {
    static create(doctorId, patientId, medication, dosage, instructions) {
        return new Promise((resolve, reject) => {
            const sql = `INSERT INTO prescriptions (doctorId, patientId, medication, dosage, instructions) VALUES (?, ?, ?, ?, ?)`;
            db.run(sql, [doctorId, patientId, medication, dosage, instructions], function(err) {
                if (err) reject(err);
                else resolve(this.lastID);
            });
        });
    }

    static update(id, doctorId, medication, dosage, instructions) {
        return new Promise((resolve, reject) => {
            const sql = `UPDATE prescriptions SET medication = ?, dosage = ?, instructions = ? WHERE id = ? AND doctorId = ?`;
            db.run(sql, [medication, dosage, instructions, id, doctorId], function(err) {
                if (err) reject(err);
                else resolve(this.changes);
            });
        });
    }

    static findByDoctor(doctorId) {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM prescriptions WHERE doctorId = ? ORDER BY createdAt DESC`;
            db.all(sql, [doctorId], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    static findByPatient(patientId) {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM prescriptions WHERE patientId = ? ORDER BY createdAt DESC`;
            db.all(sql, [patientId], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }
    
    static findById(id) {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM prescriptions WHERE id = ?`;
            db.get(sql, [id], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }
}

module.exports = Prescription;
