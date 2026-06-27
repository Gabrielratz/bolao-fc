import { Match, WorldCup, Team, Stadium, Prediction, LeagueMember, User } from "../database/index.js";
import {z} from 'zod';
import {Op} from 'sequelize'
import { getPagination, getPagingData } from '../utils/pagination.js'
import {sequelize} from '../config/database.js'

function calculatePoints(
    predictedHome,
    predictedAway,
    realHome,
    realAway
) {
    // 10 pontos - placar exato
    if (
        predictedHome === realHome &&
        predictedAway === realAway
    ) {
        return 10
    }

    const predictedDiff = predictedHome - predictedAway
    const realDiff = realHome - realAway

    const predictedWinner =
        predictedDiff > 0 ? 'home' :
        predictedDiff < 0 ? 'away' :
        'draw'

    const realWinner =
        realDiff > 0 ? 'home' :
        realDiff < 0 ? 'away' :
        'draw'

    // 6 pontos - acertou vencedor e saldo (exceto empates)
    if (
        predictedWinner === realWinner &&
        predictedWinner !== 'draw' &&
        predictedDiff === realDiff
    ) {
        return 6
    }

    // 4 pontos - acertou apenas o resultado
    if (predictedWinner === realWinner) {
        return 4
    }

    return 0
}


async function criarJogo(req, res) {
    const user = req.user 
    const worldCupId = req.params.id
    if(!user){
        req.flash("error_msg", "Você precisa estar logado")
        res.redirect('/jogos')
    }
    if(user.role !== 'admin'){
        req.flash("error_msg", "Não tem autorização para mudar")
        res.redirect('/jogos')
    }
    

    const CreateSchema = z.object({
        homeTeamId: z.coerce.number(),
        awayTeamId: z.coerce.number(),
        stadiumId: z.coerce.number(),
        stage: z.string(),
        matchDate: z.coerce.date(),
    })

    const validation = CreateSchema.safeParse(req.body)
    if(!validation.success){
        req.flash("error_msg", "Preencha as informações correta")
        return res.redirect('/jogos')
    }

    if(validation.data.homeTeamId === validation.data.awayTeamId){
        req.flash("error_msg", "Não criar jogos do mesmo time")
        return res.redirect('/jogos')
    }
    console.log(validation.data.matchDate)

    try{
        
        const jogo = await Match.create({
            ...validation.data,
            worldCupId: worldCupId
        })

        req.flash("success_msg", "Jogo criado com sucesso")
        return res.redirect(req.headers.referer || '/jogos')
        
    }
    catch(err){
        req.flash("error_msg", `Ocorreu um erro`, err)
        return res.redirect('/jogos')
    }
}

async function excluirJogo(req, res) {
    const id = req.params.id
    if(!id){
        req.flash("error_msg", "Jogo inválido")
        return res.redirect('/jogos')
    }

    const user = req.user
    if(!user){
        req.flash("error_msg", "Por favor faça o login")
        return res.redirect('/login')
    }
    if(user.role !== 'admin'){
        req.flash("error_msg", "Você não tem autorização")
        return res.redirect('/jogos')
    }
    try{
        const jogo = await Match.findOne({
            where: {
                id: id
            }
        })
        if(!jogo){
            req.flash("error_msg", "Jogo inválido")
            return res.redirect('/jogos')
        }

        //SUBTRAIR PONTOS
        const predictions = await Prediction.findAll({
        where: {
        matchId: jogo.id
        }
        })
       
        const userPoints = {}

        for (const prediction of predictions) {

        userPoints[prediction.userId] =
        (userPoints[prediction.userId] || 0)
        + prediction.pointsEarned
        }

        for (const userId of Object.keys(userPoints)) {

    const points = userPoints[userId]

    await User.increment(
        {
            totalsPoint: -points
        },
        {
            where: {
                id: userId
            }
        }
    )

    await LeagueMember.increment(
        {
            totalPoints: -points
        },
        {
            where: {
                userId
            }
        }
    )
    }








        await jogo.destroy()
        req.flash("success_msg", "Jogo excluído com sucesso")
        return res.redirect('/jogos')
        }
    catch(err){
        req.flash("error_msg", `Ocorreu um erro ${err}`)
        return res.redirect('/jogos')
    }
}

