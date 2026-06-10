import {sequelize, Sequelize}from '../config/database.js'

const LeagueMember = sequelize.define('leagueMembers', {
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    leagueId: {
        type: Sequelize.INTEGER,
        allowNull: false
    },
    userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        unique: true
    },
    role: {
        type: Sequelize.STRING,
        allowNull: false
    },
    totalPoints: {
        type: Sequelize.INTEGER,
        defaultValue: 0
    }
})


export default LeagueMember