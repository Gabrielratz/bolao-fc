import passport from "passport"
import { Strategy as LocalStrategy } from "passport-local"
import bcrypt from "bcrypt"
import {User} from "../database/index.js"


passport.use(
  new LocalStrategy(
    {
      usernameField: "email", // campo que vem do form
      passwordField: "password"
    },
    async (email, password, done) => {
      try {
        const user = await User.findOne({ where: { email } })

        if (!user) {
          return done(null, false, { message: "Usuário não encontrado" })
        }

        const match = await bcrypt.compare(password, user.password)

        if (!match) {
          return done(null, false, { message: "Senha incorreta" })
        }

        return done(null, user)
      } catch (err) {
        return done(err)
      }
    }
  )
)

passport.serializeUser((user, done) => {
  done(null, user.id)
})

passport.deserializeUser(async (id, done) => {
  try {
   
    const user = await User.findByPk(id)

    done(null, user ? user.get({ plain: true }) : null)

  } catch (err) {
    done(err)
  }
})

export default passport

