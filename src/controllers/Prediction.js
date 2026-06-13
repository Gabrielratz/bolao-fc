import { Prediction, Match, User, Team,  League} from "../database/index.js";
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

    if (!validation.success) {
        return res.status(400).json({
            success: false,
            message: "Preencha corretamente"
        })
    }

    if (!user) {
        return res.status(401).json({
            success: false,
            message: "Você precisa estar logado"
        })
    }

    try {

        const existing = await Prediction.findOne({
            where: {
                matchId,
                userId: user.id
            }
        })

        if (existing) {
            return res.status(400).json({
                success: false,
                message: "Você já possui um palpite nesse jogo"
            })
        }

        const partida = await Match.findByPk(matchId)

        if (!partida) {
            return res.status(404).json({
                success: false,
                message: "Partida não encontrada"
            })
        }

        if (
            partida.matchDate <= agora ||
            partida.status !== 'Não começou'
        ) {
            return res.status(400).json({
                success: false,
                message: "Partida já iniciada, prediction indisponível"
            })
        }

        await Prediction.create({
            ...validation.data,
            matchId,
            userId: user.id
        })

        return res.json({
            success: true,
            message: "Palpite criado com sucesso"
        })

    } catch (err) {

        console.error(err)

        return res.status(500).json({
            success: false,
            message: "Ocorreu um erro"
        })
    }
}


async function editarPalpite(req, res) {
    const user = req.user;
    const matchId = req.params.id;
    const agora = new Date();

    const CreateSchema = z.object({
        homeScorePrediction: z.coerce.number(),
        awayScorePrediction: z.coerce.number()
    });

    const validation = CreateSchema.safeParse(req.body);

    if (!user) {
        return res.status(401).json({
            success: false,
            message: "Você precisa estar logado"
        });
    }

    if (!matchId) {
        return res.status(400).json({
            success: false,
            message: "Partida inválida"
        });
    }

    if (!validation.success) {
        return res.status(400).json({
            success: false,
            message: "Preencha corretamente"
        });
    }

    try {
        const partida = await Match.findOne({
            where: { id: matchId }
        });

        if (!partida) {
            return res.status(404).json({
                success: false,
                message: "Partida não encontrada"
            });
        }
  

   
        if (agora.getTime() >= new Date(partida.matchDate).getTime()) {
            return res.status(403).json({
                success: false,
                message: "Partida já iniciada, palpite indisponível"
            });
        }

        const prediction = await Prediction.findOne({
            where: {
                matchId,
                userId: user.id
            }
        });

        if (!prediction) {
            return res.status(404).json({
                success: false,
                message: "Palpite não encontrado"
            });
        }

        await prediction.update(validation.data);

        return res.json({
            success: true,
            message: "Atualizado com sucesso"
        });

    } catch (err) {
        console.log(err);
        return res.status(500).json({
            success: false,
            message: "Ocorreu um erro no servidor"
        });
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
            order: [['id', 'ASC']]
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
        const prediction = await Prediction.findOne({
            where: {
                id: id
            }
        })
        if(!prediction){
            return req.redirect('/predictions')
        }
        await prediction.destroy()
        req.flash("success_msg", "Excluído com sucesso")
        return res.redirect('/predictions')
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro", err)
        return res.redirect('/predictions')
    }

}

async function exibirPalpites(req, res) {
    const name = req.params.name
    const { page = 1, limit = 15 } = req.query;
    const {offset, limit: pageSize} = getPagination(page, limit)

    if(!name){
        return res.redirect('/ranking')
    }

    try{
    const user = await User.findOne({
        where: {
            name: name
        },
        attributes: ['name', 'nameTeam', 'id'],
        raw: true,
        nest: true
    })
    if(!user){
        return res.redirect('/ranking')
    }

    const { count, rows } = await Prediction.findAndCountAll({
    limit: parseInt(limit),
    offset: parseInt(offset),
    where: {
        userId: user.id
    },
    include: [{
        model: Match,
        as: 'match',
        where: {
            status: {
                [Op.or]: ['Em andamento', 'Encerrado']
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
            }
        ]
    }],
    order: [
        [{ model: Match, as: 'match' }, 'matchDate', 'DESC']
    ],
    raw: true,
    nest: true
})

const partidas = {
    emAndamento: rows.filter(
        prediction => prediction.match.status === 'Em andamento'
    ),
    encerradas: rows.filter(
        prediction => prediction.match.status === 'Encerrado'
    )
}

const pagination = getPagingData(count, rows, page, pageSize)
return res.render('pages/predictions/Predictions',{
    user,
    filtros: req.query,
    data: partidas,
    metadados: {
        totalItems: pagination.totalItems,
        totalPages: pagination.totalPages,
        currentPage: pagination.currentPage,
        pageSize: pagination.pageSize
    },
    
})


}


    catch(err){
        req.flash("error_msg", "Ocorreu um erro", err)
        return res.redirect('/ranking')
    }
}



