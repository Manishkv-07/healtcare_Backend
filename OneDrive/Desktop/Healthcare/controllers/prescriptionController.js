const Prescription = require('../models/Prescription');
const User = require('../models/User');

exports.createPrescription = async (req, res) => {
    try {
        const { patientId, medication, dosage, instructions } = req.body;
        const doctorId = req.user.id;

        if (!patientId || !medication || !dosage) {
            return res.status(400).json({ error: 'Patient ID, medication, and dosage are required.' });
        }

        const patient = await User.findById(patientId);
        if (!patient || patient.role !== 'Patient') {
            return res.status(400).json({ error: 'Valid Patient ID is required.' });
        }

        const prescriptionId = await Prescription.create(doctorId, patientId, medication, dosage, instructions);
        res.status(201).json({ message: 'Prescription created successfully', prescriptionId });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error.' });
    }
};

exports.updatePrescription = async (req, res) => {
    try {
        const { id } = req.params;
        const { medication, dosage, instructions } = req.body;
        const doctorId = req.user.id;

        if (!medication && !dosage && !instructions) {
            return res.status(400).json({ error: 'At least one field is required to update.' });
        }

        const prescription = await Prescription.findById(id);
        if (!prescription) {
            return res.status(404).json({ error: 'Prescription not found.' });
        }

        if (prescription.doctorId !== doctorId) {
            return res.status(403).json({ error: 'You can only update prescriptions created by you.' });
        }

        const updatedMedication = medication || prescription.medication;
        const updatedDosage = dosage || prescription.dosage;
        const updatedInstructions = instructions || prescription.instructions;

        const changes = await Prescription.update(id, doctorId, updatedMedication, updatedDosage, updatedInstructions);
        if (changes > 0) {
            res.json({ message: 'Prescription updated successfully' });
        } else {
            res.status(400).json({ error: 'Could not update prescription.' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Internal server error.' });
    }
};

exports.getPrescriptions = async (req, res) => {
    try {
        const { role, id } = req.user;

        let prescriptions = [];
        if (role === 'Doctor') {
            prescriptions = await Prescription.findByDoctor(id);
        } else if (role === 'Patient') {
            prescriptions = await Prescription.findByPatient(id);
        }

        res.json(prescriptions);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error.' });
    }
};

exports.getPrescriptionDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const role = req.user.role;

        const prescription = await Prescription.findById(id);
        if (!prescription) {
            return res.status(404).json({ error: 'Prescription not found.' });
        }

        if (role === 'Doctor' && prescription.doctorId !== userId) {
            return res.status(403).json({ error: 'Access denied.' });
        }

        if (role === 'Patient' && prescription.patientId !== userId) {
            return res.status(403).json({ error: 'Access denied.' });
        }

        res.json(prescription);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error.' });
    }
};
