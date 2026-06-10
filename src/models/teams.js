import {sequelize, Sequelize}from '../config/database.js'

const Team = sequelize.define('teams', {
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: Sequelize.STRING,
        allowNull: false
    },
    code: {
        type: Sequelize.STRING,
        allowNull: false
    },
    flag: {
        type: Sequelize.STRING,
        allowNull: true
    },
    group: {
        type: Sequelize.STRING,
        allowNull: true
    }
})

export default Team