async function palpitesLiga(req, res) {
    const code = req.params.code
    const { page = 1, limit = 15 } = req.query;
    const {offset, limit: pageSize} = getPagination(page, limit)

    if(!code){
        return res.redirect('/ligas')
    }

    try{
    const liga = await League.findOne({
        where: {
            code: code
        },
        include: [{
            model: User,
            as: 'users',
        }],
        
    })
    if(!liga){
        return res.redirect('/ranking')
    }
    const ligaPlain = liga.get({ plain: true })
    const userIds = liga.users.map(user => user.id)

    

    const { count, rows } = await Prediction.findAndCountAll({
    limit: parseInt(limit),
    offset: parseInt(offset),
    where: {
        userId: {
            [Op.in]: userIds
        }
    },
    include: [{
        model: Match,
        as: 'match',
        where: {
            status: {
                [Op.or]: ['Em andamento', 'Encerrado']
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
            
        ]
        },
        {
            model: User,
            as: 'user',

        }    ],
    order: [
        [{ model: Match, as: 'match' }, 'matchDate', 'DESC']
    ],
    raw: true,
    nest: true
    })
    const partidas = {
    emAndamento: rows.filter(
        prediction => prediction.match.status === 'Em andamento'
    ),
    encerradas: rows.filter(
        prediction => prediction.match.status === 'Encerrado'
    )
}
    const pagination = getPagingData(count, rows, page, pageSize)
    
    return res.render('pages/ligas/predictionLiga',{
    liga: ligaPlain,
    filtros: req.query,
    data: partidas,
    metadados: {
        totalItems: pagination.totalItems,
        totalPages: pagination.totalPages,
        currentPage: pagination.currentPage,
        pageSize: pagination.pageSize
    },
    
})

    


    }
    catch(err){
        return res.redirect('/', console.log)
    }
}


async function palpitesPartida(req, res) {
    const id = req.params.id
    const { page = 1, limit = 15 } = req.query;
    const {offset, limit: pageSize} = getPagination(page, limit)

    if(!id){
        return res.redirect('/todosjogos')
    }

    try{
    const match = await Match.findOne({
        where: {
            id: id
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
            
        ]
    })

    if(!match){
        return res.redirect('/todosjogos')
    }
    const matchPlain = match.get({ plain: true })

    const { count, rows } = await Prediction.findAndCountAll({
    limit: parseInt(limit),
    offset: parseInt(offset),
    include: [{
        model: Match,
        as: 'match',
        where: {
            status: {
                [Op.or]: ['Em andamento', 'Encerrado']
            },
            id: id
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
            
        ]
        },
        {
            model: User,
            as: 'user',

        }],
    order: [
        [{ model: Match, as: 'match' }, 'matchDate', 'DESC']
    ],
    raw: true,
    nest: true
    })

    const partidas = {
    emAndamento: rows.filter(
        prediction => prediction.match.status === 'Em andamento'
    ),
    encerradas: rows.filter(
        prediction => prediction.match.status === 'Encerrado'
    )
    }
    const pagination = getPagingData(count, rows, page, pageSize)
    
    return res.render('pages/jogos/predictionJogos',{
    filtros: req.query,
    match: matchPlain,
    data: partidas,
    metadados: {
        totalItems: pagination.totalItems,
        totalPages: pagination.totalPages,
        currentPage: pagination.currentPage,
        pageSize: pagination.pageSize
    },
    
})

        
    }

    catch(err){
        return res.redirect('/', console.log(err))
    }
}

const controllerPrediction = {excluirPalpite, editarPalpite, mostrarMeusPalpites, criarPalpite, todosPalpites, exibirPalpites, palpitesLiga, palpitesPartida}
export default controllerPrediction