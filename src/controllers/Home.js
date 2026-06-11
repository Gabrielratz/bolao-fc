import {Match, User, Team, Stadium} from "../database/index.js"
import {Op} from "sequelize"

async function exibirHome(req, res) {
    try{
        const users = await User.findAll({
            attributes: ['id', 'name', 'nameTeam', 'totalsPoint'],
            order:  [['totalsPoint', 'DESC']],
            limit: 5,
            nest: true,
            raw: true
        })


        const inicioDia = new Date()
         inicioDia.setHours(0, 0, 0, 0)

        const fimDia = new Date()
         fimDia.setHours(23, 59, 59, 999)

        const matches = await Match.findAll({
        where: {
            matchDate: {
                [Op.between]: [inicioDia, fimDia]
            }
        },
        include: [
            {
                model: Team,
                as: 'homeTeam'
            },
            {
                model: Team,
                as: 'awayTeam'
            }, 
            {
                model: Stadium
            }
        ],
        order: [['matchDate', 'ASC']],
            nest: true,
            raw: true
        })
        matches.forEach(match => {

        if(match.status === 'Em andamento'){
        match.statusClass = 'live'
        }

        else if(match.status === 'Encerrado'){
        match.statusClass = 'finished'
        }

        else{
        match.statusClass = 'scheduled'
        }

        } )
       console.log(new Date().toString())
        console.log(Intl.DateTimeFormat().resolvedOptions().timeZone)
        return res.render('home', {users, matches})
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro", err)
        return res.redirect('/login')
    }

    
}

export default exibirHome