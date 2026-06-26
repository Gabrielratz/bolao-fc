function hasExtraTime (homeScorePos){
    return homeScorePos !== null && homeScorePos !== undefined;
}

function hasPenalties (homeScorePen){
    return homeScorePen !== null && homeScorePen !== undefined;
}

function exists (value){
    return value  !== null && value !== undefined;
}

export {hasExtraTime, hasPenalties, exists}

