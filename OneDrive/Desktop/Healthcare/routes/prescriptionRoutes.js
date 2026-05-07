const express = require('express');
const router = express.Router();
const prescriptionController = require('../controllers/prescriptionController');
const { authenticate, authorizeRole } = require('../middleware/authMiddleware');

router.use(authenticate);

router.post('/', authorizeRole('Doctor'), prescriptionController.createPrescription);
router.put('/:id', authorizeRole('Doctor'), prescriptionController.updatePrescription);
router.get('/', prescriptionController.getPrescriptions);
router.get('/:id', prescriptionController.getPrescriptionDetails);

module.exports = router;
