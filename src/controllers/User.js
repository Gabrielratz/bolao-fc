import {User} from '../database/index.js'
import {Op} from 'sequelize'
import { getPagination, getPagingData } from '../utils/pagination.js'

async function indexUser(req, res) {
    //OFFSET e LIMITE
      const {page=1, limit=9, name, role} = req.query
      const { offset, limit: pageSize } = getPagination(page, limit)
      const user = req.user
      if(!user){
        return res.redirect('/')
      }
      if(user.role !== 'admin'){
        return res.redirect('/')
      }
      //FILTRO
      const where = {}
      if(name){
        where.name = {
          [Op.iLike]: `%${name}%`
        }
      }

    try{
        
        const {count, rows} = await User.findAndCountAll({
          where,
          limit: parseInt(limit),
          offset: parseInt(offset),
          order: [['id', 'DESC']],
          attributes: ['id', 'name', 'nameTeam', 'totalsPoint', 'email'],
          raw: true
        })
        
         const pagination = getPagingData(count, rows, page, pageSize)
         const filtros = req.query
        return res.render('pages/admin/users', {filtros, data: rows, metadados: {
         totalItems: pagination.totalItems,
            totalPages: pagination.totalPages,
            currentPage: pagination.currentPage,
            pageSize: pagination.pageSize
        }} )
        }
    catch(err){
        return res.redirect('/admin')
    }
}

async function deletarUser(req, res) {
     const user = req.user
     const id = req.params.id
     if(!id){
        return res.redirect('/admin')
     }
     if(!user){
        return res.redirect('/')
      }
      if(user.role !== 'admin'){
        return res.redirect('/')
      }

      try{
        const usuario = await User.findOne({
            where: {
                id: id
            }
        })
        if(!usuario){
            req.flash("error_msg", "Usuário não encontrada")
            return res.redirect('/admin')
        }
        await usuario.destroy()
        req.flash("success_msg", "Excluído com sucesso")
        return res.redirect('/users')
      }
      catch(err){
        req.flash("error_msg", "Erro ao excluir")
        return res.redirect('/admin')
      }
}

async function atualizarNameTeam(req, res) {
  const id = req.params.id
  if(!id){
    return res.redirect('/')
  }
  if(id != req.user.id){
    return res.redirect('/')
  }

  const CreateSchema = z.object({
    nameTeam: z.string().min(5)
  })
  const validation = CreateSchema.safeParse(req.body)
  if(!validation.success){
    req.flash("error_msg", "Preencha as informações corretamente")
    return res.redirect(`/alterarnome/${id}`)
  }

  try{
    const user = await User.findOne({
      where: {
        id: id
      }
    })
    if(!user){
      return res.redirect('/')
    }

    const existing = await User.findOne({
      where: {
        nameTeam: validation.data.nameTeam
      }
    })
    if(existing && existing.id !== user.id){
    req.flash("error_msg", "Nome de time já escolhido")
    return res.redirect(`/alterarnome/${id}`)
    }

    await user.update({
      ...validation.data
    })
    req.flash("success_msg", "Atualizado com sucesso")
    return res.redirect('/home')
  }
  catch(err){ 
    return res.redirect('/')
  }
}

const controllerUser = {deletarUser, indexUser, atualizarNameTeam}
export default controllerUser

