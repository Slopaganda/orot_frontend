import { useEffect, useState } from 'react'
import duckTurn from '../../../assets/chatbot/participant-turn.webp'
import pond from '../../../assets/chatbot/pond.webp'
import { getCurrentField, getConsultResult, STEPS } from '../utils/consult.js'

const TAGS = [
  { name: '프론트엔드', line: 'ring-job-frontend-ink', fill: 'bg-job-frontend-ink' },
  { name: '백엔드', line: 'ring-job-backend-ink', fill: 'bg-job-backend-ink' },
  { name: 'DevOps', line: 'ring-job-devops-ink', fill: 'bg-job-devops-ink' },
  { name: '데이터', line: 'ring-job-data-ink', fill: 'bg-job-data-ink' },
  { name: 'AI', line: 'ring-job-ai-ink', fill: 'bg-job-ai-ink' },
  { name: '보안', line: 'ring-job-security-ink', fill: 'bg-job-security-ink' },
]

// 이름표와 오리의 가로 자리(%). 아직 고른 분야가 없으면 가운데
const toLeft = (field) => (field ? 9.5 + TAGS.findIndex(({ name }) => name === field) * 16.2 : 50)

// 옆으로 도는 시간과, 도착한 뒤 앞을 보기까지의 시간(ms)
const TURN_TIME = 220
const REST_TIME = 120

const WAKES = ['top-0 left-0', 'top-1.5 left-4', 'top-3 left-2']

// 크게 보기 페이지의 분야 연못. 답을 고를 때마다 참여자 오리가 옆으로 돌아 그 분야의 이름표로 헤엄쳐 가고, 닿으면 앞을 본다
export default function ConsultLane({ picks }) {
  const current = getCurrentField(picks)
  const left = toLeft(current)
  const [swim, setSwim] = useState({ left, direction: 1, time: 0, moving: false })

  if (swim.left !== left) {
    const distance = left - swim.left
    setSwim({ left, direction: Math.sign(distance), time: 700 + Math.abs(distance) * 14, moving: true })
  }

  useEffect(() => {
    if (!swim.moving) return
    const timer = setTimeout(() => setSwim((prev) => ({ ...prev, moving: false })), TURN_TIME + swim.time + REST_TIME)
    return () => clearTimeout(timer)
  }, [swim])

  // 색 테두리: 상담 중에는 앞서 고른 분야, 끝나면 함께 추천하는 분야
  const outlined = picks.length >= STEPS.length ? [getConsultResult(picks).second] : picks.map(([, field]) => field)

  return (
    <section
      aria-label="분야 연못"
      className="relative h-38 flex-none overflow-hidden rounded-[22px] bg-pond bg-cover bg-center"
      style={{ backgroundImage: `url(${pond})` }}
    >
      {TAGS.map(({ name, line, fill }) => (
        <span
          key={name}
          style={{ left: `${toLeft(name)}%` }}
          className={`absolute top-30 min-w-24 -translate-1/2 rounded-full px-3.5 py-2 text-center text-[15px] leading-snug font-bold tracking-tight whitespace-nowrap shadow-md transition-colors duration-500 ${
            name === current ? `${fill} text-surface` : 'bg-surface'
          } ${name === current || outlined.includes(name) ? `ring-2 ${line}` : 'ring-1 ring-ink/8'}`}
        >
          {name}
        </span>
      ))}

      <div
        className="absolute top-7.5 h-18 w-14 -translate-x-1/2 transition-[left] ease-in-out"
        style={{ left: `${left}%`, transitionDuration: `${swim.time}ms`, transitionDelay: `${TURN_TIME}ms` }}
      >
        <div className={`absolute inset-0 ${swim.direction < 0 ? '-scale-x-100' : ''}`}>
          <div
            aria-hidden="true"
            className={`absolute top-11 right-8.5 h-4 w-15 transition-opacity duration-400 ${swim.moving ? '' : 'opacity-0'}`}
          >
            {WAKES.map((place) => (
              <span
                key={place}
                className={`absolute right-0 h-0.5 rounded-full bg-linear-to-r from-transparent to-surface/80 ${place}`}
              />
            ))}
          </div>
          <div
            role="img"
            aria-label="나를 뜻하는 오리"
            className={`size-full bg-size-[700%_100%] ${swim.moving ? 'animate-paddle' : ''}`}
            style={{
              backgroundImage: `url(${duckTurn})`,
              backgroundPosition: swim.moving ? '100% 0' : '0 0',
              transition: 'background-position 300ms steps(6)',
            }}
          />
        </div>
        <span className="absolute -top-5 left-1/2 -translate-x-1/2 rounded-full bg-surface px-2 text-xs leading-normal font-extrabold shadow-sm">
          나
        </span>
      </div>
    </section>
  )
}
