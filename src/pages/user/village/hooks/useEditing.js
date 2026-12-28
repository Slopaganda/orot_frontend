import { useEffect, useState } from 'react'
import { useSaveVillageItems } from '../../../../hooks/useVillage.js'
import { errorCode } from '../../../../utils/apiError.js'
import { withJosa } from '../utils/korean.js'
import { getFreeCells } from '../utils/land.js'

// 돌릴 수 있는 아이템의 탭. 길과 자연, 명소는 놓인 자리에 맞춰 저절로 돌아간다
const TURNABLE_TABS = ['BUILDING', 'SHOP', 'PROP']

// 저장에 실패했을 때 보여 줄 글. 서버의 에러 코드로 고른다
const SAVE_ERRORS = {
  VILLAGE_POSITION_TAKEN: '한 칸에 둘을 놓을 수 없어요.',
  VILLAGE_OUT_OF_BOUNDS: '땅 밖에 놓은 아이템이 있어요.',
}

// 다른 곳에서 마을이 바뀌어 저장하지 못했을 때 보여 줄 글. 바뀐 마을을 불러왔는지에 따라 고른다
const RELOADED = '다른 곳에서 마을이 바뀌어서 새로 불러왔어요. 다시 꾸며 주세요.'
const NOT_RELOADED = '다른 곳에서 마을이 바뀌어서 저장하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.'

// 서버에 보낼 자리와 방향만 남긴다
const toSaved = ({ villageItemId, x, y, direction }) => ({ villageItemId, x, y, direction })

