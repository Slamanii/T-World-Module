import { EXCHANGE_RATES } from '../utils/exchange_rate'

//get rates
export function listExchangeRates() {
    return Object.entries(EXCHANGE_RATES).map(([asset, tokensPerUnit]) => ({ asset, tokensPerUnit }));
}