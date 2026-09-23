"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react"
import { CloseIcon } from "@/components/ui/Icon"
import { createRobotProfile, type RobotProfile } from "@/lib/robot/profile"
import { RobotAvatar } from "./RobotAvatar"
import { useRobotProfile } from "./useRobot"

type Message = {
  id: number
  role: "user" | "assistant"
  text: string
}

const STARTER = createRobotProfile()
const EXPLAIN_REQUEST = "Explain this selected text in simple terms."

function selectedCourseText(): string | null {
  const selection = window.getSelection()
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null
  const ancestor = selection.getRangeAt(0).commonAncestorContainer
  const element = ancestor.nodeType === Node.ELEMENT_NODE
    ? ancestor as Element
    : ancestor.parentElement
  if (!element?.closest("main") || element.closest("#robot-pet, input, textarea, button, [contenteditable]")) {
    return null
  }
  const text = selection.toString().replace(/\s+/g, " ").trim()
  return text.length >= 8 && text.length <= 600 ? text : null
}

export function RobotPet() {
  const pathname = usePathname()
  const { profile } = useRobotProfile()
  const robot: RobotProfile = profile ?? STARTER
  const [speechVisible, setSpeechVisible] = useState(false)
  const [followupOpen, setFollowupOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const messagesRef = useRef<Message[]>([])
  const profileRef = useRef(robot)
  const pendingRef = useRef(false)
  const lastSelectionRef = useRef("")
  const activeSelectionRef = useRef("")
  const requestRef = useRef<AbortController | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const nextId = useRef(0)

  profileRef.current = robot

  const append = useCallback((message: Omit<Message, "id">) => {
    const next = [...messagesRef.current, { ...message, id: ++nextId.current }]
    messagesRef.current = next
    setMessages(next)
  }, [])

  const ask = useCallback(async (question: string, selection = "") => {
    const trimmed = question.trim()
    if (!trimmed || pendingRef.current) return
    pendingRef.current = true
    setPending(true)
    setError("")
    setSpeechVisible(true)
    setFollowupOpen(false)
    const history = messagesRef.current.slice(-8).map(({ role, text }) => ({
      role,
      content: text.slice(0, 600),
    }))
    append({ role: "user", text: selection ? "Explain this selection" : trimmed })

    const controller = new AbortController()
    requestRef.current = controller
    try {
      const response = await fetch("/api/pet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          selection: selection || activeSelectionRef.current || undefined,
          pageTitle: document.title,
          robotName: profileRef.current.name,
          history,
        }),
        signal: controller.signal,
      })
      const result: { reply?: string; error?: string } = await response.json().catch(() => ({}))
      if (!response.ok || !result.reply) {
        throw new Error(result.error || "Pet chat isn't available on this preview.")
      }
      append({ role: "assistant", text: result.reply })
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError(cause instanceof Error ? cause.message : "I couldn't answer just now.")
      }
    } finally {
      if (requestRef.current === controller) requestRef.current = null
      pendingRef.current = false
      setPending(false)
    }
  }, [append])

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const schedule = () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        const text = selectedCourseText()
        if (!text || text === lastSelectionRef.current || pendingRef.current) return
        lastSelectionRef.current = text
        activeSelectionRef.current = text
        void ask(EXPLAIN_REQUEST, text)
      }, 450)
    }
    document.addEventListener("selectionchange", schedule)
    document.addEventListener("pointerup", schedule)
    document.addEventListener("keyup", schedule)
    return () => {
      clearTimeout(timer)
      document.removeEventListener("selectionchange", schedule)
      document.removeEventListener("pointerup", schedule)
      document.removeEventListener("keyup", schedule)
    }
  }, [ask])

  useEffect(() => {
    activeSelectionRef.current = ""
    lastSelectionRef.current = ""
  }, [pathname])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSpeechVisible(false)
        setFollowupOpen(false)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  useEffect(() => () => requestRef.current?.abort(), [])

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const question = draft.trim()
    if (!question) return
    setDraft("")
    void ask(question)
  }

  const toggleSpeech = () => {
    const next = !speechVisible
    setSpeechVisible(next)
    if (next && messagesRef.current.length === 0) {
      setFollowupOpen(true)
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }

  const latestReply = [...messages].reverse().find((message) => message.role === "assistant")

  const showFollowup = () => {
    setFollowupOpen(true)
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  return (
    <aside id="robot-pet" className="robot-pet" aria-label={`${robot.name}, your learning companion`}>
      {speechVisible ? (
        <section id="robot-pet-speech" className="robot-pet-speech" aria-label={`${robot.name} says`}>
          <button type="button" className="robot-pet-speech-close" aria-label="Dismiss pet message"
            onClick={() => setSpeechVisible(false)}>
            <CloseIcon size={16} />
          </button>
          <div className="robot-pet-speech-text" role="log" aria-live="polite" aria-relevant="text">
            {pending ? <p role="status">{robot.name} is thinking…</p> : null}
            {error ? <p className="robot-pet-error" role="alert">{error}</p> : null}
            {!pending && !error && latestReply ? <p key={latestReply.id}>{latestReply.text}</p> : null}
            {!pending && !error && !latestReply ? (
              <p>Hi, I&apos;m {robot.name}. Highlight a sentence and I&apos;ll explain it simply.</p>
            ) : null}
          </div>
          {!pending && !error && latestReply && !followupOpen ? (
            <button type="button" className="robot-pet-followup-action" onClick={showFollowup}>
              Want more? Ask a follow-up
            </button>
          ) : null}
          {followupOpen ? (
            <form className="robot-pet-form" onSubmit={submit}>
              <label className="sr-only" htmlFor="robot-pet-question">Ask {robot.name} a question</label>
              <input id="robot-pet-question" ref={inputRef} value={draft}
                onChange={(event) => setDraft(event.target.value)} maxLength={400}
                placeholder="Ask a follow-up…" disabled={pending} />
              <button type="submit" disabled={pending || !draft.trim()}>Send</button>
            </form>
          ) : null}
          <div className="robot-pet-speech-foot">
            <span>Selected text and questions go to Google Gemini. Chat stays in this tab.</span>
            <Link href="/robot" onClick={() => setSpeechVisible(false)}>Customize</Link>
          </div>
        </section>
      ) : null}

      <button type="button" className="robot-pet-trigger" onClick={toggleSpeech}
        aria-label={`${speechVisible ? "Hide" : "Talk to"} ${robot.name}`} aria-expanded={speechVisible} aria-controls="robot-pet-speech">
        <RobotAvatar decorative size={112} name={robot.name} appearance={robot.appearance}
          stage={robot.equippedStage} upgrades={robot.equippedUpgrades} animate={robot.preferences.animate} />
      </button>
    </aside>
  )
}
