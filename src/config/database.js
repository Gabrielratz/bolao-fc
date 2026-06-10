import 'dotenv/config'
import Sequelize from 'sequelize'

const sequelize = new Sequelize(
    process.env.DATABASE_URL,
    {
    
   
    dialect: 'postgres',
     dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false // importante pra Neon
      }
    }
    })

    sequelize.authenticate().then(()=>{
    console.log("Conectado ao banco de dados")
}).catch((err)=>{
    console.log("Erro ao conectar ao banco de dados", err)
})


export 
{Sequelize, sequelize}