import {
  AvailableTradeRateRegistry,
  instance as availableTradeRateRegistryInstance,
} from '@civ-clone/core-trade-rate/AvailableTradeRateRegistry';
import {
  PlayerTradeRatesRegistry,
  instance as playerTradeRatesRegistryInstance,
} from '@civ-clone/core-trade-rate/PlayerTradeRatesRegistry';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Research } from '../../TradeRates';
import { Trade } from '../../Yields';
import TradeRate from '@civ-clone/core-trade-rate/TradeRate';
import Yield from '@civ-clone/core-yield/Yield';
import { Yield as YieldRule } from '@civ-clone/core-city/Rules/Yield';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';

export const getRules: (
  availableTradeRateRegistry?: AvailableTradeRateRegistry,
  playerTradeRatesRegistry?: PlayerTradeRatesRegistry
) => YieldRule[] = (
  availableTradeRateRegistry: AvailableTradeRateRegistry = availableTradeRateRegistryInstance,
  playerTradeRatesRegistry: PlayerTradeRatesRegistry = playerTradeRatesRegistryInstance
): YieldRule[] => [
  // v474.05's split (`CITYMGT.C` ~863-866, civ-clone/web-renderer#1617): the trade left after corruption is shared out
  //  by the player's rates, each share but Research's rounded to the nearest (`(trade × rate + 5) / 10`) in the order
  //  the rates are available and capped by what the earlier ones left, and Research takes what is left. One yield of
  //  each rate, in that order, labelled with the rate's name. None when the trade is negative.
  new YieldRule(
    new Effect((city: City, yields: Yield[]): Yield[] => {
      const playerRates = playerTradeRatesRegistry.getByPlayer(city.player()),
        total = Math.max(0, reduceYield(yields, Trade)),
        tradeRates =
          availableTradeRateRegistry.entries() as (typeof TradeRate)[],
        shares = new Map<typeof TradeRate, number>();

      let remaining = total;

      tradeRates
        .filter(
          (TradeRateType: typeof TradeRate): boolean =>
            TradeRateType !== Research
        )
        .forEach((TradeRateType: typeof TradeRate): void => {
          const share = Math.min(
            Math.floor(
              (total * playerRates.get(TradeRateType).value() + 50) / 100
            ),
            remaining
          );

          shares.set(TradeRateType, share);
          remaining -= share;
        });

      return tradeRates.map(
        (TradeRateType: typeof TradeRate): Yield =>
          new TradeRateType.tradeYield(
            TradeRateType === Research ? remaining : shares.get(TradeRateType)!,
            TradeRateType.name
          )
      );
    })
  ),
];

export default getRules;
