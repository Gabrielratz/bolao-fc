process.env.TZ = 'America/Sao_Paulo'
import express from "express";
import routes from "./routes/routes.js";
import { engine } from 'express-handlebars';
import session from 'express-session'
import handlebars from 'express-handlebars'
import flash from 'connect-flash'
import 'dotenv/config'
import path from 'path';
import passport from "passport"
import "./config/passport.js"  
import helpers from "./helpers/index.js";
import methodOverride from "method-override"
import './services/atualizacao.js'



const app = express();


// ===== PARSERS =====
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"))



// ===== SESSION + FLASH + MIDDLEWARES =====
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false
}));


app.use(passport.initialize())
app.use(passport.session())
//CONFIGURAÇÃO FLASH
app.use(flash());



app.use((req, res, next) => {
  res.locals.currentUser = req.user || null
  next()
})

app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg')[0];
  res.locals.error_msg = req.flash('error_msg')[0];
  next();
});




// ===== HANDLEBARS =====
app.engine('handlebars', engine({helpers: helpers}));
app.set('view engine', 'handlebars');
app.set('views', './src/views');

app.use(express.static(path.resolve('src/public')))




// ===== ROTAS =====
app.use("/", routes)



const PORT = process.env.PORT || 3030;
app.listen(PORT, ()=>{
    console.log("Servidor online!")
} )

