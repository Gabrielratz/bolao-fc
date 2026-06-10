import { Prediction, Match, User, Team} from "../database/index.js";
import {z} from 'zod';
import { getPagination, getPagingData } from '../utils/pagination.js'
import {Op} from 'sequelize'


async function criarPalpite(req, res) {
    const user = req.user
    const matchId = req.params.id
    const agora = new Date()

    const CreateSchema = z.object({
        homeScorePrediction: z.coerce.number(),
        awayScorePrediction: z.coerce.number()
    })
    const validation = CreateSchema.safeParse(req.body)
    
    if(!validation.success){
        req.flash("error_msg", "Preencha corretamente")
        return res.redirect('/predictions')
    }

    if(!user){
        req.flash("error_msg", "Você precisa estar logado")
        return res.redirect("/login")
    }

    if(!matchId){
        req.flash("error_msg", "Partida inválida")
        return res.redirect('/predictions')
    }

    try{

        
        const existing = await Prediction.findAll({
            where: {
                matchId: matchId,
                userId: user.id
            }
        })
        if(existing.length > 0){
        req.flash("error_msg", "Você já possui um palpite nesse jogo")
        return res.redirect('/predictions')
        }

        const partida = await Match.findOne({
            where: {
                id: matchId
            }
        })
        if(!partida){
            return res.redirect('/predictions')
        }
        if (partida.matchDate <= agora){
            req.flash("error_msg", "Partida já iniciada, prediction indisponível")
            return res.redirect('/predictions')
        }
        if(partida.status !== 'Não começou'){
            req.flash("error_msg", "Partida já iniciada, prediction indisponível")
            return res.redirect('/predictions')
        }

        await Prediction.create({
            ...validation.data,
            matchId: matchId,
            userId: user.id
        })
        req.flash("success_msg", "Palpite criado com sucesso")
        return res.redirect('/predictions')

    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro", err)
        return res.redirect('/predictions')
    }
}


async function editarPalpite(req, res) {
    const user = req.user
    const matchId = req.params.id
    const agora = new Date()

    const CreateSchema = z.object({
        homeScorePrediction: z.coerce.number(),
        awayScorePrediction: z.coerce.number()
    })

    const validation = CreateSchema.safeParse(req.body)

    if (!validation.success) {
        req.flash("error_msg", "Preencha corretamente")
        return res.redirect('/predictions')
    }

    if (!user) {
        req.flash("error_msg", "Você precisa estar logado")
        return res.redirect("/login")
    }

    if (!matchId) {
        req.flash("error_msg", "Partida inválida")
        return res.redirect('/predictions')
    }

    try {
        const partida = await Match.findOne({
            where: {
                id: matchId
            }
        })

        if (!partida) {
            req.flash("error_msg", "Partida não encontrada")
            return res.redirect('/predictions')
        }

        if (agora.getTime() >= new Date(partida.matchDate).getTime()) {
            req.flash("error_msg", "Partida já iniciada, prediction indisponível")
            return res.redirect('/predictions')
        }

        const prediction = await Prediction.findOne({
            where: {
                matchId,
                userId: user.id
            }
        })

        if (!prediction) {
            req.flash("error_msg", "Palpite não encontrado")
            return res.redirect('/predictions')
        }

        await prediction.update(validation.data)

        req.flash("success_msg", "Atualizado com sucesso")
        return res.redirect('/predictions')

    } catch (err) {
        console.log(err)
        req.flash("error_msg", "Ocorreu um erro")
        return res.redirect('/predictions')
    }
}
async function mostrarMeusPalpites(req, res) {
    const user = req.user;

    if (!user) {
        return res.redirect('/login');
    }

    const { status } = req.query;

    const predictionWhere = {
        userId: user.id
    };

    try {

    const predictions = await Prediction.findAll({
    where: {
        userId: user.id
    },
    include: [{
        model: Match,
        as: 'match',
        where: {
            status: 'Não começou'
        },
        include: [
            {
                model: Team,
                as: 'homeTeam'
            },
            {
                model: Team,
                as: 'awayTeam'
            }
        ]
    }],
    raw: true,
    nest: true,
    order: [
        [{ model: Match, as: 'match' }, 'matchDate', 'ASC']
    ]
    
});

const predictionsPendentes = predictions.filter(pred =>
    pred.homeScorePrediction === null ||
    pred.homeScorePrediction === undefined ||
    pred.awayScorePrediction === null ||
    pred.awayScorePrediction === undefined
);

const predictionsEnviadas = predictions.filter(pred =>
    pred.homeScorePrediction !== null &&
    pred.homeScorePrediction !== undefined &&
    pred.awayScorePrediction !== null &&
    pred.awayScorePrediction !== undefined
);
    const partidasAbertas = await Match.findAll({
    where: {
        status: 'Não começou'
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
            model: Prediction,
            as: 'prediction',
            required: false,
            where: {
                userId: user.id
            }
        }
    ],
    raw: true,
    nest: true,
    order: [['matchDate', 'ASC']]
});
const matchesWithoutPrediction = partidasAbertas.filter(match =>
    !match.prediction ||
    !match.prediction.id
);
const partidasEncerradas = await Match.findAll({
    where: {
        status: {
            [Op.in]: ['Em andamento', 'Encerrado']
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
            model: Prediction,
            as: 'prediction',
            required: false,
            where: {
                userId: user.id
            }
        }
    ],
    order: [['matchDate', 'DESC']],
    raw: true,
    nest: true
});
    
    return res.render('pages/predictions/meusPredicts', {
    predictionsPendentes,
    predictionsEnviadas,
    matchesWithoutPrediction,
    partidasEncerradas
    });

} catch (err) {
    console.error(err);
    req.flash('error_msg', 'Erro ao carregar palpites');
    return res.redirect('/');
}
}

