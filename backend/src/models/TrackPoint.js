const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const TrackPoint = sequelize.define('TrackPoint', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    drone_id: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    latitude: {
        type: DataTypes.DOUBLE,
        allowNull: false,
    },
    longitude: {
        type: DataTypes.DOUBLE,
        allowNull: false,
    },
    altitude: {
        type: DataTypes.FLOAT,
        allowNull: true,
    },
    speed: {
        type: DataTypes.FLOAT,
        allowNull: true,
    },
    battery: {
        type: DataTypes.FLOAT,
        allowNull: true,
    },
}, {
    tableName: 'track_points',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
});

module.exports = TrackPoint;
