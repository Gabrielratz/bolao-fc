import  {Op} from 'sequelize'
import {Match} from "../database/index.js"


async function atualizarStatusJogos() {
    try {
        const agora = new Date()

        const resultado = await Match.update(
            { status: 'Em andamento' },
            {
                where: {
                    status: 'Não começou',
                    matchDate: {
                        [Op.lte]: agora
                    }
                }
            }
        )

       

    } catch (err) {
        console.error('[AUTO UPDATE] Erro:', err)
    }
}

// executa imediatamente ao iniciar
atualizarStatusJogos()

// executa a cada 3 minutos
setInterval(atualizarStatusJogos, 3 * 60 * 1000)

export default atualizarStatusJogos