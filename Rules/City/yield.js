"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const AvailableTradeRateRegistry_1 = require("@civ-clone/core-trade-rate/AvailableTradeRateRegistry");
const PlayerTradeRatesRegistry_1 = require("@civ-clone/core-trade-rate/PlayerTradeRatesRegistry");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const TradeRates_1 = require("../../TradeRates");
const Yields_1 = require("../../Yields");
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const getRules = (availableTradeRateRegistry = AvailableTradeRateRegistry_1.instance, playerTradeRatesRegistry = PlayerTradeRatesRegistry_1.instance) => [
    // v474.05's split (`CITYMGT.C` ~863-866, civ-clone/web-renderer#1617): the trade left after corruption is shared out
    //  by the player's rates, each share but Research's rounded to the nearest (`(trade × rate + 5) / 10`) in the order
    //  the rates are available and capped by what the earlier ones left, and Research takes what is left. One yield of
    //  each rate, in that order, labelled with the rate's name. None when the trade is negative.
    new Yield_1.Yield(new Effect_1.default((city, yields) => {
        const playerRates = playerTradeRatesRegistry.getByPlayer(city.player()), total = Math.max(0, (0, reduceYields_1.reduceYield)(yields, Yields_1.Trade)), tradeRates = availableTradeRateRegistry.entries(), shares = new Map();
        let remaining = total;
        tradeRates
            .filter((TradeRateType) => TradeRateType !== TradeRates_1.Research)
            .forEach((TradeRateType) => {
            const share = Math.min(Math.floor((total * playerRates.get(TradeRateType).value() + 50) / 100), remaining);
            shares.set(TradeRateType, share);
            remaining -= share;
        });
        return tradeRates.map((TradeRateType) => new TradeRateType.tradeYield(TradeRateType === TradeRates_1.Research ? remaining : shares.get(TradeRateType), TradeRateType.name));
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map