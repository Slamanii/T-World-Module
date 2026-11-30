export const EXCHANGE_RATES: Record<string, number> = {
    "MOCK_USDT": 100, // 1 MOCK_USDT = 100 tokens
    "MOCK_ETH": 200, // 1 MOCK_ETH = 200 tokens
}

export function calculate_exchange(tokenAmount: number, toAsset: string): { assetAmount: number; rate: number } {
    const rate = EXCHANGE_RATES[toAsset];

    if(!rate) throw new Error(`Unknown asset: ${toAsset}`);
    return { assetAmount: tokenAmount / rate, rate };

}