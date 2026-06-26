import sum from './logic/somar.js'
import { flagOrDefault } from './visual/flag.js'
import eq from './logic/eq.js'
import notNull from './logic/notNull.js'
import initial from './visual/initial.js'
import { formatDate } from './visual/formatDate.js'
import { increment, decrement, gt, lt } from './logic/pagination.js';
import { queryString } from './logic/queryString.js'
import or from './logic/or.js'
import { hasExtraTime, hasPenalties, exists } from './visual/hasExtra.js'

const helpers = {sum, flagOrDefault, eq, or , notNull, initial, formatDate, increment, decrement, gt, lt, queryString, hasExtraTime, hasPenalties, exists}
export default helpers