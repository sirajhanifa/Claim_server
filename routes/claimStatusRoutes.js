const express = require('express');
const router = express.Router();
const authenticateUser = require('../middleware/authenticateUser');
const { getBatches, getClaimsByBatch, updateClaimsByBatch} = require('../controller/claimStatusController');

// -----------------------------------------------------------------------------------------------

router.get('/batches', getBatches);
router.get('/claims/batch/:prId', getClaimsByBatch);
router.put('/claims/batch/:prId', authenticateUser, updateClaimsByBatch);

// -----------------------------------------------------------------------------------------------

module.exports = router;