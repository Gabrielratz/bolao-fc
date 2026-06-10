import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import {User} from "../database/index.js"
import transporter from '../services/EmailService.js'
import {z} from 'zod'


function forgotPasswordPage(req, res) {
    res.render('pages/login/forgotPassword')
}

async function forgotPassword(req, res) {
    try{
    const {email} = req.body

    const user = await User.findOne({
        where: {
            email
        }
    })

    if(!user){
        req.flash("success_msg", "Se o e-mail existir, enviaremos um link")
        return res.redirect('/login')
    }

const token = crypto.randomBytes(32).toString('hex')
const expires = new Date(Date.now()+ 1800000)

await user.update({
    resetPasswordToken: token,
    resetPasswordExpires: expires
})

const link = `${process.env.APP_URL}/reset-password/${token}`

   await transporter.sendMail({
        from: 'BolaoFC <bolao.recuperarsenha@outlook.com>',
        to: user.email,
        subject: 'Recuperação de senha',
        html: `
            <h2>Recuperação de senha</h2>
            <a href="${link}">
                Redefinir senha
            </a>
        `
    })

req.flash("success_msg", "Se o e-mail existir, enviaremos um link")
return res.redirect('/login')
}
catch(err){
    console.log(err)
    req.flash("error_msg", "Ocorreu um erro")
    return res.redirect('/')
}
}


async function resetPasswordPage(req, res) {
    const token = req.params.token

    const user = await User.findOne({
        where: {
            resetPasswordToken: token
        }
    })
      if (!user) {
        return res.redirect('/login')
    }
    if(user.resetPasswordExpires < new Date()){
        return res.redirect('/login')
    }

    return res.render('pages/login/resetPassword', {token})
}

async function resetPassword(req, res) {
    const CreateSchema = z.object({
        password: z.string().min(8, "Senha muito curtas"),
        confirmPassword: z.string()
    }).refine((data)=> data.password === data.confirmPassword, {
    message: "As senhas não estão iguais",
    path: ["confirmPassword"]
    })
    const token = req.body.token
    console.log(req.body)
    const validation = CreateSchema.safeParse(req.body)
    if(!validation.success){
        req.flash("error_msg", "Senha inválida")
        return res.redirect(`${process.env.APP_URL}/reset-password/${token}`)
    }
    try{
    const user = await User.findOne({
        where: {
            resetPasswordToken: token
        }
    })
    console.log('USER:', user)
    if (!user) {
        req.flash("error_msg", "Usuário não encontrado")
        return res.redirect('/login')
    }
     const hash =await bcrypt.hash(validation.data.password, 10)

    await user.update({

        password: hash,

        resetPasswordToken: null,

        resetPasswordExpires: null

    })

    req.flash("success_msg", "Senha alterada com sucesso")
    return res.redirect('/login')}
    catch(err){
        req.flash("error_msg", "Ocorreu um erro", console.log(err))
        return res.redirect('/login')
    }
}

const controllerReset = {resetPassword, resetPasswordPage, forgotPassword, forgotPasswordPage}
export default controllerReset


