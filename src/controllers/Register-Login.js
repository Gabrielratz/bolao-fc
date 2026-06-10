import passport from "passport"
import {User} from '../database/index.js'
import {z}from 'zod'
import {Op} from 'sequelize'
import bcrypt from 'bcryptjs'

//LOGIN
function login(req, res, next) {
   if (req.isAuthenticated()) {
    return res.redirect('/catalog')
 }
  passport.authenticate("local", (err, user, info) => {

    if (err) {
      return next(err)
    }

    if (!user) {
      req.flash("error_msg", info.message)
      return res.redirect("/login")
    }

    req.logIn(user, (err) => {
      if (err) {
        return next(err)
      }

      return res.redirect("/home")
    })

  })(req, res, next)

}

function logout(req, res, next) {

  req.logout(function (err) {
    if (err) {
      return next(err)
    }

    res.redirect("/login")
  })

}


//REGISTRO

async function register(req, res){
const CreateSchema = z.object({
    name: z.string().min(4).regex(/^\S+$/, {
        message: 'O nome não pode conter espaços'
    }),
    email: z.email().transform(email => email.toLowerCase()),
    password: z.string().min(8, "Senha muito curtas"),
    nameTeam: z.string().min(5),
    confirmPassword: z.string()
}).refine((data)=> data.password === data.confirmPassword, {
    message: "As senhas não estão iguais",
    path: ["confirmPassword"]
})

const validation = CreateSchema.safeParse(req.body)

if (!validation.success) {
    const errors = validation.error.issues.map(err => err.message);

    req.flash('error_msg', errors.join(' | '));
    return res.redirect('/registro');
  }

  try {
    const existingUser = await User.findOne({
      where: {
        [Op.or]: [
          { name: validation.data.name },
          { email: validation.data.email }
        ]
      }
    })
    const existingNameTeam = await User.findOne({
      where: {
        [Op.or]: [
          { nameTeam: validation.data.nameTeam },
      
        ]
      }
    })

    if (existingUser) {
      req.flash('error_msg', "Usuário ou e-mail já cadastrados")
      return res.redirect('/register')
    }
    if(existingNameTeam){
      req.flash('error_msg', "Nome de time já escolhido")
      return res.redirect('/register')
    }

    const { confirmPassword, ...userData } = validation.data

    const hash = await bcrypt.hash(userData.password, 10)
    userData.password = hash

    await User.create(userData)

    req.flash('success_msg', 'Cadastro realizado com sucesso')
    return res.redirect('/')

  } catch (error) {
    console.error(error)
    req.flash('error_msg', 'Erro ao criar usuário')
    return res.redirect('/register')
  }
}


const controllerLogin = { login, logout, register }

export default controllerLogin