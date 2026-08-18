"use client"

import { useMemo, useState } from "react"
import { rankCorpus, RETRIEVAL_CORPUS, RETRIEVAL_QUERIES, type RankingMode } from "@/lib/content/lab-computations"
import { LabNote, StatTiles } from "./shared"

export function RetrievalRanking() {
  const [queryIndex, setQueryIndex] = useState(0)
  const [mode, setMode] = useState<RankingMode>("hybrid")
  const [expanded, setExpanded] = useState(true)
  const [filtered, setFiltered] = useState(true)
  const result = useMemo(() => rankCorpus(queryIndex, mode, expanded, filtered), [queryIndex, mode, expanded, filtered])
  const maxScore = Math.max(...result.ranked.map((entry) => entry.score), 0.0001)
  return (
    <div className="lab-stack">
      <div className="lab-controls"><label className="lab-field-inline" htmlFor="ranking-query">Query<select id="ranking-query" value={queryIndex} onChange={(event) => setQueryIndex(Number(event.target.value))}>{RETRIEVAL_QUERIES.map((query, index) => <option value={index} key={query.text}>{index + 1}. {query.text}</option>)}</select></label><label className="lab-field-inline" htmlFor="ranking-mode">Ranking<select id="ranking-mode" value={mode} onChange={(event) => setMode(event.target.value as RankingMode)}><option value="lexical">Lexical TF-IDF</option><option value="semantic">Semantic cosine</option><option value="hybrid">Hybrid RRF</option></select></label><label className="check-row"><input type="checkbox" checked={expanded} onChange={(event) => setExpanded(event.target.checked)} /> Query expansion</label><label className="check-row"><input type="checkbox" checked={filtered} onChange={(event) => setFiltered(event.target.checked)} /> Current-only filter</label></div>
      <LabNote>The concept vectors are hand-authored because no embedding model runs in a static page. The TF-IDF, fusion, and metadata filter are real.</LabNote>
      <StatTiles items={[{ label: "Correct document", value: result.correctRank === null ? "not returned" : "rank " + result.correctRank, foot: RETRIEVAL_CORPUS[result.query.want].id }, { label: "Returned", value: String(result.ranked.length), foot: filtered ? "current documents" : "all documents" }, { label: "Scoring", value: result.unit === "rrf" ? "RRF @ 60" : "cosine", foot: mode === "lexical" ? "TF-IDF terms" : mode === "semantic" ? "concept vectors" : "two ranked lists" }]} />
      <div className="ranking-list" aria-label="Ranked retrieval results">{result.ranked.map((entry, rank) => { const document = RETRIEVAL_CORPUS[entry.index]; return <article className="ranking-row" key={document.id}><div className="ranking-row-head"><span className="ranking-rank">{rank + 1}</span><strong>{document.id}</strong>{document.status !== "current" ? <span className="ranking-tag">superseded</span> : null}<span className="ranking-score">{entry.score.toFixed(4)}</span></div><div className="rank-bar" aria-hidden="true"><span className="lab-score-fill" style={{ transform: "scaleX(" + entry.score / maxScore + ")" }} /></div><p>{document.owner} · verified {document.verified} · {document.text}</p></article> })}</div>
      <p className="lab-note">Correct document <strong>{RETRIEVAL_CORPUS[result.query.want].id}</strong> ranked {result.correctRank === null ? "outside the returned set" : result.correctRank + " of " + result.ranked.length} for this configuration.</p>
    </div>
  )
}
