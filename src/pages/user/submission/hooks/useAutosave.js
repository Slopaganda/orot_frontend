import { useEffect, useEffectEvent, useRef, useState } from 'react'

const IDLE_MS = 2_000
const MAX_WAIT_MS = 30_000

// 입력이 2초 멈추거나 최대 30초마다 자동 저장한다. 요청은 한 번에 하나씩 보낸다
export default function useAutosave({ value, enabled, save }) {
  const key = JSON.stringify(value)

  const [savedKey, setSavedKey] = useState(key)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  const dirty = key !== savedKey

  const valueRef = useRef(value)
  useEffect(() => {
    valueRef.current = value
  })

  const runningRef = useRef(null)
  const pendingRef = useRef(false)
  const dirtySinceRef = useRef(null)

  const saveNow = () => {
    if (runningRef.current) {
      pendingRef.current = true
      return runningRef.current
    }

    const snapshot = valueRef.current
    setSaving(true)
    const run = save(snapshot)
      .then(
        () => {
          setSavedKey(JSON.stringify(snapshot))
          setFailed(false)
          dirtySinceRef.current = null
        },
        (error) => {
          setFailed(true)
          throw error
        },
      )
      .finally(() => {
        runningRef.current = null
        setSaving(false)
        if (pendingRef.current) {
          pendingRef.current = false
          saveNow().catch(() => {})
        }
      })

    runningRef.current = run
    return run
  }

  const onTimer = useEffectEvent(() => {
    saveNow().catch(() => {})
  })

  useEffect(() => {
    if (!enabled || !dirty) return

    const now = Date.now()
    dirtySinceRef.current ??= now
    const delay = Math.min(IDLE_MS, Math.max(0, dirtySinceRef.current + MAX_WAIT_MS - now))
    const timer = setTimeout(onTimer, delay)
    return () => clearTimeout(timer)
  }, [key, enabled, dirty])

  return { dirty, saving, failed, saveNow }
}
