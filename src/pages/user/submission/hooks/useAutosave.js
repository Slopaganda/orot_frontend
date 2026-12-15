import { useEffect, useEffectEvent, useRef, useState } from 'react'

const IDLE_MS = 2_000
const MAX_WAIT_MS = 30_000

// 입력이 2초 멈추거나 최대 30초마다 자동 저장한다. 요청은 차례대로 보내고, saveNow는 부른 시점의 최신 값이 저장될 때까지 기다린다
export default function useAutosave({ value, enabled, save }) {
  const key = JSON.stringify(value)

  const [savedKey, setSavedKey] = useState(key)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  const dirty = key !== savedKey

  const valueRef = useRef(value)
  const enabledRef = useRef(enabled)
  const savedKeyRef = useRef(key)
  useEffect(() => {
    valueRef.current = value
    enabledRef.current = enabled
  })

  const queueRef = useRef(Promise.resolve())
  const dirtySinceRef = useRef(null)
  const discardedRef = useRef(false)

  const saveOnce = async () => {
    const snapshot = valueRef.current
    const snapshotKey = JSON.stringify(snapshot)
    if (snapshotKey === savedKeyRef.current || !enabledRef.current || discardedRef.current) return

    setSaving(true)
    try {
      await save(snapshot)
      savedKeyRef.current = snapshotKey
      setSavedKey(snapshotKey)
      setFailed(false)
      if (snapshotKey === JSON.stringify(valueRef.current)) dirtySinceRef.current = null
    } catch (error) {
      setFailed(true)
      throw error
    } finally {
      setSaving(false)
    }
  }

  const saveNow = () => {
    const run = queueRef.current.catch(() => {}).then(saveOnce)
    queueRef.current = run
    return run
  }

  const onTimer = useEffectEvent(() => {
    saveNow().catch(() => {})
  })

  const onLeave = useEffectEvent(() => {
    if (!discardedRef.current && enabledRef.current && JSON.stringify(valueRef.current) !== savedKeyRef.current) saveNow().catch(() => {})
  })
  useEffect(() => () => onLeave(), [])

  useEffect(() => {
    if (!enabled || !dirty) return

    const now = Date.now()
    dirtySinceRef.current ??= now
    const delay = Math.min(IDLE_MS, Math.max(0, dirtySinceRef.current + MAX_WAIT_MS - now))
    const timer = setTimeout(onTimer, delay)
    return () => clearTimeout(timer)
  }, [key, enabled, dirty])

  const discard = () => {
    discardedRef.current = true
  }

  return { dirty, saving, failed: failed && dirty, saveNow, discard }
}
