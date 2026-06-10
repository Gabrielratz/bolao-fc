import { Stadium } from "../database/index.js";
import {z} from 'zod'
import {Op} from 'sequelize'
import { getPagination, getPagingData } from '../utils/pagination.js'

async function criarEstadio(req, res) {
    const user = req.user
    const id = req.params.id
    
    if(!user){
        req.flash("error_msg", "Você precisa estar logado!")
        return res.redirect('/estadios')
    }

    if(user.role !== 'admin' ){
        req.flash("error_msg", "Você não tem autorização")
        return res.redirect('/estadios')
    }

    const CreateSchema = z.object({
        name: z.string(),
        capacity: z.coerce.number(),
        city: z.string()
    })

    const validation = CreateSchema.safeParse(req.body)
    if(!validation.success){
        req.flash("error_msg", "Preencha as informações")
        return res.redirect(`/estadio/${id}`)
    }

    try{
        const estadio = await Stadium.findOne({
            where: {
                name: validation.data.name
            }
        })

        if(estadio){
            req.flash("success_msg", "Estádio já existe")
            return res.redirect(`/estadio/${id}`)
        }

        await Stadium.create({
            name: validation.data.name,
            worldCupId: id,
            capacity: validation.data.capacity,
            city: validation.data.city
        })
        
        req.flash("error_msg", "Estadio criado")
        return res.redirect('/estadios')
    }
    catch(err){
        req.flash("error_msg", "Ocorreu algum erro", err)
        return res.redirect('/copas')
    }
}


async function mostrarEstadio(req, res) {
   const id = req.params.id

   if(!id){
    req.flash("error_msg", "Estádio inválido")
    return res.redirect('/estadios')
   }

   try{
    const estadio = await Stadium.findOne({
        where: {
            id
        },
        include: [{
                model: Match,
                include: [{
                model: Team,
                as: 'homeTeam'
                }, {
                model: Team,
                as: 'awayTeam'
                }]
            }]
    })
    if(!estadio){
        req.flash("error_msg", "Estádio inexistente")
        return res.redirect('/estadios')
    }

    return res.render('pages/estadios/infoEstadio', {estadio: estadio.get({plain: true})})
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro")
        return res.redirect('/estadios')
    }
}

async function todosEstadios(req, res) {
    const {page=1, limit=15, id} = req.query
       const {offset, limit: pageSize} = getPagination(page, limit)
   
       const where = {}
       if(id){
           where.id = {
               [Op.iLike]: `%${worldCupId}`
           }
       } 

       try{
        const {count, rows} = await Stadium.findAndCountAll({
            where,
            limit: parseInt(limit),
            offset: parseInt(offset),
            raw: true,
            nest: true
        })

        const pagination = getPagingData(count, rows, page, pageSize)
        const filtros = req.query

        return res.render('pages/estadios/todosEstadios', {filtros, data: rows, metadados: {
             totalItems: pagination.totalItems,
            totalPages: pagination.totalPages,
            currentPage: pagination.currentPage,
            pageSize: pagination.pageSize
        }})
        }
        catch(err){
            req.flash("error_msg", "Ocorreu um erro")
            return res.redirect('/estadios')
        }
}


async function editarEstadio(req, res) {
    const id = req.params.id
    const user = req.user
    if(!id){
        req.flash("error_msg", "Estádio inexistente")
        return res.redirect('/estadios')
    }
    const CreateSchema = z.object({
        name: z.string(),
        capacity: z.coerce.number(),
        city: z.string()
    })

    const validation = CreateSchema.safeParse(req.body)
    if(!validation.success){
        req.flash("error_msg", "Preencha as informações")
        return res.redirect(`/criarestadio/${worldCupId}`)
    }

    if(user.role !== 'admin'){
        req.flash("error_msg", "Você não tem autorização")
        return res.redirect('/estadios')
    }

    try{
        const estadio = await Stadium.findOne({
            where: {
                id
            }
        })
        if(!estadio){
        req.flash("error_msg", "Estádio inexistente")
        return res.redirect('/estadios')
        }
        await estadio.update({
            ...validation.data
        })
        req.flash("success_msg", "Atualizado com sucesso")
        return res.redirect(`/estadio/${id}`)
        
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro")
        return res.redirect(`/estadio/${id}`)
    }


}


async function excluirEstadio(req, res) {
    const id = req.params.id
    const user = req.user
    if(!id){
        req.flash("error_msg", "Estádio inexistente")
        return res.redirect('/estadios')
    }
    if(user.role !== 'admin'){
        req.flash("error_msg", "Você não tem autorização")
        return res.redirect('/estadios')
    }

    try{
        const estadio = await Stadium.findOne({
            where: {
                id
            }
        })
        if(!estadio){
            req.flash("error_msg", "Nenhum estádio encontrado")
            return res.redirect('/estadios')
        }

        await estadio.destroy()
        req.flash("success_msg", "Estádio excluído com sucesso")
        return res.redirect('/estadios')
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro")
        return res.redirect('/estadios')
    }
}

const controllerStadium = {excluirEstadio, editarEstadio, todosEstadios, mostrarEstadio, criarEstadio}
export default controllerStadium
