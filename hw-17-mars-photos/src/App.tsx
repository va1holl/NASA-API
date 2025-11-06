import { useEffect, useMemo, useState } from "react";

type NasaData = { nasa_id: string; title: string; date_created: string; description?: string };
type NasaLink = { href: string; rel?: string; render?: string };
type NasaItem = { data: NasaData[]; links?: NasaLink[]; href: string };
type AssetItem = { href: string };

const API = "https://images-api.nasa.gov";

function thumbOf(item: NasaItem) {
  const t = item.links?.find(l => l.render === "image")?.href || item.links?.[0]?.href;
  return t || "";
}

export default function App() {
  const [q, setQ] = useState("mars");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<NasaItem[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [viewer, setViewer] = useState<{ id: string; url: string; title: string } | null>(null);

  const url = useMemo(() => {
    const u = new URL(API + "/search");
    u.searchParams.set("q", q.trim() || "space");
    u.searchParams.set("media_type", "image");
    u.searchParams.set("page", String(page));
    return u.toString();
  }, [q, page]);

  async function load() {
    setLoading(true);
    setErr("");
    try {
      const r = await fetch(url, { cache: "no-store" });
      if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
      const data = await r.json();
      const coll = data?.collection;
      setItems(coll?.items || []);
      setTotal(coll?.metadata?.total_hits ?? null);
    } catch (e: any) {
      setErr(e?.message || "Запрос не удался");
      setItems([]);
      setTotal(null);
    } finally {
      setLoading(false);
    }
  }

  async function openAsset(nasa_id: string, title: string) {
    try {
      const r = await fetch(`${API}/asset/${nasa_id}`, { cache: "no-store" });
      if (!r.ok) throw new Error("asset error");
      const data = await r.json();
      const list: AssetItem[] = data?.collection?.items || [];
      const orig = list.find(x => x.href.toLowerCase().includes("~orig"))?.href;
      const last = list[list.length - 1]?.href;
      const url = orig || last || "";
      if (!url) return;
      setViewer({ id: nasa_id, url, title });
    } catch {}
  }

  useEffect(() => { load(); }, [url]);

  return (
    <div className="wrap">
      <div className="controls">
        <input
          className="q"
          placeholder="Поиск по NASA Images (например, mars)"
          value={q}
          onChange={e => setQ(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") setPage(1); }}
        />
        <button onClick={() => setPage(1)} disabled={loading}>Искать</button>
        <div className="meta">{total !== null ? `Найдено: ${total.toLocaleString("en-US")}` : ""}</div>
      </div>

      {err && <div className="error">{err}</div>}
      {loading && <div className="loading">Гружу…</div>}

      {!loading && !err && (
        <>
          <div className="grid">
            {items.map((it) => {
              const d = it.data[0];
              const t = thumbOf(it);
              if (!d) return null;
              return (
                <button
                  key={d.nasa_id}
                  className="card"
                  onClick={() => openAsset(d.nasa_id, d.title)}
                  title={d.title}
                >
                  {t ? <img src={t} alt="" loading="lazy" /> : <div className="noimg">no preview</div>}
                  <div className="caption">
                    <div className="cap-title">{d.title}</div>
                    <div className="cap-date">{new Date(d.date_created).toLocaleDateString()}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pager">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1 || loading}>‹ Пред</button>
            <div className="pgnum">Стр. {page}</div>
            <button onClick={() => setPage(p => p + 1)} disabled={loading}>След ›</button>
          </div>
        </>
      )}

      {viewer && (
        <div className="modal" onClick={() => setViewer(null)}>
          <div className="modal-body" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <div className="mh-title">{viewer.title}</div>
              <button className="close" onClick={() => setViewer(null)}>×</button>
            </div>
            <div className="modal-imgwrap">
              <img src={viewer.url} alt="" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
