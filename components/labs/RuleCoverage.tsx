"use client"

import { useMemo, useState } from "react"
import { computeRuleCoverage, COVERAGE_RULES } from "@/lib/content/lab-computations"
import { LabNote, ScoreBar, StatTiles } from "./shared"

export function RuleCoverage() {
  const [enabled, setEnabled] = useState<string[]>(COVERAGE_RULES.map((rule) => rule.id))
  const result = useMemo(() => computeRuleCoverage(enabled), [enabled])
  const toggle = (id: string) => setEnabled((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id])
  return (
    <div className="lab-stack">
      <div className="rule-check-list" role="group" aria-label="Router rules">
        {COVERAGE_RULES.map((rule) => <label className="check-row" key={rule.id}><input type="checkbox" checked={enabled.includes(rule.id)} onChange={() => toggle(rule.id)} /><span><strong>{rule.id}</strong> <span className="lab-muted">{rule.description} → {rule.label}</span></span></label>)}
      </div>
      <LabNote>Coverage is the share matched by an enabled rule. Correctness is the share of matched fixtures that received the ground-truth label. A wrong privileged branch is more expensive than a fallback.</LabNote>
      <div className="lab-score-list"><ScoreBar label="Coverage" value={result.coverage} note={`${(result.coverage * 100).toFixed(0)}%`} /><ScoreBar label="Correctness of matched" value={result.correctness} note={`${(result.correctness * 100).toFixed(0)}%`} /></div>
      <StatTiles items={[{ label: "Matched", value: `${result.matched} / 10` }, { label: "Fallthrough", value: String(result.fallback.length) }, { label: "Mis-labelled", value: String(result.mislabelled.length), emphasis: true, foot: "costlier than a fallback" }]} />
      <div className="lab-columns"><div><h3 className="lab-subhead">Fallback</h3><ul className="lab-list">{result.fallback.map((fixture) => <li key={fixture.id}>{fixture.id}<span>{fixture.label}</span></li>)}</ul></div><div><h3 className="lab-subhead">Mis-labelled</h3><ul className="lab-list">{result.mislabelled.map(({ fixture, rule, chosen }) => <li key={fixture.id}>{fixture.id}<span>{chosen} via {rule.id}</span></li>)}</ul></div></div>
    </div>
  )
}
