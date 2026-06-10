import {League, LeagueMember, User, Prediction} from "../database/index.js"
import {z} from 'zod'
import crypto from 'crypto'
import {Op} from 'sequelize'
import { getPagination, getPagingData } from '../utils/pagination.js'
import {sequelize} from '../config/database.js'


//CRIAR CODE PARA LIGA
async function generateLeagueCode() {

    let code
    let exists = true

    while(exists) {

        // gera 6 números aleatórios
        code = crypto.randomInt(100000, 999999).toString()

        // verifica se já existe
        exists = await League.findOne({
            where: { code }
        })

    }

    return code
}

//EXIBIR PÁGINA CRIAR LIGA
async function exibirCriar(req, res) {
    const user = req.user
    if(!user){
        req.flash("error_msg", "Você precisa estar logado")
        return res.redirect('/login')
    }
    return res.render('pages/ligas/criarLiga')
}



//CRIAR LIGA

 async function criarLiga (req, res){

    const CreateSchema = z.object({
        name: z.string().min(5),
        description: z.string().min(15),
        isPrivate: z.coerce.boolean().optional()
    }) 

    const user = req.user
    if(!user){
        req.flash("error_msg", "Você precisa estar logado")
        return res.redirect('/login')
    }

    const validation = CreateSchema.safeParse(req.body)
    if(!validation.success){
        req.flash("error_msg", "Preenche as informações corretamente")
        return res.redirect('/')
    }

    try{
        const ownerVerification = await League.count({
            where: {
                ownerId: user.id
            }
        })
        if(ownerVerification >= 5){
            req.flash('error_msg', "Você já criou o máximo de ligas possíveis")
            return res.redirect('/home')
        }

        const league = await League.create ({
            ...validation.data,
            ownerId: user.id,
            code: await generateLeagueCode()
        })
        const league_member = await LeagueMember.create({
            leagueId: league.id,
            userId: user.id,
            role: 'admin'

        })
        req.flash("success_msg", "Liga criada com sucesso")
        return res.redirect(`/liga/${league.code}`)
    }
    catch(err){
        console.log(err)
        req.flash('error_msg', 'Ocorreu um erro no processo')
        return res.redirect('/ligas')
    }

 } 


 //EXCLUIR LIGA
 async function deletarLiga(req, res) {
    const code = req.params.code
    try{
        const league = await League.findOne({
            where: {
                code
            }
        })
        const user = req.user
        if(!league){
            req.flash("error_msg", "Liga inexistente")
            return res.redirect('/ligas')
        }

        if(user.id !== league.ownerId){
            req.flash("error_msg", "Somente o dono pode excluir")
            return res.redirect(`/liga/${league.code}`)
        }

        await league.destroy()
        
        req.flash("success_msg", "Liga excluída com sucesso!")
        return res.redirect('/ligas')
    }
    catch(err){

        req.flash("error_msg", "Ocorreu um erro", err)
        return res.redirect('/ligas')
    }
 }


 async function mostrarLiga(req, res) {
    const code = req.params.code
    if (!code){
        return res.redirect('/ligas')
    }

    try{

        const league = await League.findOne({
            where: {
                code
            },
            include: [{
            model: User,
            as: 'users',
            attributes: ['id', 'nameTeam', 'name'],
            through: {
            attributes: ['totalPoints']
            }
            }],
             order: [
            [{ model: User, as: 'users' }, LeagueMember, 'totalPoints', 'DESC']
            ]
        })

        if(!league){
            return res.redirect('/ligas')
        }
        if(league.isPrivate){
            if(!req.user){
                return res.redirect('/login')
            }
            const member = await LeagueMember.findOne({
                where: {
                    leagueId: league.id,
                    userId: req.user.id
                }
            })

            if(!member){
                req.flash("error_msg", "Essa liga é privada")
                return res.redirect('/ligas')
            }
            
        }
        let participaLiga = null;

        if (req.user) {
        participaLiga = await LeagueMember.findOne({
        where: {
            leagueId: league.id,
            userId: req.user.id
        }
        });
        }
        const leaguePlain = league.get({ plain: true })
        for (const user of leaguePlain.users) {

        user.cravadas = await Prediction.count({
            where: {
                userId: user.id,
                pointsEarned: 10
            }
        })

        user.erros = await Prediction.count({
            where: {
                userId: user.id,
                pointsEarned: 0
            }
        })

        user.acertos = await Prediction.count({
            where: {
                userId: user.id,
                pointsEarned: {
                    [Op.gt]: 0
                }
            }
        })

        }

    const maiorCravador = leaguePlain.users.reduce((maior, atual) => {
    return atual.cravadas > maior.cravadas ? atual : maior
    })

    const maiorErros = leaguePlain.users.reduce((maior, atual)=>{
        return atual.erros > maior.erros ? atual : maior
    })

    const maiorAcertos = leaguePlain.users.reduce((maior, atual)=>{
        return atual.acertos > maior.acertos ? atual : maior
    })



    const isOwner = req.user?.id === league.ownerId;
    return res.render('pages/ligas/home', {league: leaguePlain, maiorCravador, maiorErros, maiorAcertos, isOwner, participaLiga: !!participaLiga})
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro", console.log(err))
        return res.redirect("/")
    }
 }

 async function todasLigas(req, res) {
    const {page=1, limit=10, name} = req.query
    const {offset, limit: pageSize} = getPagination(page, limit)

    const where = {}
    if(name){
        where.name = {
            [Op.iLike]: `%${name}`
        }
    }

    try{
        const {count, rows} = await League.findAndCountAll({
            where,
            limit: parseInt(limit),
            offset: parseInt(offset),
            attributes: ['name', 'description', 'isPrivate', 'id', 'code'],
            raw: true,
            nest: true
        })

        const pagination = getPagingData(count, rows, page, pageSize)
        const filtros = req.query
       
        return res.render('pages/ligas/todasLigas', {filtros, data: rows, metadados: {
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

    async function infoLiga(req, res) {
        const code = req.params.code
        try{
        const league = await League.findOne({
            where: {
                code
            },
            attributes: ['name', 'description', 'code', 'isPrivate', 'ownerId', 'id'],
            include: [{
                model: User,
                as: 'users'
            }]
        })
        const owner = await User.findOne({
            where: {
                id: league.ownerId
            },
            raw:  true,
            nest: true
        })
        if(!owner){
            return res.redirect(`/liga/${code}`)
        }
        const leaguePlain = league.get({ plain: true });

        leaguePlain.users = leaguePlain.users.filter(user => {
        return user.id !== leaguePlain.ownerId;
        });

       
       
        return res.render('pages/ligas/editarLiga', {league: leaguePlain, owner})}
        catch(err){
            req.flash("error_msg", "Ocorreu um erro")
            return res.redirect(`/liga/${code}`)
        }
    }

    async function editarLiga(req, res) {
        const code = req.params.code
        const user = req.user
          const CreateSchema = z.object({
            name: z.string().min(5),
            description: z.string().min(15),
            isPrivate: z.enum(["true", "false"]).optional()
            })

            const validation = CreateSchema.safeParse(req.body)
            if(!validation.success){
            req.flash("error_msg", "Preenche as informações corretamente")
            return res.redirect(`/liga/${code}`)
            }

            try{
            const league = await League.findOne({
                where: {
                    code
                }
            })
            if(!league){
                req.flash("error_msg", "Liga não encontrada")
                return res.redirect('/')
            }

            if(user.id !== league.ownerId){
                req.flash("error_msg", "Apenas o dono da liga pode alterar")
                return res.redirect(`/liga/${code}`)
            }

            const existing =  await League.findOne({
                where: {
                    name: validation.data.name
                }
            })
            if (existing && existing.id !== league.id) {
            req.flash("error_msg", "Já existe uma liga com esse nome")
            return res.redirect(`/liga/${code}`)
            }

            await league.update({
                ...validation.data
            })
            req.flash("success_msg", "Liga atualizada com sucesso")
            return res.redirect(`/liga/${code}`)
        }

        catch(err){
            req.flash("error_msg", "Ocorreu um erro")
            return res.redirect(`/liga/${code}`)
        }

    }

   

    



 const controllerLeague = {exibirCriar, criarLiga, mostrarLiga, todasLigas, infoLiga, editarLiga, deletarLiga}
 export default controllerLeague 