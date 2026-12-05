const express = require('express');
const { unSubmittedClaims, submitClaims, claimDelete, updateClaimAmount } = require('../controller/claimSubmissionController');
const authenticateUser = require('../middleware/authenticateUser');
const router = express.Router();

// -----------------------------------------------------------------------------------------------

router.get('/unSubmittedClaims', unSubmittedClaims)
router.put('/submitClaims', authenticateUser, submitClaims)
router.delete("/claimDelete/:id", claimDelete)
router.put('/updateClaim/:id', authenticateUser, updateClaimAmount);  

// -----------------------------------------------------------------------------------------------

module.exports = router;