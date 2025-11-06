import axios from "axios";
import { useEffect, useMemo, useState } from "react";

type Breed = { id: string; name: string };
type Img = { id: string; url: string };

const KEY = import.meta.env.VITE_CAT_API_KEY as string | undefined;

export default function App() {
  const [breeds, setBreeds] = useState<Breed[]>([]);
  const [breed, setBreed] = useState<string>("");
  const [page, setPage] = useState(0);
  const [items, setItems] = useState<Img[]>([]);
  const [loading, setLoading] = useState(false);

  const headers = useMemo(() => KEY ? { "x-api-key": KEY } : undefined, []);

  async function loadBreeds() {
    const { data } = await axios.get<Breed[]>("https://api.thecatapi.com/v1/breeds", { headers });
    setBreeds(data);
  }

  async function loadImages(nextPage = 0, append = false) {
    setLoading(true);
    const url = new URL("https://api.thecatapi.com/v1/images/search");
    url.searchParams.set("limit", "12");
    url.searchParams.set("page", String(nextPage));
    url.searchParams.set("order", "Desc");
    if (breed) url.searchParams.set("breed_ids", breed);
    const { data } = await axios.get<Img[]>(url.toString(), { headers });
    setItems(v => append ? [...v, ...data] : data);
    setPage(nextPage);
    setLoading(false);
  }

  useEffect(() => { loadBreeds(); }, []);
  useEffect(() => { loadImages(0, false); }, [breed]);

  return (
    <div className="wrap">
      <div className="head">
        <select value={breed} onChange={e=>setBreed(e.target.value)}>
          <option value="">Все породы</option>
          {breeds.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <button onClick={()=>loadImages(0,false)}>Обновить</button>
      </div>

      <div className="grid">
        {items.map(it => (
          <div key={it.id} className="card">
            <img src={it.url} alt="" loading="lazy" />
          </div>
        ))}
      </div>

      <button className="load" onClick={()=>loadImages(page+1,true)} disabled={loading}>
        {loading ? "Гружу…" : "Ещё котиков"}
      </button>
    </div>
  );
}
