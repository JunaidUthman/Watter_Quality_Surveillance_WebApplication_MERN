const SensorData = require('../models/SensorData');

// @desc    Get sensor statistics (Averages, Anomaly counts)
// @route   GET /api/reports/stats?period=week
// @access  Public
exports.getStats = async (req, res) => {
    try {
        const { period } = req.query;
        let startDate = new Date();

        // Determine the start date based on the period
        if (period === 'week') {
            startDate.setDate(startDate.getDate() - 7);
        } else if (period === 'month') {
            startDate.setMonth(startDate.getMonth() - 1);
        } else {
            // Default to last 24 hours if not specified or unknown
            startDate.setHours(startDate.getHours() - 24);
        }

        const stats = await SensorData.aggregate([
            {
                $match: {
                    timestamp: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: null,
                    avgPh: { $avg: '$ph' },
                    avgTemp: { $avg: '$temperature' },
                    avgTurb: { $avg: '$turbidity' },
                    totalReadings: { $sum: 1 },
                    anomalies: {
                        $sum: {
                            $cond: [{ $eq: ['$status', 'POLLUÉE'] }, 1, 0]
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    avgPh: { $round: ['$avgPh', 2] },
                    avgTemp: { $round: ['$avgTemp', 2] },
                    avgTurb: { $round: ['$avgTurb', 2] },
                    totalReadings: 1,
                    anomalies: 1,
                    systemRunningTimeLabel: {
                        $concat: [{ $toString: '$totalReadings' }, " samples recorded"]
                    }
                }
            }
        ]);

        // Return an empty summary if no data found
        const result = stats.length > 0 ? stats[0] : {
            avgPh: 0,
            avgTemp: 0,
            avgTurb: 0,
            totalReadings: 0,
            anomalies: 0,
            systemRunningTimeLabel: "0 samples recorded"
        };

        res.status(200).json({
            success: true,
            period: period || '24h',
            data: result
        });
    } catch (err) {
        console.error('Aggregation error:', err);
        res.status(500).json({
            success: false,
            error: 'Server Error during statistics calculation'
        });
    }
};
