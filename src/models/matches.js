import {sequelize, Sequelize}from '../config/database.js'


const Match = sequelize.define('matches', {
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    worldCupId: {
        type: Sequelize.INTEGER,
        allowNull: false
    },
    homeTeamId: {
        type: Sequelize.INTEGER,
        allowNull: false
    },
    awayTeamId: {
        type: Sequelize.INTEGER,
        allowNull: false
    },
    stage: {
        type: Sequelize.STRING,
        allowNull: false
    },
    matchDate: {
        type: Sequelize.DATE,
        allowNull: false
    },
    stadiumId: {
        type: Sequelize.INTEGER,
        allowNull: false
    },
    homeScore: {
        type: Sequelize.INTEGER,
        allowNull: true
    },
    awayScore: {
        type: Sequelize.INTEGER,
        allowNull: true
    },
    status: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: "Não começou"
    }
})


export default Match