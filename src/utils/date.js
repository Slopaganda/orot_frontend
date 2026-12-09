// 한 자리 숫자를 두 자리로 맞춘다. 9 → '09'
export const pad = (n) => String(n).padStart(2, '0')

// Date 객체를 '2026-12-20' 모양의 글자로 바꾼다
export const toDateString = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

// '2026-12-20' 글자를 Date 객체로 바꾼다. 비어 있으면 null
export const parseDate = (value) => (value ? new Date(`${value}T00:00:00`) : null)
