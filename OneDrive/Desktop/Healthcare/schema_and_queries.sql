

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT CHECK(role IN ('Doctor', 'Patient')) NOT NULL
);

CREATE TABLE IF NOT EXISTS prescriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    doctorId INTEGER NOT NULL,
    patientId INTEGER NOT NULL,
    medication TEXT NOT NULL,
    dosage TEXT NOT NULL,
    instructions TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (doctorId) REFERENCES users(id),
    FOREIGN KEY (patientId) REFERENCES users(id)
);



INSERT INTO users (name, email, password, role) 
VALUES ('Dr. Sarah', 'dr.sarah@hospital.com', '$2b$10$hashedpassword123', 'Doctor');

INSERT INTO users (name, email, password, role) 
VALUES ('John Doe', 'john@example.com', '$2b$10$hashedpassword456', 'Patient');


SELECT * FROM users WHERE email = 'dr.sarah@hospital.com';

INSERT INTO prescriptions (doctorId, patientId, medication, dosage, instructions) 
VALUES (1, 2, 'Cipla', '500mg twice a day', 'Take after meals for 7 days');


SELECT * FROM prescriptions 
WHERE doctorId = 1 
ORDER BY createdAt DESC;


SELECT * FROM prescriptions 
WHERE patientId = 2 
ORDER BY createdAt DESC;


UPDATE prescriptions 
SET medication = 'Ibuprofen', dosage = '400mg as needed', instructions = 'Take for pain' 
WHERE id = 1 AND doctorId = 1;

SELECT p.id, d.name AS DoctorName, pt.name AS PatientName, p.medication, p.dosage, p.instructions, p.createdAt 
FROM prescriptions p
JOIN users d ON p.doctorId = d.id
JOIN users pt ON p.patientId = pt.id
WHERE p.id = 1;
