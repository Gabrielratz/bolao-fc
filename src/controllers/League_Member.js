import {User, LeagueMember, League} from '../database/index.js'

async function entrarLiga(req, res) {
    const user = req.user
    if(!user){
        return res.redirect('/')
    }
    const leagueId = req.params.id 
    if(!leagueId){
        return res.redirect('/ligas')
    }

    try{
        const existing = await LeagueMember.findOne({
            where: {
                leagueId: leagueId,
                userId: user.id
            }
        })
        if(existing){
            req.flash("error_msg", "Você já participa dessa liga")
            return res.redirect(`/ligas`)
        }
        const league = await League.findOne({
            where: {
                id: leagueId
            }
        })
        if(league.isPrivate){
            const codeConfirm = req.body.code
             if (!codeConfirm || codeConfirm.trim() !== league.code) {
            req.flash("error_msg", "Código incorreto!");
            return res.redirect('/ligas');
            }
        }
        
        const memberQtd = await LeagueMember.count({
            where: {
                userId : user.id
            }
        })
        if(memberQtd >= 10){
            req.flash("error_msg", "Atingiu o limite de 10 ligas")
            return res.redirect('/ligas')
        }

        const league_member = await LeagueMember.create({
            userId: user.id,
            leagueId: leagueId,
            role: 'user',
            totalPoints: user.totalsPoint
        })
        req.flash("success_msg", "Você entrou na liga")
        return res.redirect('/ligas')
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro", console.log(err))
        return res.redirect('/ligas')
    }
}


async function sairLiga(req, res) {
    const user = req.user
     if(!user){
        return res.redirect('/')
    }

    const leagueId = req.params.id 
    if(!leagueId){
        return res.redirect('/ligas')
    }

    try{
        const existing = await LeagueMember.findOne({
            where: {
                leagueId: leagueId,
                userId: user.id
            }
        })
        if(!existing){
            req.flash("error_msg", "Você não participa dessa liga")
            return res.redirect('/ligas')
        }
        const liga = await League.findByPk(leagueId)

        if(!liga){
        req.flash("error_msg", "Liga não encontrada")
        return res.redirect('/ligas')
        }
        if(liga.ownerId === user.id){
            req.flash("error_msg", "Você não pode sair da liga porque é o dono dela")
            return res.redirect(`/liga/${liga.code}`)
        }

        await existing.destroy()
        req.flash("success_msg", "Você saiu da liga")
        return res.redirect('/ligas')
    }
    catch(err){
        req.flash("error_msg", "Ocorreu um erro", err)
        return res.redirect(`/ligas`)
    }
}

async function expulsarLiga(req, res) {
    const liga = req.params.leagueId
    const user = req.params.userId
    const owner = req.user

    try {

        const league = await League.findByPk(liga)

        if (!league) {
            return res.redirect('/ligas')
        }

        // Apenas o dono pode expulsar
        if (league.ownerId !== owner.id) {
            return res.redirect('/ligas')
        }

        const leagueMember = await LeagueMember.findOne({
            where: {
                leagueId: liga,
                userId: user
            }
        })

        if (!leagueMember) {
            return res.redirect('/ligas')
        }

        await leagueMember.destroy()

        req.flash("success_msg", "Expulso com sucesso")
        return res.redirect('/ligas')

    } catch (err) {
        console.log(err)
        req.flash("error_msg", "Ocorreu um erro")
        return res.redirect('/ligas')
    }
}

async function addPontos(req, res) {
    const member = req.params.userId
    const liga = req.params.leagueId
    const pontos = Number(req.body.pontos)

    if (!member || !liga || isNaN(pontos)) {
        return res.redirect('/ligas')
    }

    try {
        const league = await League.findByPk(liga)

        if (!league) {
            return res.redirect('/ligas')
        }

        const league_member = await LeagueMember.findOne({
            where: {
                leagueId: liga,
                userId: member
            }
        })

        if (!league_member) {
            return res.redirect('/ligas')
        }

       await LeagueMember.increment(
        { totalPoints: pontos },
        {
        where: {
            leagueId: liga,
            userId: member
        }
        }
    )

        await league_member.save()

        req.flash("success_msg", "Pontos alterados com sucesso")
        return res.redirect(`/liga/${league.code}`)

    } catch (err) {
        console.log(err)

        req.flash("error_msg", "Ocorreu um erro")
        return res.redirect('/ligas')
    }
}

const controllerLeagueMember = {sairLiga, entrarLiga, expulsarLiga, addPontos}
export default controllerLeagueMember