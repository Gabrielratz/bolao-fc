import Team from "../models/teams.js";
import LeagueMember from "../models/leagueMembers.js";
import Match from "../models/matches.js"
import User from "../models/user.js"
import WorldCup from "../models/worldcup.js"
import Prediction from "../models/predictions.js"
import League from "../models/leagues.js"
import Stadium from "../models/stadiums.js";



 
Prediction.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user',
    onDelete: 'CASCADE' 
   
})
User.hasMany(Prediction, {
    foreignKey: 'userId',
    as: 'prediction',
   
})


Prediction.belongsTo(Match, {
    foreignKey: 'matchId',
    as: 'match',
    onDelete: 'CASCADE'
})
Match.hasMany(Prediction, {
    foreignKey: 'matchId',
    as: 'prediction',
    
})




Match.belongsTo(Team, {
    foreignKey: 'homeTeamId',
    as: 'homeTeam'
})

Match.belongsTo(Team, {
    foreignKey: 'awayTeamId',
    as: 'awayTeam'
})

Team.hasMany(Match, {
    foreignKey: 'homeTeamId',
    as: 'homeMatches'
})

Team.hasMany(Match, {
    foreignKey: 'awayTeamId',
    as: 'awayMatches'
})


User.belongsToMany(League, {
    through: LeagueMember,
    foreignKey: 'userId',
    otherKey: 'leagueId',
    as: 'leagues'
})

League.belongsToMany(User, {
    through: LeagueMember,
    foreignKey: 'leagueId',
    otherKey: 'userId',
    as: 'users'
})

League.belongsTo(User, {
    foreignKey: 'ownerId',
    as: 'owner',
    onDelete: 'CASCADE'
})

User.hasMany(League, {
    foreignKey: 'ownerId',
    as: 'ownedLeagues'
})



WorldCup.hasMany(Match, {
    foreignKey: 'worldCupId'
})
Match.belongsTo(WorldCup,{ 
    foreignKey: 'worldCupId'}
)

WorldCup.hasMany(Stadium, {
    foreignKey: 'worldCupId'
})
Stadium.belongsTo(WorldCup, {
    foreignKey: 'worldCupId'
})

Match.belongsTo(Stadium, {
    foreignKey: 'stadiumId'
})
Stadium.hasMany(Match, {
    foreignKey: 'stadiumId'
})



export {League, LeagueMember, User, Team, Match, Prediction, WorldCup, Stadium}



