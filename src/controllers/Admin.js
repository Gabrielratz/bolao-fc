import {Match, Prediction} from "../database/index.js"
import {Op, col} from 'sequelize'



async function exibirPainel(req, res) {
     
    try{
        const partidasAbertas = await Match.count({
            where: {
                status: "Em andamento"
            }
        })

       const predictionsErros = await Prediction.count({
        include: [{
        model: Match,
        as: 'match',
        required: true,
        where: {
            status: 'Em andamento'
        }
        }],
        where: {
        updatedAt: {
            [Op.gt]: col('match.matchDate')
        }
        }
        })

        return res.render('pages/admin/painel', {partidasAbertas, predictionsErros})
    }
    catch(err){

    }
}

const controllerAdmin = {exibirPainel}
export default controllerAdmin