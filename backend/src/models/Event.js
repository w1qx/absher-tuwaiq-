const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Event = sequelize.define('Event', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    drone_id: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    type: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    risk_level: {
        type: DataTypes.ENUM('suspect', 'danger', 'critical'),
        allowNull: false,
        defaultValue: 'suspect',
    },
    latitude: {
        type: DataTypes.DOUBLE,
        allowNull: false,
    },
    longitude: {
        type: DataTypes.DOUBLE,
        allowNull: false,
    },
    temperature_value: {
        type: DataTypes.FLOAT,
        allowNull: true,
    },
    image_media_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    meta: {
        type: DataTypes.JSON,
        allowNull: true,
    },
}, {
    tableName: 'events',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
});

module.exports = Event;
