import {sequelize, Sequelize}from '../config/database.js'

const League = sequelize.define('leagues', {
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
        allowNull: false,
        unique: true
    },
    description: {
        type: Sequelize.STRING,
        allowNull: false
    },
    ownerId: {
        type: Sequelize.INTEGER,
        allowNull: false
    },
    isPrivate: {
        type: Sequelize.BOOLEAN,
        defaultValue: 'false'
    }
})

export default League