async function todosPalpites(req, res) {
    const user = req.user;

    if (!user) {
        return res.redirect('/login');
    }
    if(user.role !== 'admin'){
        return res.redirect('/')
    }

    const { page = 1, limit = 15, status } = req.query;
    const {offset, limit: pageSize} = getPagination(page, limit)


    const matchWhere = {};

    if (status) {
        matchWhere.status = status;
    }

    try {
         const {count, rows} = await Prediction.findAndCountAll({
            limit: parseInt(limit),
            offset: parseInt(offset),
            include: [{
                model: Match,
                as: 'match',
                where: matchWhere,
                include: [{
                    
                model: Team,
                as: 'homeTeam'
                },
                {
                model: Team,
                as: 'awayTeam'
                },
                ]
                }, 
                {
                model: User,
                as: 'user'
                }],
            raw: true,
            nest: true,
        });
        const predictions = rows.map(row => ({
        ...row,
        possibleError:
        new Date(row.updatedAt) > new Date(row.match.matchDate) &&
        row.match.status === 'Em andamento'
        }))
        const pagination = getPagingData(count, rows, page, pageSize)
        const filtros = req.query
        return res.render('pages/predictions/todosPredict', {filtros, data: predictions, metadados: {
             totalItems: pagination.totalItems,
            totalPages: pagination.totalPages,
            currentPage: pagination.currentPage,
            pageSize: pagination.pageSize
        }})
    } catch (err) {
        console.error(err);
        req.flash("error_msg", "Erro ao buscar palpites");
        return res.redirect('/');
    }
}

async function excluirPalpite(req, res) {
    const user = req.user;

    if (!user) {
        return res.redirect('/login');
    }
    if(user.role !== 'admin'){
        return res.redirect('/')
    }

    const id = req.params.id

    try{
        const prediction = await Prediction.findAll({
            where: {
                id: id
            }
        })
        if(!prediction){
            return req.redirect('/predictions')
        }
        await prediction.destroy()
        req.flash("error_msg", "Excluído com sucesso")
        return res.redirect('/predictions')
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro")
        return res.redirect('/predictions')
    }

}


const controllerPrediction = {excluirPalpite, editarPalpite, mostrarMeusPalpites, criarPalpite, todosPalpites}
export default controllerPrediction