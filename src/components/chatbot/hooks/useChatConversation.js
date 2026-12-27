import { useEffect, useRef, useState } from 'react'
import { useChatMessages, useSaveConsult, useSendChatMessage } from '../../../hooks/useChatbot.js'
import { errorMessage } from '../../../utils/apiError.js'
import { readChatDraft, saveChatDraft } from '../utils/chatDraft.js'
import { findField, getConsultResult, restoreConsults, RESULT_MESSAGE, STEPS } from '../utils/consult.js'
import { MENUS } from '../utils/questions.js'

const FAIL_MESSAGE = '지금은 답을 가져오지 못했어요. 잠시 뒤에 다시 물어봐 주세요.'

// 새 대화의 처음 상태
// - view: 'home'(첫 화면) | 'chat'(대화) | 'consult'(분야 상담) | 'history'(지난 대화), picks: 상담에서 고른 답
// - draft: 입력칸에 쓰던 글
// - sessionId: 서버의 대화 번호, resumedId: 다시 연 지난 대화의 번호 (새 대화면 null)
const EMPTY = {
  view: 'home',
  conversationView: 'chat',
  purpose: 'AUTO',
  conversationPurpose: 'AUTO',
  entries: [],
  picks: [],
  sessionId: null,
  resumedId: null,
  waiting: false,
  draft: '',
  consultDirty: false,
  consultSaving: false,
}

const CONSULT_OPTION = { label: '분야 상담 시작하기', action: { type: 'consult' } }

const RESTART_OPTION = { label: '처음부터 다시 고를래요', action: { type: 'restart' } }

// 상담 질문과 보기. 두 번째 질문부터는 처음부터 다시 고르는 버튼을 함께 보여 준다
const askStep = (step, text = STEPS[step].question) => ({
  role: 'bot',
  text,
  options: [
    ...STEPS[step].options.map((pick) => ({ label: pick[0], action: { type: 'pick', pick } })),
    ...(step > 0 ? [RESTART_OPTION] : []),
  ],
})

// 마지막으로 시작한 상담의 첫 질문 자리
const findFirstStep = (entries) =>
  entries.findLastIndex(({ role, text }) => role === 'bot' && text === STEPS[0].question)

const toRetry = (question, purpose) => [{ label: '다시 물어보기', action: { type: 'retry', question, purpose } }]

// 서버의 대화 내용을 화면의 entries로 바꾼다
const toEntries = (messages = []) =>
  restoreConsults(
    messages.map(({ role, content, sources = [] }) => ({
      role: role === 'USER' ? 'user' : 'bot',
      text: content,
      sources,
    })),
  )

// 보관해 둔 대화를 이어서 시작한다. 답을 기다리다 화면이 새로 열렸으면 그 답은 받을 수 없으므로 다시 물어보게 한다
function restore(memberId) {
  const saved = memberId && readChatDraft(memberId)
  if (!saved) return EMPTY
  // 이전 버전에서 보관한 진행 중 상담도 메뉴를 다녀온 뒤 이어갈 수 있다.
  saved.conversationView ??= saved.view === 'consult' ? 'consult' : 'chat'
  saved.purpose ??= saved.conversationView === 'consult' ? 'FIELD' : 'AUTO'
  saved.conversationPurpose ??= saved.purpose
  if (saved.consultSaving) {
    saved.consultSaving = false
    saved.consultDirty = true
    saved.entries = saved.entries.map((entry) => (entry.result ? { ...entry, unsaved: true } : entry))
  }
  if (saved.conversationView === 'consult' && saved.picks.length > 0 && saved.picks.length < STEPS.length) {
    saved.consultDirty = true
  }
  if (!saved.waiting) return { ...EMPTY, ...saved }

  const question = saved.entries.findLast(({ role }) => role === 'user')?.text
  const notice = {
    role: 'bot',
    text: '화면이 새로 열려서 답을 받지 못했어요. 다시 물어봐 주세요.',
    options: toRetry(question, saved.conversationPurpose),
  }
  return { ...EMPTY, ...saved, waiting: false, entries: [...saved.entries, notice] }
}