async function todosJogos(req, res) {
    const {page=1, limit=15, status} = req.query
    const {offset, limit: pageSize} = getPagination(page, limit)
    const where = {}
    if (status) {
         where.status = {
        [Op.iLike]: `%${status}%`
        }
        }

    try{
        const {count, rows} = await Match.findAndCountAll({
            where,
            limit: limit,
            order: [['matchDate', 'ASC']],
            offset: parseInt(offset),
            include: [{
                model: Team,
                as: 'homeTeam'
                },
                {
                model: Team,
                as: 'awayTeam'
                }],
            raw: true,
            nest: true,
            
        })
        const stadium = await Stadium.findAll(
            {raw: true, 
            nest: true}
        )
        const pagination = getPagingData(count, rows, page, pageSize)
        const filtros = req.query
        
        return res.render('pages/jogos/todosJogos', {filtros, data: rows, stadium, metadados: {
             totalItems: pagination.totalItems,
            totalPages: pagination.totalPages,
            currentPage: pagination.currentPage,
            pageSize: pagination.pageSize
        }})
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro")
        return res.redirect('/')
    }
}

async function editarJogo(req, res) {
    const user = req.user 
    const id = req.params.id

    if(!user){
        req.flash("error_msg", "Você precisa estar logado")
        res.redirect('/jogos')
    }
    if(user.role !== 'admin'){
        req.flash("error_msg", "Não tem autorização para mudar")
        res.redirect('/jogos')
    }

    const CreateSchema = z.object({
        stadiumId: z.coerce.number(),
        stage: z.string(),
        matchDate: z.coerce.date(),
    })

    const validation = CreateSchema.safeParse(req.body)
    if(!validation.success){
        req.flash("error_msg", "Preencha as informações correta")
        return res.redirect('/jogos')
    }

    try{
        const jogo = await Match.findOne({
            where: {
                id: id
            }
        })
        if(!jogo){
            req.flash("success_msg", "Jogo inexistente")
            return res.redirect('/jogo')
        }
        await jogo.update({
            ...validation.data
        })
        req.flash("success_msg", "Atualizado com sucesso")
        return res.redirect('/jogos')
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro")
        return res.redirect('/jogos')
    }
}

async function atualizarPlacar(req, res) {
    const emptyToUndefined = (v) => {
    if (v === "" || v === null || v === undefined) return undefined;
    const n = Number(v);
    return Number.isNaN(n) ? undefined : n;
    };

    const CreateSchema = z.object({
        homeScore: z.coerce.number(),
        awayScore: z.coerce.number(),
        homeScorePos: z.preprocess(
         emptyToUndefined,
        z.coerce.number().optional()
        ),

        awayScorePos: z.preprocess(
         emptyToUndefined,
         z.coerce.number().optional()
        ),

        homeScorePen: z.preprocess(
         emptyToUndefined,
        z.coerce.number().optional()
        ),

        awayScorePen: z.preprocess(
         emptyToUndefined,
         z.coerce.number().optional()
        ),
    })
    const validation = CreateSchema.safeParse(req.body)
    if(!validation.success){
        console.log(validation.error.format());
        console.log(validation.error.issues);
        req.flash("error_msg", "Preencha corretamente")
        return res.redirect('/jogos')
    }
    const user = req.user
    if(!user){
        res.redirect('login')
    }
    if(user.role !== 'admin'){
        req.flash("error_msg", "Você não tem autorização")
        return res.redirect('/jogos')
    }
    const id = req.params.id
    const transaction = await sequelize.transaction()

    const homeScore = validation.data.homeScore
    const awayScore = validation.data.awayScore

    try{
        const jogo = await Match.findOne({
            where: {
                id
            }
        })
        if(!jogo){
            req.flash("error_msg", "Jogo inexistente")
            return res.redirect('/jogos')
        }
        await jogo.update({
            ...validation.data,
            status: "Encerrado"
        }, { transaction })

        const predictions = await Prediction.findAll({
        where: {
            matchId: jogo.id
        },
        transaction})

        const userPoints = {}
           for (const prediction of predictions) {

        const oldPoints = prediction.pointsEarned || 0

        const newPoints = calculatePoints(
            prediction.homeScorePrediction,
            prediction.awayScorePrediction,
            homeScore,
            awayScore
        )

        const difference = newPoints - oldPoints

        await prediction.update(
            {
                pointsEarned: newPoints
            },
            { transaction }
        )

        userPoints[prediction.userId] =
            (userPoints[prediction.userId] || 0) + difference
    }

    for (const userId of Object.keys(userPoints)) {

        const difference = userPoints[userId]

        if (difference === 0) continue

        await LeagueMember.increment(
            {
                totalPoints: difference
            },
            {
                where: {
                    userId
                },
                transaction
            }
        )
        await User.increment(
            {
                totalsPoint: difference
            },
            {
                where: {
                    id: userId
                },
                transaction
            }
        )
    }

     await transaction.commit()




        req.flash("success_msg", "Atualizado com sucesso")
        return res.redirect('/jogos')
    }
    catch(err){
        await transaction.rollback()
        console.error(err)
        req.flash("error_msg", "Erro ao atualizar")
        return res.redirect('/jogos')
    }
}

