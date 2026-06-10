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

const controllerUser = {deletarUser, indexUser}
export default controllerUser

