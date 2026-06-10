import {Team, Match} from "../database/index.js"
import {z} from 'zod';
import {Op} from 'sequelize'
import { getPagination, getPagingData } from '../utils/pagination.js'



async function criarTime(req, res) {
    const CreateSchema = z.object({
        name: z.string().min(3),
        code: z.string().max(3),
    })
    const validation = CreateSchema.safeParse(req.body)
    if(!validation.success){
        req.flash("error_msg", "Preencha as informações corretamente")
        return res.redirect('/')
    }

    const user = req.user 

    if(!user){
        req.flash("error_msg", "Você precisa estar logado")
        return res.redirect('/')
    }
    if(user.role !== 'admin'){
        req.flash("error_msg", "Não tem autorização para mudar")
        return res.redirect('/')
    }


    try{    
    const existingTeam = await Team.findOne({
        where: {
            code: validation.data.code
        }
    })
        if(existingTeam){
            req.flash("error_msg", "Essa seleção já existe")
            res.redirect('/times')
        }

        await Team.create({
            ...validation.data
        })

        req.flash("success_msg", "Criada com sucesso!")
        return res.redirect('/times')
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro")
        return res.redirect('/times')
    }
}


async function infoTime(req, res) {
    const code = req.params.code

    if(!code){
        return res.redirect('/times')
    }

    try{
        const time = await Team.findOne({
            where: {
                code: code
            },
            include: [
        {
            model: Match,
            as: 'homeMatches',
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
        },
        {
            model: Match,
            as: 'awayMatches',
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
        }
     ]
        })
        if(!time){
            return res.redirect('/times')
        }
        const timePlain = time.get({ plain: true })
        timePlain.partidas = [
        ...timePlain.homeMatches,
        ...timePlain.awayMatches
        ].sort((a, b) => new Date(a.date) - new Date(b.date))
        
        return res.render('pages/times/infoTime', {
        time: timePlain
        })
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro")
        return res.redirect('/times')
    }
}


async function todosTimes(req, res) {
    const {page=1, limit=15, id} = req.query
    const {offset, limit: pageSize} = getPagination(page, limit)

     try{
        const {count, rows} = await Team.findAndCountAll({
            limit: parseInt(limit),
            offset: parseInt(offset),
            raw: true,
            nest: true
        })

        const pagination = getPagingData(count, rows, page, pageSize)
        const filtros = req.query

        return res.render('pages/times/todosTimes',  {filtros, data: rows, metadados: {
            totalItems: pagination.totalItems,
            totalPages: pagination.totalPages,
            currentPage: pagination.currentPage,
            pageSize: pagination.pageSize
        }})
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro")
        return res.redirect('/times')
    }
}  

async function editarTime(req, res) {
    const id = req.params.id
    if(!id){
        req.flash("error_msg", "Código inválido")
        res.redirect('/times')
    }
    const CreateSchema = z.object({
        name: z.string().min(3),
        code: z.string().max(3),
        flag: z.string()
    })
    const validation = CreateSchema.safeParse(req.body)
    if(!validation.success){
        req.flash("error_msg", "Preencha as informações corretamente")
        return res.redirect('/times')
    }

    const user = req.user 

    if(!user){
        req.flash("error_msg", "Você precisa estar logado")
        return res.redirect('/times')
    }
    if(user.role !== 'admin'){
        req.flash("error_msg", "Não tem autorização para mudar")
        return res.redirect('/times')
    }

    try{
        const time = await Team.findOne({
            where: {
                id: id
            }
        })
        if(!time){
            req.flash("error_msg", "Código inválido")
            return res.redirect('/time')
        }
        await time.update({
            ...validation.data
        })
        req.flash("success_msg", "Atualizado com sucesso")
        return res.redirect(`/time/${time.code}`)
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro")
        return res.redirect('/times')
    }
}


async function excluirTime(req, res) {
    const id = req.params.id
    const user = req.user
    if(!user){
    req.flash("error_msg", "Você precisa estar logado")
    return res.redirect('/login')
    }

    if(user.role !== 'admin'){
    req.flash("error_msg", "Você não tem autorização")
    return res.redirect('/times')
    }
    if(!id){
        req.flash("error_msg", "Código inválido")
        return res.redirect('/times')
    }


    try{
        const time = await Team.findOne({
            where: {
                id: id
            }
        })
        if(!time){
            req.flash("error_msg", "Seleção inexistente")
            return res.redirect('/times')
        }

        await time.destroy()
        req.flash("success_msg", "Seleção excluída")
        return res.redirect('/times')
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro")
        return res.redirect('/times')
    }
}

function pagCriar(req, res) {
    res.render('pages/times/criarTime')
}


const controllerTeam = {excluirTime, criarTime, editarTime, todosTimes, infoTime, pagCriar} 
export default controllerTeam