// 대화 한 개의 상태와 동작. 회원(memberId)이 바뀌면 그 회원의 대화로 바꾸고, 로그인하지 않았으면 null이다
// entries는 { role: 'user' | 'bot', text, sources, result, unsaved, options } 목록이다
export default function useChatConversation(memberId) {
  const [chat, setChat] = useState(() => restore(memberId))
  const [owner, setOwner] = useState(memberId)
  const [pendingNavigation, setPendingNavigation] = useState(null)
  const { mutateAsync: sendMessage } = useSendChatMessage()
  const { mutateAsync: saveConsult } = useSaveConsult()
  const history = useChatMessages(chat.resumedId)

  if (owner !== memberId) {
    setOwner(memberId)
    setChat(restore(memberId))
    setPendingNavigation(null)
  }

  // 대화를 새로 시작하거나 회원이 바뀔 때마다 늘린다. 이전 대화에서 늦게 온 답을 버리는 데 쓴다
  const conversationRef = useRef(0)
  const purposeRevisionRef = useRef(0)

  // 저장 중인 상담. 끝나면 이어서 쓸 대화 번호를 준다(없으면 null). 바로 이어서 물어도 같은 대화에 남게 기다리는 데 쓴다
  const savingRef = useRef(null)

  // 답을 기다리는 중이거나 지난 대화를 불러오지 못했으면 새 말을 보낼 수 없다
  const busy = chat.waiting || chat.consultSaving || (chat.resumedId !== null && !history.data)

  const past = toEntries(history.data)
  const entries = [...past, ...chat.entries].map((entry, index) => ({ key: index, ...entry }))

  useEffect(
    () => () => {
      conversationRef.current += 1
      savingRef.current = null
    },
    [memberId],
  )

  // 다시 연 지난 대화는 불러온 내용까지 보관한다. 나중에 또 불러오면 이어서 나눈 말과 겹친다
  useEffect(() => {
    if (!memberId) return
    saveChatDraft(
      memberId,
      history.data ? { ...chat, entries: [...toEntries(history.data), ...chat.entries], resumedId: null } : chat,
    )
  }, [memberId, chat, history.data])

  const add = (newEntries, patch = {}) =>
    setChat((prev) => ({ ...prev, ...patch, entries: [...prev.entries, ...newEntries] }))

  const request = async (question, purpose, currentId = chat.sessionId) => {
    const conversation = conversationRef.current
    const purposeRevision = purposeRevisionRef.current
    let reply
    try {
      const { sessionId, content, sources, purpose: resolvedPurpose = purpose } = await sendMessage({
        sessionId: (await savingRef.current) ?? currentId,
        content: question,
        purpose,
      })
      const isField = sources.some(({ type }) => type === 'FIELD')
      reply = {
        patch: { sessionId },
        purpose: resolvedPurpose,
        entry: {
          role: 'bot',
          text: content,
          sources,
          options: isField ? [CONSULT_OPTION] : [],
        },
      }
    } catch (error) {
      reply = {
        entry: {
          role: 'bot',
          text: errorMessage(error, FAIL_MESSAGE),
          options: toRetry(question, purpose),
        },
      }
    }
    if (conversation === conversationRef.current) {
      setChat((prev) => ({
        ...prev, ...reply.patch, waiting: false,
        purpose: purposeRevision === purposeRevisionRef.current ? reply.purpose ?? prev.purpose : prev.purpose,
        conversationPurpose: reply.purpose ?? prev.conversationPurpose,
        entries: [...prev.entries, reply.entry],
      }))
    }
  }

  // 대화가 보이지 않는 화면(첫 화면, 메뉴, 지난 대화 목록)에서 시작한 말은 이전 대화에 붙이지 않고 새 대화로 보낸다
  // 이어서 쓰려면 '대화로 돌아가기'로 간다
  const atStart = chat.view !== 'chat' && chat.view !== 'consult'

  // 새 대화를 열면서 첫 질문을 보낸다
  const askInNew = (question, purpose) => {
    conversationRef.current += 1
    purposeRevisionRef.current += 1
    savingRef.current = null
    setChat((prev) => ({
      ...EMPTY, draft: prev.draft, view: 'chat', waiting: true, purpose, conversationPurpose: purpose,
      entries: [{ role: 'user', text: question }],
    }))
    void request(question, purpose, null)
  }

  // typed는 입력칸에 직접 쓴 글일 때 true. 이동을 취소하면 입력칸에 되돌려 준다
  const ask = (question, purpose = chat.purpose, typed = false) => {
    if (busy) return
    if (atStart) {
      if (chat.consultDirty) setPendingNavigation({ question, purpose, typed })
      else askInNew(question, purpose)
      return
    }
    purposeRevisionRef.current += 1
    add([{ role: 'user', text: question }], {
      view: 'chat', conversationView: 'chat', waiting: true, purpose, conversationPurpose: purpose,
    })
    void request(question, purpose)
  }

  // 실패한 안내를 지우고 같은 질문을 다시 보낸다
  const retry = (question, purpose = chat.purpose) => {
    if (busy) return
    setChat((prev) => ({ ...prev, waiting: true, entries: prev.entries.slice(0, -1) }))
    void request(question, purpose)
  }

  const startConsult = (text = '나에게 맞는 분야가 궁금해요') => {
    if (busy) return
    if (chat.consultDirty) {
      purposeRevisionRef.current += 1
      setChat((prev) => ({ ...prev, view: 'consult', conversationView: 'consult', purpose: 'FIELD', conversationPurpose: 'FIELD' }))
      return
    }
    if (atStart) {
      conversationRef.current += 1
      savingRef.current = null
    }
    purposeRevisionRef.current += 1
    setChat((prev) => {
      const base = atStart ? { ...EMPTY, draft: prev.draft } : prev
      return {
        ...base, view: 'consult', conversationView: 'consult', picks: [], consultDirty: false,
        purpose: 'FIELD', conversationPurpose: 'FIELD',
        entries: [...base.entries, { role: 'user', text }, askStep(0)],
      }
    })
  }

  // 끝난 상담을 지난 대화에 남긴다. 저장하지 못해도 결과는 그대로 두고 알려만 준다
  const save = async (picks, result) => {
    const conversation = conversationRef.current
    const previousId = (await savingRef.current) ?? chat.sessionId
    try {
      const answers = picks.map(([content, field]) => ({ content, field }))
      const { sessionId } = await saveConsult({ sessionId: previousId, answers })
      if (conversation === conversationRef.current) {
        setChat((prev) => ({ ...prev, sessionId, consultDirty: false, consultSaving: false }))
      }
      return sessionId
    } catch {
      if (conversation === conversationRef.current) {
        setChat((prev) => ({
          ...prev,
          consultDirty: true,
          consultSaving: false,
          entries: prev.entries.map((entry) => (entry.result === result ? { ...entry, unsaved: true } : entry)),
        }))
      }
      return previousId
    }
  }

  const pick = (choice) => {
    const picks = [...chat.picks, choice]
    const answer = { role: 'user', text: choice[0] }
    if (picks.length < STEPS.length) {
      return add([answer, askStep(picks.length)], { picks, view: 'consult', consultDirty: true })
    }

    const result = getConsultResult(picks)
    add([answer, { role: 'bot', text: RESULT_MESSAGE, result }], {
      picks, view: 'consult', consultDirty: true, consultSaving: true,
    })
    savingRef.current = save(picks, result)
  }

  // 고르던 답을 지우고 첫 질문부터 다시 고른다. 상담 전에 나눈 대화는 그대로 둔다
  const restartConsult = () =>
    setChat((prev) => ({
      ...prev, picks: [], consultDirty: false, entries: prev.entries.slice(0, findFirstStep(prev.entries) + 1),
    }))

  // 입력칸에 직접 쓴 글. 상담 중이면 답으로 보고, 아니면 서버에 물어본다
  const submit = (text) => {
    if (chat.view !== 'consult' || chat.purpose !== 'FIELD' || chat.picks.length >= STEPS.length) return ask(text, chat.purpose, true)

    const field = findField(text, chat.picks.length)
    if (field) return pick([text, field])
    add(
      [
        { role: 'user', text },
        askStep(chat.picks.length, '조금만 더 알려 주세요. 아래에서 가장 가까운 걸 골라도 좋아요.'),
      ],
      { view: 'consult', consultDirty: true },
    )
  }

  // 메뉴와 목록은 현재 대화를 유지한 채 열고, 대화 기록에는 남기지 않는다.
  const showMenu = (menu) => {
    purposeRevisionRef.current += 1
    setChat((prev) => ({ ...prev, view: menu, purpose: MENUS[menu].purpose }))
  }

  // 첫 화면과 지난 대화 목록에서는 앞 대화의 목적을 쓰지 않는다. '대화로 돌아가기'를 누르면 원래 목적으로 되돌린다
  const leaveTo = (view) => {
    purposeRevisionRef.current += 1
    setChat((prev) => ({ ...prev, view, purpose: 'AUTO' }))
  }

  const runAction = (action) => {
    if (action.type === 'ask') ask(action.question)
    if (action.type === 'retry') retry(action.question, action.purpose)
    if (action.type === 'consult') startConsult(action.text)
    if (action.type === 'pick') pick(action.pick)
    if (action.type === 'restart') restartConsult()
  }

  // 지금 대화를 접고 다른 화면으로 간다. 서버에 저장된 대화는 지난 대화에 남는다
  const moveTo = (next) => {
    conversationRef.current += 1
    purposeRevisionRef.current += 1
    savingRef.current = null
    setChat({ ...EMPTY, ...next })
  }

  const requestMove = (next) => {
    if (chat.consultDirty || chat.consultSaving) setPendingNavigation(next)
    else moveTo(next)
  }

  // 상담만 끝내고 첫 화면으로 간다. 상담 앞뒤로 나눈 대화는 남겨 '대화로 돌아가기'로 이어 쓴다
  const endConsult = () => {
    // 상담은 첫 질문 바로 앞의 말로 시작하고, 끝까지 마쳤으면 결과에서 끝난다
    const first = findFirstStep(chat.entries)
    const result = chat.entries.findIndex((entry, index) => index > first && entry.result)
    const rest = chat.entries.filter((_, index) => index < first - 1 || (result !== -1 && index > result))
    if (rest.length === 0 && chat.sessionId === null) return moveTo({ view: 'home' })
    // 저장 중이면 늦게 온 저장 결과를 버린다. 기다리던 답은 그대로 받는다
    if (chat.consultSaving) {
      conversationRef.current += 1
      savingRef.current = null
    }
    purposeRevisionRef.current += 1
    setChat((prev) => ({
      ...prev, view: 'home', conversationView: 'chat', purpose: 'AUTO', conversationPurpose: 'AUTO',
      picks: [], consultDirty: false, consultSaving: false, entries: rest,
    }))
  }

  // 끝나지 않은 상담이 있으면 첫 화면으로 가기 전에 종료할지 확인한다. 없으면 대화를 남겨 두고 간다
  const showHome = () => {
    if (chat.consultDirty || chat.consultSaving) setPendingNavigation({ endConsult: true })
    else leaveTo('home')
  }

  const continueConversation = () => {
    purposeRevisionRef.current += 1
    setChat((prev) => ({ ...prev, view: prev.conversationView, purpose: prev.conversationPurpose }))
  }

  return {
    view: chat.view,
    picks: chat.picks,
    sessionId: chat.sessionId,
    purpose: chat.purpose,
    // 이 대화에서 새로 받은 답의 수
    replyCount: chat.entries.filter(({ role }) => role === 'bot').length,
    waiting: chat.waiting,
    busy,
    entries,
    draft: chat.draft,
    setDraft: (draft) => setChat((prev) => ({ ...prev, draft })),
    history,
    submit,
    ask,
    startConsult,
    showMenu,
    showHome,
    continueConversation,
    runAction,
    reset: () => requestMove({ view: 'home' }),
    showHistory: () => leaveTo('history'),
    resume: (sessionId, purpose = 'AUTO') => sessionId === chat.sessionId
      ? continueConversation()
      : requestMove({ view: 'chat', sessionId, resumedId: sessionId, purpose, conversationPurpose: purpose }),
    pendingNavigation,
    cancelNavigation: () => {
      setPendingNavigation(null)
      continueConversation()
      if (pendingNavigation?.typed) setChat((prev) => ({ ...prev, draft: pendingNavigation.question }))
    },
    confirmNavigation: () => {
      if (pendingNavigation?.endConsult) endConsult()
      else if (pendingNavigation?.question) askInNew(pendingNavigation.question, pendingNavigation.purpose)
      else if (pendingNavigation) moveTo(pendingNavigation)
      setPendingNavigation(null)
    },
    sessionDeleted: (sessionId) => {
      if (sessionId === chat.sessionId) {
        setPendingNavigation(null)
        moveTo({ view: 'home' })
      }
    },
  }
}
