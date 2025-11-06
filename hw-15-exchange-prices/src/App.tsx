import axios from "axios";
import { useEffect, useMemo, useState } from "react";

type RatesMap = Record<string, number>;

export default function App() {
  const [base, setBase] = useState("USD");
  const [date, setDate] = useState<string>("");
  const [rates, setRates] = useState<RatesMap>({});
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function load(code: string) {
    setLoading(true);
    setErr("");
    try {
      const { data } = await axios.get(`https://api.exchangerate-api.com/v4/latest/${code}`);
      setBase(data.base || code);
      setDate(data.time_last_update_utc || "");
      setRates(data.rates || {});
    } catch (e) {
      setErr("API недоступно");
      setRates({});
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(base); }, []);

  const list = useMemo(() =>
    Object.entries(rates)
      .filter(([k]) => k.toLowerCase().includes(q.toLowerCase()))
      .sort(([a],[b]) => a.localeCompare(b))
  , [rates, q]);

  return (
    <div className="wrap">
      <div className="head">
        <h1>Курсы относительно {base}</h1>
        <div className="search"><input placeholder="Поиск по коду (EUR, UAH…)" value={q} onChange={e=>setQ(e.target.value)} /></div>
        <div className="meta">{date}</div>
      </div>

      {loading && <div className="loading">Загружаю…</div>}
      {err && <div className="error">{err}</div>}

      {!loading && !err && (
        <table>
          <thead>
            <tr className="row">
              <th>Валюта</th>
              <th className="rate">1 {base} =</th>
            </tr>
          </thead>
          <tbody>
            {list.map(([code, rate]) => (
              <tr key={code} className="row">
                <td>{code}</td>
                <td className="rate">{rate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
