import sum from './logic/somar.js'
import { flagOrDefault } from './visual/flag.js'
import eq from './logic/eq.js'
import notNull from './logic/notNull.js'
import initial from './visual/initial.js'
import { formatDate } from './visual/formatDate.js'
import { increment, decrement, gt, lt } from './logic/pagination.js';
import { queryString } from './logic/queryString.js'

const helpers = {sum, flagOrDefault, eq, notNull, initial, formatDate, increment, decrement, gt, lt, queryString}
export default helpers