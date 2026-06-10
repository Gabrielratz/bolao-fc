import { WorldCup, Match, Team, Stadium} from "../database/index.js";
import {z} from 'zod'


async function buscarCopaPorAno(year) {
    return await WorldCup.findOne({
        where: {
            year
        },
        include: [{
            model: Match,
            include: [{
                model: Team,
                as: 'homeTeam'
            }, {
                model: Team,
                as: 'awayTeam'
            }, 
            {
                model: Stadium
            }]
        },
            {model: Stadium}],
            
    })
    
}


async function criarCopa(req, res) {
    const user = req.user

    const CreateSchema = z.object({
       year: z.coerce.number(),
        hostCountry: z.string().min(3),
        startDate: z.coerce.date(),
        endDate: z.coerce.date()
    })

    const validation = CreateSchema.safeParse(req.body)
    if(!validation.success){
        req.flash("error_msg", "Preencha as informações")
        return res.redirect('/copa')
    }

    if(user.role !== 'admin'){
        res.redirect('/')
    }

    try{
        const worldcup = await WorldCup.create({
            ...validation.data
        })
        req.flash("success_msg", "Copa criada com sucesso")
        return res.redirect('/')
    }
    catch(err){
        req.flash("error_msg", "Erro ao criar")
        return res.redirect('/copa')
    }
}

async function mostrarCopa(req, res) {
    try {
        const copa = await WorldCup.findAll({
            order: [['year', 'DESC']],
            raw: true,
            nest: true
        })
        return res.render('pages/copa/todasCopas', {copa})
    }
    catch(err){
        req.flash("error_msg", "Erro ao mostrar copa", err)
        return res.redirect('/')
    }
}

async function infoCopa(req, res) {
    const year = req.params.year
    if(!year){
        req.flash("error_msg", "Erro ao visualizar copa")
        return res.redirect('/copas')
    }

    try{
        const copa = await buscarCopaPorAno(year)

        if(!copa){
            req.flash("error_msg", "Ano inválido")
            return res.redirect('/copas')
        }
        console.log(copa)
        return res.render('pages/copa/infoCopa', {copa: copa.get({ plain: true })})
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro", err)
        return res.redirect('/copas')
    }
}


async function editarCopaPag(req, res) {
     const year = req.params.year
    if(!year){
        req.flash("error_msg", "Erro ao visualizar copa")
        return res.redirect('/copas')
    }

    try{
         const copa = await buscarCopaPorAno(year)

        if(!copa){
            req.flash("error_msg", "Ano inválido")
            return res.redirect('/copas')
        }
       
        return res.render('pages/copa/editarCopa', {copa: copa.get({plain: true})})
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro")
        return res.redirect('/copas')
    }
}

async function editarCopa(req, res) {
    const id = req.params.id
    const user = req.user

    if(!id){
        req.flash("error_msg", "Erro ao visualizar copa")
        return res.redirect('/copas')
    }

    const CreateSchema = z.object({
       year: z.coerce.number(),
        hostCountry: z.string().min(3),
        startDate: z.coerce.date(),
        endDate: z.coerce.date()
    })

    const validation = CreateSchema.safeParse(req.body)
    if(!validation.success){
        req.flash("error_msg", "Preencha as informações")
        return res.redirect('/copa')
    }

    if(user.role !== 'admin'){
        return res.redirect('/')
    }


    try{
        const copa = await WorldCup.findOne({
            where: {
                id
            }
        })
        if(!copa){
            req.flash("error_msg", "Erro ao procurar copa")
            return res.redirect('/copas')
        }
        await copa.update({
            ...validation.data
        })
        req.flash("success_msg", "Atualizado com sucesso")
        return res.redirect(`/copa/${copa.year}`)
    }
    catch(err){
        req.flash("error_msg", "Erro ao atualizar copa")
        return res.redirect('/copas')
    }
}

async function excluirCopa(req, res) {
    const id = req.params.id
    const user = req.user
    if(user.role !== 'admin'){
        req.flash("error_msg", "Você não tem permissão")
        return res.redirect('/')
    }
    if(!id){
        req.flash("error_msg", "Ocorreu um erro")
        return res.redirect('/copas')
    }
    try{
        const copa = await WorldCup.findOne({
            where: {
                id
            }
        })
        if(!copa){
            req.flash("error_msg", "Ocorreu um erro na busca")
            return res.redirect('/copas')
        }
        await copa.destroy()
        req.flash("success_msg", "Copa excluída")
        return res.redirect('/copas')
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro")
        return res.redirect('/copas')
    }
}






const controllerWorldCup = {criarCopa, mostrarCopa, infoCopa, editarCopaPag , editarCopa, excluirCopa}
export default controllerWorldCup