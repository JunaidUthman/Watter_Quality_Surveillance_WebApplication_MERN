const SensorData = require('../models/SensorData');
const Sensor = require('../models/Sensor');
const Actuator = require('../models/Actuator');

// @desc    Get sensor statistics (Averages, Anomaly counts)
// @route   GET /api/reports/stats?period=week
// @access  Public
exports.getStats = async (req, res) => {
    try {
        const { period, startDate: customStart, endDate: customEnd } = req.query;
        let startDate;
        let endDate = customEnd ? new Date(customEnd) : new Date();

        endDate.setHours(23, 59, 59, 999);

        if (customStart) {
            startDate = new Date(customStart);
            startDate.setHours(0, 0, 0, 0);
        } else {
            startDate = new Date();
            if (period === 'week') {
                startDate.setDate(startDate.getDate() - 7);
            } else if (period === 'month') {
                startDate.setMonth(startDate.getMonth() - 1);
            } else if (period === 'year') {
                startDate.setFullYear(startDate.getFullYear() - 1);
            } else {
                startDate.setHours(startDate.getHours() - 24);
            }
        }

        const stats = await SensorData.aggregate([
            {
                $match: {
                    timestamp: { $gte: startDate, $lte: endDate }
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

        const result = stats.length > 0 ? stats[0] : {
            avgPh: 0,
            avgTemp: 0,
            avgTurb: 0,
            totalReadings: 0,
            anomalies: 0,
            systemRunningTimeLabel: "0 samples recorded"
        };

        // Determine history resolution (Hour for short periods, Day for long)
        // This makes charts look "wavy" and technical like the dashboard
        const diffDays = (endDate - startDate) / (1000 * 60 * 60 * 24);
        const dateFormat = diffDays > 32 ? "%Y-%m-%d" : "%Y-%m-%d %H:00";

        const history = await SensorData.aggregate([
            {
                $match: {
                    timestamp: { $gte: startDate, $lte: endDate }
                }
            },
            {
                $group: {
                    _id: { $dateToString: { format: dateFormat, date: "$timestamp" } },
                    avgPh: { $avg: '$ph' },
                    avgTemp: { $avg: '$temperature' },
                    avgTurb: { $avg: '$turbidity' }
                }
            },
            { $sort: { _id: 1 } },
            {
                $project: {
                    date: "$_id",
                    _id: 0,
                    avgPh: { $round: ['$avgPh', 2] },
                    avgTemp: { $round: ['$avgTemp', 2] },
                    avgTurb: { $round: ['$avgTurb', 2] }
                }
            }
        ]);

        const sensors = await Sensor.find();
        const actuators = await Actuator.find();

        res.status(200).json({
            success: true,
            period: period || '24h',
            dateRange: {
                start: startDate.toISOString(),
                end: endDate.toISOString()
            },
            data: {
                ...result,
                history,
                sensors,
                actuators
            }
        });
    } catch (err) {
        console.error('Aggregation error:', err);
        res.status(500).json({
            success: false,
            error: 'Server Error during statistics calculation'
        });
    }
};
