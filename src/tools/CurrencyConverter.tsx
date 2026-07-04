import { useEffect, useMemo, useState } from "react";
import { bgFetch } from "../lib/messaging";
import { Btn, Hint, Select, Spinner, TextInput } from "../ui/kit";

const COMMON = ["USD", "EUR", "GBP", "JPY", "CNY", "CAD", "AUD", "CHF", "INR", "BRL", "MXN", "KRW", "SEK", "NOK", "PLN", "SGD", "NZD", "ZAR", "TRY", "AED"];
const CACHE_KEY = "wdp-currency-rates";
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

interface Rates {
  base: string;
  fetchedAt: number;
  rates: Record<string, number>;
}

export default function CurrencyConverter() {
  const [amount, setAmount] = useState("100");
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("EUR");
  const [rates, setRates] = useState<Rates | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async (force = false) => {
    setBusy(true);
    setError(null);
    try {
      if (!force) {
        const cached = await chrome.storage?.session?.get(CACHE_KEY).catch(() => null);
        const c = cached?.[CACHE_KEY] as Rates | undefined;
        if (c && Date.now() - c.fetchedAt < CACHE_TTL) {
          setRates(c);
          setBusy(false);
          return;
        }
      }
      const res = await bgFetch("https://open.er-api.com/v6/latest/USD");
      if (res.status !== 200) throw new Error(`Rates API returned HTTP ${res.status}`);
      const json = JSON.parse(res.body);
      const next: Rates = { base: "USD", fetchedAt: Date.now(), rates: json.rates };
      setRates(next);
      chrome.storage?.session?.set({ [CACHE_KEY]: next }).catch(() => {});
    } catch (e) {
      setError(String((e as Error).message ?? e));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const allCurrencies = useMemo(
    () => (rates ? Object.keys(rates.rates).sort() : COMMON),
    [rates],
  );

  const result = useMemo(() => {
    const amt = parseFloat(amount);
    if (!rates || isNaN(amt)) return null;
    const rFrom = rates.rates[from];
    const rTo = rates.rates[to];
    if (!rFrom || !rTo) return null;
    const rate = rTo / rFrom;
    return { value: amt * rate, rate };
  }, [amount, from, to, rates]);

  const currencySelect = (value: string, onChange: (v: string) => void) => (
    <Select value={value} onChange={(e) => onChange(e.target.value)} className="flex-1">
      <optgroup label="Common">
        {COMMON.filter((c) => allCurrencies.includes(c)).map((c) => (
          <option key={c}>{c}</option>
        ))}
      </optgroup>
      <optgroup label="All">
        {allCurrencies.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </optgroup>
    </Select>
  );

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center gap-2">
        <TextInput
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-28 font-code"
        />
        {currencySelect(from, setFrom)}
        <button
          onClick={() => {
            setFrom(to);
            setTo(from);
          }}
          className="shrink-0 rounded-lg bg-white/[0.05] px-2 py-1.5 text-mist-400 hover:bg-white/[0.08]"
          title="Swap"
        >
          ⇄
        </button>
        {currencySelect(to, setTo)}
      </div>

      {busy && <Spinner />}
      {error && <p className="text-[11.5px] text-rose-300">{error}</p>}

      {result && (
        <div className="rounded-tool border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-center">
          <p className="text-[22px] font-semibold wdp-accent-text">
            {result.value.toLocaleString(undefined, { maximumFractionDigits: 2 })} {to}
          </p>
          <p className="mt-1 font-code text-[10.5px] text-mist-500">
            1 {from} = {result.rate.toFixed(4)} {to}
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {[["USD", "EUR"], ["EUR", "GBP"], ["USD", "JPY"], ["USD", "INR"], ["GBP", "USD"]].map(([f, t]) => (
          <button
            key={f + t}
            onClick={() => {
              setFrom(f);
              setTo(t);
            }}
            className="rounded-md bg-white/[0.05] px-2 py-1 font-code text-[10px] text-mist-400 hover:bg-white/[0.08]"
          >
            {f}→{t}
          </button>
        ))}
        <Btn className="ml-auto" onClick={() => load(true)}>Refresh rates</Btn>
      </div>

      {rates && (
        <Hint>
          Rates from open.er-api.com, cached {Math.round((Date.now() - rates.fetchedAt) / 60000)} min ago.
        </Hint>
      )}
    </div>
  );
}
