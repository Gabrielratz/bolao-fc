import { Router } from "express";
import controllerLogin from "../controllers/Register-Login.js";
import alreadyLogged from "../middleware/Logged.js";
import controllerLeague from "../controllers/League.js";
import controllerWorldCup from "../controllers/WorldCup.js";
import controllerStadium from "../controllers/Stadium.js";
import controllerTeam from "../controllers/Team.js";
import controllerMatch from "../controllers/Match.js";
import controllerPrediction from "../controllers/Prediction.js";
import controllerLeagueMember from "../controllers/League_Member.js";
import exibirHome from "../controllers/Home.js";
import controllerStaticPages from "../controllers/StaticPages.js";
import controllerUser from "../controllers/User.js";
import controllerAdmin from "../controllers/Admin.js";
import { ensureRole } from "../middleware/passport.js";
import controllerReset from "../controllers/AuthController.js";
import transporter from '../services/EmailService.js'


const routes = Router ();

routes.get('/', exibirHome)

//REGISTRO, LOGIN E LOGOUT

routes.get('/registro',alreadyLogged,  (req, res)=>{
    res.render('pages/login/register')
})

routes.get('/login', alreadyLogged, (req, res)=>{
    res.render('pages/login/login')
})

routes.post('/register', controllerLogin.register)
routes.post('/login', controllerLogin.login)
routes.get('/logout', controllerLogin.logout)


//COPA
routes.get('/copa',ensureRole("admin"), (req, res)=>{
    res.render('pages/copa/criarCopa')
})
routes.post('/copa', ensureRole("admin"),controllerWorldCup.criarCopa)
routes.get('/copas', ensureRole("admin"),controllerWorldCup.mostrarCopa)
routes.get('/copa/:year',ensureRole("admin"), controllerWorldCup.infoCopa)
routes.get('/editarcopa/:year',ensureRole("admin"), controllerWorldCup.editarCopaPag)
routes.patch('/editarcopa/:id',ensureRole("admin"), controllerWorldCup.editarCopa)
routes.delete('/copa/:id',ensureRole("admin"), controllerWorldCup.excluirCopa)

//ESTADIOS
routes.post('/estadio/:id',ensureRole("admin"), controllerStadium.criarEstadio)
routes.get('/estadios',ensureRole("admin"), controllerStadium.todosEstadios)
routes.delete('/estadio/:id',ensureRole("admin"), controllerStadium.excluirEstadio)
routes.patch('/estadio/:id', ensureRole("admin"),controllerStadium.editarEstadio)
routes.get('/estadio/:id',ensureRole("admin"), controllerStadium.mostrarEstadio)


//TIMES
routes.get('/criartime', ensureRole("admin"), controllerTeam.pagCriar)
routes.post('/time',ensureRole("admin"), controllerTeam.criarTime)
routes.get('/times',ensureRole("admin"), controllerTeam.todosTimes)
routes.get('/time/:code',ensureRole("admin"), controllerTeam.infoTime)
routes.delete('/time/:id', ensureRole("admin"),controllerTeam.excluirTime)
routes.patch('/time/:id',ensureRole("admin"), controllerTeam.editarTime)

//LIGAS
routes.get('/novaliga', controllerLeague.exibirCriar)
routes.post('/liga', controllerLeague.criarLiga)
routes.get('/liga/:code', controllerLeague.mostrarLiga)
routes.get('/ligas', controllerLeague.todasLigas)
routes.get('/editarliga/:code', controllerLeague.infoLiga)
routes.patch('/editarliga/:code', controllerLeague.editarLiga)
routes.delete('/liga/:code', controllerLeague.deletarLiga)



//MEMBER LIGA
routes.post('/entrarliga/:id', controllerLeagueMember.entrarLiga)
routes.delete('/sairliga/:id', controllerLeagueMember.sairLiga)
routes.delete('/expulsar/:userId/:leagueId', controllerLeagueMember.expulsarLiga)
routes.patch('/alterarpontos/:userId/:leagueId', controllerLeagueMember.addPontos)

//PARTIDAS
routes.get('/jogo/:year',ensureRole("admin"), controllerMatch.pagCriarJogo)
routes.patch('/editarjogo/:id', ensureRole("admin"), controllerMatch.editarJogo)
routes.post('/jogo/:id',ensureRole("admin"), controllerMatch.criarJogo)
routes.get('/jogos', ensureRole("admin"),controllerMatch.todosJogos)
routes.patch('/jogo/:id',ensureRole("admin"), controllerMatch.atualizarPlacar)
routes.delete('/jogo/:id', ensureRole("admin"),controllerMatch.excluirJogo)
routes.patch('/iniciarjogo/:id', ensureRole("admin"),controllerMatch.iniciarJogo)
routes.get('/todosjogos', controllerMatch.todosJogosUser)


//PREDICTIONS
routes.get('/predictions', controllerPrediction.mostrarMeusPalpites)
routes.post('/predictions/:id', controllerPrediction.criarPalpite)
routes.patch('/predictions/:id', controllerPrediction.editarPalpite)
routes.get('/todospredictions',ensureRole("admin"), controllerPrediction.todosPalpites)
routes.delete('/prediction/:id', ensureRole("admin"),controllerPrediction.excluirPalpite)
routes.get('/predictions/:name', controllerPrediction.exibirPalpites)
routes.get('/predictions_liga/:code', controllerPrediction.palpitesLiga)
routes.get('/predictions_jogos/:id', controllerPrediction.palpitesPartida)


//USER
routes.get('/home', controllerStaticPages.homeUser)
routes.get('/ranking', controllerStaticPages.rankingGeral)
routes.patch('/alterarnome/:id', controllerUser.atualizarNameTeam)


//ADMIN 
routes.get('/users', controllerUser.indexUser)
routes.delete('/users/:id',ensureRole("admin"), controllerUser.deletarUser)
routes.get('/admin',ensureRole("admin"), controllerAdmin.exibirPainel)


//RESET SENHA
routes.get('/forgot-password', controllerReset.forgotPasswordPage)
routes.post('/forgot-password', controllerReset.forgotPassword)
routes.get('/reset-password/:token', controllerReset.resetPasswordPage )
routes.post('/reset-password', controllerReset.resetPassword)


























export default routes