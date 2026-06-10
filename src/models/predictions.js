import {sequelize, Sequelize}from '../config/database.js'

const Prediction = sequelize.define('predictions', {
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        
    },
    matchId: {
        type: Sequelize.INTEGER,
        allowNull: false
    },
    homeScorePrediction: {
        type: Sequelize.INTEGER,
        allowNull: false
    },
    awayScorePrediction: {
        type: Sequelize.INTEGER,
        allowNull: false
    },
    pointsEarned: {
        type: Sequelize.INTEGER,
        allowNull: true
    }
})

export default Prediction