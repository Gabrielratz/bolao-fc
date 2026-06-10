import {sequelize, Sequelize}from '../config/database.js'

const WorldCup = sequelize.define('worldCups', {
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    year: {
        type: Sequelize.INTEGER,
        allowNull: false
    },
    hostCountry: {
        type: Sequelize.STRING,
        allowNull: false
    },
    startDate: {
        type: Sequelize.DATE,
        allowNull: false
    },
    endDate: {
        type: Sequelize.DATE,
        allowNull: false
    }
})

export default WorldCup