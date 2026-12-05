const express = require('express');
const router = express.Router();
const authenticateUser = require('../middleware/authenticateUser');
const claimController = require('../controller/paymentProcessController');

// -----------------------------------------------------------------------------------------------

router.get('/pr-ids', claimController.getPrIds);
router.get('/claims/:prId', claimController.getClaimsByPrId);
router.put('/update/:id', authenticateUser, claimController.updateClaim);
router.put('/update-multiple', authenticateUser, claimController.updateMultipleClaims);

// -----------------------------------------------------------------------------------------------

module.exports = router;