async function pagCriarJogo(req, res) {
    const year = req.params.year
    console.log(year)
    if(!year){
        req.flash("error_msg", "Copa inválida")
        return res.redirect('/')
    }
    try{
        const copa = await WorldCup.findOne({
            where: {
                year: year
            },
            include: [{
                model: Stadium
            }]
        })
        const time = await Team.findAll({
            nest: true,
            raw: true,
            order: [['name', 'DESC']]
        })
        return res.render('pages/jogos/criarJogo', {time, copa: copa.get({plain: true})}
    )
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro")
        return res.redirect('/')
    }
}

async function iniciarJogo(req, res) {
    const user = req.user
    const id = req.params.id
    if (!user){
        return res.redirect('/login')
    }
    if(user.role !== 'admin'){
        return res.redirect('/home')
    }
    const CreateSchema = z.object({
        status: z.string()
    })
    const validation = CreateSchema.safeParse(req.body)
    if(!validation.success){
        req.flash("error_msg", 'Preencha as informações')
        return res.redirect('/jogos')
    }
    try{
    const match = await Match.findOne({
        where: {
            id: id
        }
       
    })
    if(match.status !== "Não começou"){
        req.flash('error_msg', "Partida já iniciada")
        return res.redirect('/jogos')
    }
    if(!match){
        return res.redirect('/jogos')
    }
    await match.update({
        ...validation.data
    })
    req.flash("success_msg", "Partida iniciada, palpites fechados")
    return res.redirect('/jogos')
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro")
        return res.redirect('/jogos')
    }
}


async function todosJogosUser(req, res) {
    const {page=1, limit=15, status} = req.query
    const {offset, limit: pageSize} = getPagination(page, limit)
    const where = {}
    if (status) {
         where.status = {
        [Op.iLike]: `%${status}%`
        }
        }

    try{
        const {count, rows} = await Match.findAndCountAll({
            where,
            order: [['matchDate', 'ASC']],
            limit: limit,
            offset: parseInt(offset),
            include: [{
                model: Team,
                as: 'homeTeam'
                },
                {
                model: Team,
                as: 'awayTeam'
                }],
            raw: true,
            nest: true
        })

        const pagination = getPagingData(count, rows, page, pageSize)
        const filtros = req.query

        return res.render('pages/jogos/todosJogosUser', {filtros, data: rows, metadados: {
             totalItems: pagination.totalItems,
            totalPages: pagination.totalPages,
            currentPage: pagination.currentPage,
            pageSize: pagination.pageSize
        }})
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro")
        return res.redirect('/')
    }
}


const controllerMatch = {atualizarPlacar, editarJogo, todosJogos, excluirJogo, criarJogo, pagCriarJogo, iniciarJogo, todosJogosUser}
export default controllerMatch
