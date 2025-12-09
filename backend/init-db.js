const sequelize = require('./src/config/db');
const Event = require('./src/models/Event');
const TrackPoint = require('./src/models/TrackPoint');
const Media = require('./src/models/Media');

async function initDb() {
    try {
        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        // Sync all models
        // alter: true checks what is the current state of the table in the database
        // (which columns it has, what are their data types, etc), and then performs the
        // necessary changes in the table to make it match the model.
        await sequelize.sync({ alter: true });

        console.log('All models were synchronized successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Unable to connect to the database:', error);
        process.exit(1);
    }
}

initDb();
