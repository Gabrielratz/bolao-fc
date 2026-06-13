import { positive } from 'zod'
import {League, User, LeagueMember, Match, Team, Prediction} from '../database/index.js'
import { Op } from 'sequelize'
import { getPagination, getPagingData } from '../utils/pagination.js'
import { Sequelize, sequelize } from '../config/database.js'

async function homeUser(req, res) {
    try{
        const user = await User.findByPk(req.user.id, {
        include: [{
        model: League,
        as: 'leagues',
        attributes: ['id', 'name', 'code']
        }]
        })
        if(!user){
            return res.redirect('/login')
        }
       const rankings = []
        const globalRanking = await User.findAll({
    attributes: ['id', 'totalsPoint'],
    order: [['totalsPoint', 'DESC']]
    })

    const globalPosition = globalRanking.findIndex(
    user => user.id === req.user.id
    ) + 1

    const global = []
    global.push({
    leagueName: '🌎 Global',
    position: globalPosition,
    })
for (const league of user.leagues) {

    const rankingLeague = await League.findByPk(league.id, {
        include: [{
            model: User,
            as: 'users',
            attributes: ['id'],
            through: {
                attributes: ['totalPoints']
            }
        }],
        order: [
            [{ model: User, as: 'users' }, LeagueMember, 'totalPoints', 'DESC']
        ]
    })

    const position = rankingLeague.users.findIndex(
        member => member.id === req.user.id
    ) + 1

    rankings.push({
        leagueName: league.name,
        position,
        code: league.code
    })
    }
    


    const proximasPartidas = await Match.findAll({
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
        ],
        limit: 4,
        order: [['matchDate', 'ASC']],
            nest: true,
            raw: true
        })

   const ultimosPredictions = await Prediction.findAll({
    where: {
        userId: req.user.id
    },
    include: [{
        model: Match,
        as: 'match',
        where: {
            status: 'Encerrado'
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
    limit: 5,
    raw: true,
    nest: true
    })

    const cravadas = await Prediction.count({
        where: {
            userId: req.user.id,
            pointsEarned: 10
        }
    })
    const acertos = await Prediction.count({
    where: {
        userId: req.user.id,
        pointsEarned: {
            [Op.gt]: 0
        }
    }
    });

    const erros = await Prediction.count({
        where: {
            userId: req.user.id,
            pointsEarned: 0
        }
    })

    return res.render('pages/user/home', {rankings, proximasPartidas, ultimosPredictions, cravadas, erros, acertos, global})
    }
    catch(err){
        req.flash('error_msg', "Ocorreu um erro")
        return res.redirect('/')
    }
}


async function rankingGeral(req, res) {
    const { page = 1, limit = 20 } = req.query;

    const { offset, limit: pageSize } = getPagination(page, limit);

    try {

        const { count, rows } = await User.findAndCountAll({
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['totalsPoint', 'DESC']],
            attributes: [
                'id',
                'name',
                'nameTeam',
                'totalsPoint',
            
            ]
        });

        const cravadas = await Prediction.findAll({
            attributes: [
                'userId',
                [
                    Sequelize.fn('COUNT', Sequelize.col('id')),
                    'totalCravadas'
                ]
            ],
            where: {
                pointsEarned: 10 // ajuste para sua regra de cravada
            },
            group: ['userId'],
            raw: true
        });

        const mapaCravadas = {};

        cravadas.forEach(item => {
            mapaCravadas[item.userId] = Number(item.totalCravadas);
        });

        const ranking = rows.map((user, index) => ({
            ...user.get({ plain: true }),
            posicao: offset + index + 1,
            totalCravadas: mapaCravadas[user.id] || 0,
             
        }));
        let meuRanking = null;

        if (req.user) {

            // Busca o usuário atualizado
            const usuario = await User.findByPk(req.user.id, {
                attributes: ['id', 'name', 'nameTeam', 'totalsPoint']
            });

            // Conta as cravadas
            const totalCravadas = await Prediction.count({
                where: {
                    userId: req.user.id,
                    pointsEarned: 10 // ajuste conforme sua regra de cravada
                }
            });

            // Descobre a posição dele
            const posicao =
                await User.count({
                    where: {
                        totalsPoint: {
                            [Op.gt]: usuario.totalsPoint
                        }
                    }
                }) + 1;

            meuRanking = {
                posicao,
                totalCravadas,
                totalsPoint: usuario.totalsPoint,
                nameTeam: usuario.nameTeam
            };
        }

        const pagination = getPagingData(
            count,
            ranking,
            page,
            pageSize
        );

        return res.render('pages/ranking/ranking', {
            data: ranking,
            meuRanking,
            metadados: {
                totalItems: pagination.totalItems,
                totalPages: pagination.totalPages,
                currentPage: pagination.currentPage,
                pageSize: pagination.pageSize
            }
        });

    } catch (error) {
        console.log(error);
        return res.redirect('/');
    }
}

async function editTeam(req, res) {
    const user = req.user

    if(user){
        return res.redirect('/login')
    }

    return res.render('pages/user/editarConta', {user})
}


const controllerStaticPages = {homeUser, rankingGeral, editTeam}
export default controllerStaticPages