// 꾸미기. 옮기고 돌리고 보관함에 넣고 꺼낸 것을 모아 두었다가 다 꾸미면 한 번에 저장한다
// - village: 지금 내 마을, refetch: 마을을 다시 불러오는 함수
export default function useEditing(village, refetch) {
  const save = useSaveVillageItems()

  // 꾸미는 중인 아이템 목록. null이면 꾸미고 있지 않다
  const [draft, setDraft] = useState(null)

  // 꾸미기를 시작할 때의 마을. 꾸미는 사이에 마을을 다시 불러와도 처음 받은 것과 비교하고 저장한다
  const [base, setBase] = useState(null)

  // 저장이 어긋나서 마을을 다시 불러오는 중인지
  const [isReloading, setIsReloading] = useState(false)
  const isBusy = save.isPending || isReloading

  // 고른 아이템의 villageItemId와, 아래 막대에 잠깐 보여 줄 글
  const [selectedId, setSelectedId] = useState(null)
  const [message, setMessage] = useState(null)

  // 보관함 판이 열려 있는지와, 보관함에서 꺼내 놓을 칸을 고르는 아이템의 villageItemId
  const [isStorageOpen, setIsStorageOpen] = useState(false)
  const [takingId, setTakingId] = useState(null)

  const selected = draft?.find(({ villageItemId }) => villageItemId === selectedId)
  const taking = draft?.find(({ villageItemId }) => villageItemId === takingId)
  const stored = draft?.filter(({ x }) => x === null) ?? []
  const freeCells = village && draft ? getFreeCells(village.landSize, draft) : []
  const isChanged = draft !== null && JSON.stringify(draft.map(toSaved)) !== JSON.stringify(base.items.map(toSaved))

  // 저장하지 않고 새로고침하거나 창을 닫으면 브라우저가 한 번 더 묻는다
  useEffect(() => {
    if (!isChanged) return
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [isChanged])

  // 꾸미기를 켜고 끈다. 보관함에 넣어 둔 것이 있으면 보관함 판도 같이 연다
  const start = () => {
    setBase(village)
    setDraft(village.items)
    setSelectedId(null)
    setMessage(null)
    setIsStorageOpen(village.items.some(({ x }) => x === null))
  }
  const stop = () => {
    setDraft(null)
    setSelectedId(null)
    setTakingId(null)
    setIsStorageOpen(false)
  }

  // 다른 탭에서 계정을 바꾸면 불러온 마을이 지워진다. 전 계정의 마을을 꾸미던 것도 끝낸다
  if (!village && draft) stop()

  // 아이템 하나를 바꾼다
  const update = (villageItemId, change) =>
    setDraft((items) => items.map((item) => (item.villageItemId === villageItemId ? { ...item, ...change } : item)))

  // 칸을 눌렀을 때. 빈칸이면 고른 것을 푼다
  const select = (x, y) => {
    const item = draft.find((item) => item.x === x && item.y === y)
    setSelectedId(item?.villageItemId ?? null)
    setMessage(null)
  }

  // 아이템을 끌어 다른 칸에 놓았을 때. 그 칸에 아이템이 있으면 서로 자리를 바꾼다
  const move = ([fromX, fromY], [toX, toY]) => {
    const moving = draft.find(({ x, y }) => x === fromX && y === fromY)
    const other = draft.find(({ x, y }) => x === toX && y === toY)
    setDraft((items) =>
      items.map((item) => {
        if (item === moving) return { ...item, x: toX, y: toY }
        if (item === other) return { ...item, x: fromX, y: fromY }
        return item
      }),
    )
    setSelectedId(moving.villageItemId)
    setMessage(null)
  }

  // 고른 아이템을 90도 돌린다. 주차장은 옆에 도로가 있으면 돌지 않을 수 있어서 이유를 알려 준다
  const turn = () => {
    update(selected.villageItemId, { direction: (selected.direction + 1) % 4 })
    if (selected.modelName === 'parking-lot') setMessage('주차장은 옆에 도로가 있으면 도로 쪽을 바라봐요.')
  }

  // 고른 아이템을 보관함에 넣는다
  const stow = () => {
    update(selected.villageItemId, { x: null, y: null })
    setSelectedId(null)
    setMessage(`${withJosa(selected.name, '을', '를')} 보관함에 넣었어요. 보관함 버튼에서 다시 꺼내요.`)
  }

  // 보관함 판에서 꺼내 놓기를 눌렀을 때. 판을 닫고 놓을 노란 칸을 보여 준다
  const take = (villageItemId) => {
    setIsStorageOpen(false)
    setSelectedId(null)
    setTakingId(villageItemId)
    setMessage(null)
  }

  // 노란 칸을 눌렀을 때. 꺼낸 아이템을 놓고 고른 채로 둔다
  const place = (x, y) => {
    update(takingId, { x, y })
    setSelectedId(takingId)
    setTakingId(null)
  }

  // 꾸미기 전으로 되돌린다
  const revert = () => {
    setDraft(base.items)
    setSelectedId(null)
    setTakingId(null)
    setMessage(null)
  }

  // 다른 곳에서 바뀐 마을을 받아 처음부터 다시 꾸미게 한다. 받지 못하면 꾸미던 것을 그대로 둔다
  const reload = async () => {
    setSelectedId(null)
    setIsReloading(true)
    const { data, isSuccess } = await refetch()
    if (isSuccess) {
      setBase(data)
      // 그사이에 계정이 바뀌어 꾸미기가 끝났으면 다시 켜지 않는다
      setDraft((items) => items && data.items)
    }
    setMessage(isSuccess ? RELOADED : NOT_RELOADED)
    setIsReloading(false)
  }

  // 다 꾸몄을 때. 바뀐 것이 있으면 한 번에 저장한다
  const finish = () => {
    if (!isChanged) return stop()
    save.mutate(
      { version: base.version, items: draft.map(toSaved) },
      {
        onSuccess: stop,
        onError: (error) => {
          const code = errorCode(error)
          if (code === 'VILLAGE_VERSION_CONFLICT') return reload()
          setMessage(SAVE_ERRORS[code] ?? '저장하지 못했어요. 잠시 후 다시 시도해 주세요.')
        },
      },
    )
  }

  // 아래 막대에 보여 줄 글과 버튼. 저장하거나 다시 불러오는 동안에는 아무것도 바꾸지 못하게 한다
  const getBar = () => {
    if (taking) {
      return {
        text: `${withJosa(taking.name, '을', '를')} 놓을 노란 칸을 골라 주세요.`,
        cancel: { onClick: () => setTakingId(null) },
      }
    }
    const text =
      message ??
      (selected
        ? `${withJosa(selected.name, '을', '를')} 골랐어요. 끌어서 다른 칸에 놓으면 옮겨져요.`
        : '옮길 아이템을 눌러 주세요. 다른 아이템 위에 놓으면 자리를 바꿔요.')
    return {
      text,
      selected: selected &&
        !isBusy && {
          canTurn: TURNABLE_TABS.includes(selected.tab),
          onTurn: turn,
          onStow: stow,
        },
      storage: { count: stored.length, onOpen: () => setIsStorageOpen(true), disabled: isBusy },
      revert: { onClick: revert, disabled: !isChanged || isBusy },
      finish: { label: isBusy ? '저장하는 중' : '다 꾸몄어요', onClick: finish, disabled: isBusy },
    }
  }

  return {
    isEditing: draft !== null,

    // 저장하지 않은 것이 있는지. 나가기 전에 물어볼 때 쓴다
    isChanged,

    // 꾸미는 동안 3D 화면에 보여 줄 아이템
    items: draft ?? village?.items,

    // 3D 화면에 넘길 꾸미기. 꾸미고 있지 않으면 null
    editing: draft && {
      selected: selected && selected.x !== null ? [selected.x, selected.y] : null,
      isLocked: Boolean(taking) || isBusy,
      onSelect: select,
      onMove: move,
    },
    bar: draft && getBar(),

    // 꾸미는 동안 보관함에서 꺼낼 아이템을 고르는 칸. 3D 화면에 노란 칸으로 보여 준다
    picking: taking ? { cells: freeCells, item: taking, chosen: null } : null,
    place,

    // 보관함 판. 열려 있지 않으면 null
    storage: draft &&
      isStorageOpen &&
      !isBusy && {
        items: stored,
        isFull: freeCells.length === 0,
        onTake: take,
        onClose: () => setIsStorageOpen(false),
      },
    start,
  }
}
