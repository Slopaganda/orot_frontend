import { useSearchParams } from 'react-router-dom'

// 한 화면에 보여 줄 카드 수
const PAGE_SIZE = 6

// 목록 화면의 검색 조건을 맡는다: 주소 쿼리 읽기·바꾸기
export default function useProblemFilters() {
  // ① 주소 쿼리에서 읽기
  // 주소 뒤에 붙는 검색 조건(쿼리)을 읽고 바꾼다
  const [searchParams, setSearchParams] = useSearchParams()

  // 주소 쿼리에서 읽은 값. 쿼리에 없으면 기본값을 사용한다
  const keyword = searchParams.get('keyword') ?? ''
  const field = searchParams.get('field') ?? ''
  const includePublic = searchParams.get('includePublic') !== 'false'
  const includePrivate = searchParams.get('includePrivate') !== 'false'
  const bookmarkedOnly = searchParams.get('bookmarkedOnly') === 'true'
  const sort = searchParams.get('sort') === 'LATEST' ? 'LATEST' : 'DEADLINE'

  // 주소의 page는 1부터, 서버와 페이지 번호 칸은 0부터다. 여기서는 0부터로 맞춘다
  const pageParam = Number(searchParams.get('page'))
  const page = Number.isSafeInteger(pageParam) && pageParam >= 1 ? pageParam - 1 : 0

  // ② 주소 쿼리 바꾸기
  // patch에 담은 검색 조건만 바꾸고, 나머지는 지금 주소 값을 유지한다.
  const updateSearchParams = (patch) => {
    setSearchParams((prev) => {
      const next = {
        keyword: prev.get('keyword') ?? '',
        field: prev.get('field') ?? '',
        includePublic: prev.get('includePublic') !== 'false',
        includePrivate: prev.get('includePrivate') !== 'false',
        bookmarkedOnly: prev.get('bookmarkedOnly') === 'true',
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
      if (next.bookmarkedOnly) params.set('bookmarkedOnly', 'true')
      if (next.sort !== 'DEADLINE') params.set('sort', next.sort)
      if (next.page > 1) params.set('page', next.page)
      return params
    })
  }

  // 필터 패널에서 분야·공개 여부·관심 문제만 보기가 바뀌었을 때
  const changeFilter = (patch) => {
    updateSearchParams(patch)
  }

  // 검색 버튼을 눌렀거나 검색창에서 엔터를 쳤을 때
  const searchKeyword = (value) => {
    updateSearchParams({ keyword: value.trim() })
  }

  // 필터를 처음 상태로. 쿼리를 모두 지운다
  const resetFilters = () => {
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
    filters: { keyword, field, includePublic, includePrivate, bookmarkedOnly },
    sort,
    page,
    // 서버에 보낼 값
    params: {
      keyword: keyword || undefined,
      field: field || undefined,
      includePublic,
      includePrivate,
      bookmarkedOnly: bookmarkedOnly || undefined,
      sort,
      page,
      size: PAGE_SIZE,
    },
    // 화면에서 값이 바뀌었을 때 부르는 함수들
    changeFilter,
    searchKeyword,
    changeSort,
    changePage,
    resetFilters,
  }
}
