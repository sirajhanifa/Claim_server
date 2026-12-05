const ClaimEntry = require('../models/claimEntries');
const User = require('../models/user');
const Academic = require('../models/academic');

// -----------------------------------------------------------------------------------------------------------------

// Handles payment report batches and claim status updates for finance team   

const getBatches = async (req, res) => {

    try {
        const activeAcademic = await Academic.findOne({ active_sem: true });
        const matchQuery = activeAcademic
            ? { academic_sem_label: activeAcademic.academic_sem_label }
            : null;
        if (!matchQuery) return res.json([]);

        const batches = await ClaimEntry.aggregate([
            {
                $match: {
                    ...matchQuery,
                    status: { $in: ["Processed", "Submitted", "Credited"] },
                    payment_report_id: { $ne: null }
                }
            },
            {
                $group: {
                    _id: "$payment_report_id",
                    claims: { $push: "$$ROOT" },
                    count: { $sum: 1 },
                    processedDates: { $push: "$processed_date" },
                    submittedDates: { $push: "$submitted_date" },
                    creditedDates: { $push: "$credited_date" }
                }
            },
            {
                $project: {
                    payment_report_id: "$_id",
                    count: 1,
                    batchStatus: {
                        $cond: [
                            { $in: ["Processed", "$claims.status"] },
                            "Processed",
                            {
                                $cond: [
                                    { $in: ["Submitted", "$claims.status"] },
                                    "Submitted",
                                    "Credited"
                                ]
                            }
                        ]
                    },
                    batchDate: {
                        $switch: {
                            branches: [
                                {
                                    case: { $in: ["Credited", "$claims.status"] },
                                    then: { $max: "$creditedDates" }
                                },
                                {
                                    case: { $in: ["Submitted", "$claims.status"] },
                                    then: { $max: "$submittedDates" }
                                },
                                {
                                    case: { $in: ["Processed", "$claims.status"] },
                                    then: { $max: "$processedDates" }
                                }
                            ],
                            default: null
                        }
                    }
                }
            },
            { $sort: { batchDate: -1 } }
        ]);
        res.json(batches);
    } catch (err) {
        console.error('Error fetching batches:', err);
        res.status(500).json({ error: "Failed to fetch batches" });
    }
};

// -----------------------------------------------------------------------------------------------------------------

// Returns ALL claims for a given batch 

const getClaimsByBatch = async (req, res) => {
    try {
        const activeAcademic = await Academic.findOne({ active_sem: true });
        if (!activeAcademic) return res.json({ processedCount: 0, claims: [] });

        const allClaims = await ClaimEntry.aggregate([
            {
                $match: {
                    payment_report_id: req.params.prId,
                    academic_sem_label: activeAcademic.academic_sem_label
                }
            },
            { $sort: { staff_name: 1 } }
        ]);
        const processedCount = allClaims.filter(c => c.status === "Processed").length;
        res.json({ processedCount, claims: allClaims });
    } catch (err) {
        console.error('Error fetching claims by batch : ', err);
        res.status(500).json({ error: "Failed to fetch claims" });
    }
};

// -----------------------------------------------------------------------------------------------------------------

// Updates status of ALL claims in a batch from "Processed" → "Submitted" (for payment processing)

const updateClaimsByBatch = async (req, res) => {
    try {
        const activeAcademic = await Academic.findOne({ active_sem: true });
        if (!activeAcademic) {
            return res.status(404).json({ message: "No active academic semester found." });
        }

        const result = await ClaimEntry.updateMany(
            {
                payment_report_id: req.params.prId,
                status: "Processed",
                academic_sem_label: activeAcademic.academic_sem_label
            },
            {
                $set: {
                    status: "Submitted",
                    submitted_date: new Date(),
                    editedBy: req.user._id
                }
            }
        );
        if (result.modifiedCount === 0)
            return res.status(404).json({ message: "No 'Processed' claims found" });
        res.json({ message: `Updated ${result.modifiedCount} claims to 'Submitted'`, modifiedCount: result.modifiedCount });
    } catch (err) {
        res.status(500).json({ error: "Failed to update status" });
    }
}

// -----------------------------------------------------------------------------------------------------------------

module.exports = { getBatches, getClaimsByBatch, updateClaimsByBatch };