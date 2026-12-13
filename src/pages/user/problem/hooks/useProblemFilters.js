import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

// 한 화면에 보여 줄 카드 수
const PAGE_SIZE = 6

// 검색어를 다 친 뒤 요청을 보내기까지 기다리는 시간(ms)
const SEARCH_DELAY = 500

// 목록 화면의 검색 조건을 맡는다: 주소 쿼리 읽기·바꾸기, 검색창 입력
export default function useProblemFilters() {
  // ① 주소 쿼리에서 읽기
  // 주소 뒤에 붙는 검색 조건(쿼리)을 읽고 바꾼다
  const [searchParams, setSearchParams] = useSearchParams()

  // 주소 쿼리에서 읽은 값. 쿼리에 없으면 기본값을 사용한다
  const keyword = searchParams.get('keyword') ?? ''
  const field = searchParams.get('field') ?? ''
  const includePublic = searchParams.get('includePublic') !== 'false'
  const includePrivate = searchParams.get('includePrivate') !== 'false'
  const sort = searchParams.get('sort') === 'LATEST' ? 'LATEST' : 'DEADLINE'

  // 주소의 page는 1부터, 서버와 페이지 번호 칸은 0부터다. 여기서는 0부터로 맞춘다
  // 1 이상의 정수만 받고, 그 밖의 값(1.5, 0, 글자, Infinity)은 첫 페이지로 본다
  const pageParam = Number(searchParams.get('page'))
  const page = Number.isSafeInteger(pageParam) && pageParam >= 1 ? pageParam - 1 : 0

  // ② 검색창 입력
  // 검색창에 친 글자. 요청은 입력을 멈춘 뒤에 보내서, 글자마다 바로 반영하지 않는다
  const [keywordInput, setKeywordInput] = useState(keyword)

  // 예약해 둔 요청(타이머). 화면이 바뀌어도 값이 남도록 ref에 둔다
  const searchTimer = useRef()

  // 화면을 떠날 때 예약된 요청을 취소한다
  useEffect(() => {
    return () => {
      clearTimeout(searchTimer.current)
    }
  }, [])

  // ③ 주소 쿼리 바꾸기
  // patch에 담은 검색 조건만 바꾸고, 나머지는 지금 주소 값을 유지한다.
  const updateSearchParams = (patch) => {
    setSearchParams((prev) => {
      const next = {
        keyword: prev.get('keyword') ?? '',
        field: prev.get('field') ?? '',
        includePublic: prev.get('includePublic') !== 'false',
        includePrivate: prev.get('includePrivate') !== 'false',
        sort: prev.get('sort') === 'LATEST' ? 'LATEST' : 'DEADLINE',
        page: 1,
        ...patch,
      }
      // 기본값이 아닌 것만 새 쿼리에 담는다
      const params = new URLSearchParams()
      if (next.keyword) params.set('keyword', next.keyword)
      if (next.field) params.set('field', next.field)
      if (!next.includePublic) params.set('includePublic', 'false')
      if (!next.includePrivate) params.set('includePrivate', 'false')
      if (next.sort !== 'DEADLINE') params.set('sort', next.sort)
      if (next.page > 1) params.set('page', next.page)
      return params
    })
  }

  // 필터 패널에서 값이 바뀌었을 때. 검색어만 입력을 멈춘 뒤에 쿼리에 반영한다
  const changeFilter = (patch) => {
    if (!('keyword' in patch)) return updateSearchParams(patch)
    clearTimeout(searchTimer.current)
    setKeywordInput(patch.keyword)
    searchTimer.current = setTimeout(() => updateSearchParams({ keyword: patch.keyword }), SEARCH_DELAY)
  }

  // 필터를 처음 상태로. 쿼리를 모두 지운다
  const resetFilters = () => {
    clearTimeout(searchTimer.current)
    setKeywordInput('')
    setSearchParams({})
  }

  // 정렬 버튼을 눌렀을 때
  const changeSort = (value) => {
    updateSearchParams({ sort: value })
  }

  // 페이지 번호를 눌렀을 때.
  const changePage = (newPage) => {
    updateSearchParams({ page: newPage + 1 })
  }

  return {
    // 화면에 보여 줄 값
    filters: { keyword: keywordInput, field, includePublic, includePrivate },
    sort,
    page,
    // 서버에 보낼 값
    params: {
      keyword: keyword || undefined,
      field: field || undefined,
      includePublic,
      includePrivate,
      sort,
      page,
      size: PAGE_SIZE,
    },
    // 화면에서 값이 바뀌었을 때 부르는 함수들
    changeFilter,
    changeSort,
    changePage,
    resetFilters,
  }
}
