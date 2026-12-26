import participantDuck from '../../../assets/chatbot/participant.webp'
import pond from '../../../assets/chatbot/pond.webp'
import { getCurrentField } from '../utils/consult.js'

// 연못 그림의 크기. 연잎의 x, y는 이 안의 좌표다
const WIDTH = 420
const HEIGHT = 176

const PADS = [
  {
    name: '프론트엔드',
    x: 74,
    y: 78,
    color: 'fill-job-frontend-bg stroke-job-frontend-line',
    picked: 'fill-job-frontend-ink stroke-job-frontend-ink',
    ink: 'text-job-frontend-ink',
  },
  {
    name: '백엔드',
    x: 210,
    y: 78,
    color: 'fill-job-backend-bg stroke-job-backend-line',
    picked: 'fill-job-backend-ink stroke-job-backend-ink',
    ink: 'text-job-backend-ink',
  },
  {
    name: 'DevOps',
    x: 346,
    y: 78,
    color: 'fill-job-devops-bg stroke-job-devops-line',
    picked: 'fill-job-devops-ink stroke-job-devops-ink',
    ink: 'text-job-devops-ink',
  },
  {
    name: '데이터',
    x: 74,
    y: 142,
    color: 'fill-job-data-bg stroke-job-data-line',
    picked: 'fill-job-data-ink stroke-job-data-ink',
    ink: 'text-job-data-ink',
  },
  {
    name: '보안',
    x: 210,
    y: 142,
    color: 'fill-job-security-bg stroke-job-security-line',
    picked: 'fill-job-security-ink stroke-job-security-ink',
    ink: 'text-job-security-ink',
  },
  {
    name: 'AI',
    x: 346,
    y: 142,
    color: 'fill-job-ai-bg stroke-job-ai-line',
    picked: 'fill-job-ai-ink stroke-job-ai-ink',
    ink: 'text-job-ai-ink',
  },
]

const PAD_SHAPE = 'M90 32 L95.5 40.3 A56 22 0 1 1 108.8 33.3 Z'

const position = (x, y) => ({ left: `${(x / WIDTH) * 100}%`, top: y })

// 작은 창의 분야 연못. 답을 고를 때마다 참여자 오리가 그 분야의 연잎으로 헤엄친다
export default function ConsultPond({ picks }) {
  const route = picks.map(([, field]) => PADS.find(({ name }) => name === field))
  const current = getCurrentField(picks)
  const target = PADS.find(({ name }) => name === current)

  return (
    <section
      aria-label="분야 연못"
      className="relative flex-none overflow-hidden bg-pond bg-cover bg-center"
      style={{ height: HEIGHT, backgroundImage: `url(${pond})` }}
    >
      {route.length > 1 && (
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
        >
          <polyline
            points={route.map(({ x, y }) => `${x},${y}`).join(' ')}
            fill="none"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="1 8"
            className="stroke-surface"
          />
        </svg>
      )}

      {PADS.map(({ name, x, y, color, picked, ink }) => {
        const isPicked = picks.some(([, field]) => field === name)
        return (
          <div key={name} className="absolute grid -translate-1/2 place-items-center" style={position(x, y)}>
            <svg aria-hidden="true" width="116" height="50" viewBox="0 0 116 50" className="overflow-visible">
              <path d={PAD_SHAPE} transform="translate(0 5)" className="fill-point/15" />
              <path
                d={PAD_SHAPE}
                strokeWidth="1.5"
                strokeLinejoin="round"
                className={`transition-colors duration-500 ${isPicked ? picked : color}`}
              />
            </svg>
            <span
              className={`absolute text-sm font-extrabold tracking-tight whitespace-nowrap ${isPicked ? 'text-surface' : ink}`}
            >
              {name}
            </span>
          </div>
        )
      })}

      <div
        className="absolute w-12.5 -translate-x-1/2 -translate-y-full transition-[left,top] duration-900 ease-in-out"
        style={target ? position(target.x, target.y - 10) : position(141, 128)}
      >
        <img src={participantDuck} alt="" className="w-full" />
        <span className="absolute top-1 left-11.5 rounded-full rounded-bl-sm bg-surface px-2 py-0.5 text-[13px] leading-snug font-extrabold shadow-sm">
          나
        </span>
      </div>
    </section>
  )
}
