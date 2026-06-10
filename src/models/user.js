import {sequelize, Sequelize}from '../config/database.js'

const User = sequelize.define('users', {
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
    },
    nameTeam: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
    },
    email: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
    },
    password: {
        type: Sequelize.STRING,
        allowNull: false
    },
    role: {
        type: Sequelize.STRING,
        defaultValue: 'user'
    },
    totalsPoint: {
        type: Sequelize.INTEGER,
        defaultValue: 0
    },
    resetPasswordToken: {
    type: Sequelize.STRING,
    allowNull: true
    },

    resetPasswordExpires: {
    type: Sequelize.DATE,
    allowNull: true
    }
    

})

export default User