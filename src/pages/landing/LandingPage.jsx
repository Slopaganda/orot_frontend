import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import GlassSurface from '../../components/reactbits/GlassSurface.jsx';
import SpecularButton from '../../components/reactbits/SpecularButton.jsx';
import DecryptedText from '../../components/reactbits/DecryptedText.jsx';
import BlurText from '../../components/reactbits/BlurText.jsx';
import './LandingPage.css';

const VIDEO_LEN = 16.16;
const SCENES = [
  { id: 'hero', from: -1, to: 0.1, white: false },
  { id: 'hide', from: 0.12, to: 0.4, white: true },
  { id: 'how', from: 0.42, to: 0.58, white: true },
  { id: 'company', from: 0.62, to: 0.86, white: true },
  // 마지막 장면은 스크롤 끝(p=1)에서도 다 보이도록 퇴장 구간을 1 밖으로 둔다
  { id: 'start', from: 0.89, to: 1.2, white: true }
];
const MENU = [
  ['how', '이용 방법'],
  ['start', '구직자'],
  ['company', '기업']
];
const HIDDEN = ['이름', '출신 학교', '나이', '성별', '사진', '경력 공백'];
const HANGUL = '가나다라마바사아자차카타파하거너더러머버서어저처커터퍼허';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fade = (p, a, b) => clamp(Math.min((p - a) / 0.035, (b - p) / 0.035), 0, 1);
// same curve as the exposure baked into the video
const darkness = t => (t < 8 ? clamp((t - 0.8) / 5.7, 0, 1) : clamp(1 - (t - 8.4) / 5.6, 0, 1));

function Glass({ children, className = '', width = 'auto', height = 'auto', radius = 999, backdrop, frost = 0.12, distortion = -28 }) {
  return (
    <GlassSurface
      className={className}
      width={width}
      height={height}
      borderRadius={radius}
      backgroundOpacity={frost}
      saturation={1.6}
      blur={10}
      distortionScale={distortion}
      redOffset={0}
      greenOffset={3}
      blueOffset={6}
      backdrop={backdrop}
    >
      {children}
    </GlassSurface>
  );
}

function Heading({ lines, level = 2 }) {
  const reduceMotion = useReducedMotion();
  const Tag = `h${level}`;
  return (
    <Tag className={`hd h${level}`}>
      {lines.map(line =>
        reduceMotion ? (
          <span key={line} className="hd-line">{line}</span>
        ) : (
          <BlurText key={line} as="span" text={line} className="hd-line" animateBy="words" direction="top" delay={110} blur={12} distance={30} stepDuration={0.32} />
        )
      )}
    </Tag>
  );
}

export default function LandingPage() {
  const heroRef = useRef(null);
  const stageRef = useRef(null);
  const vidRef = useRef(null);
  const copyRef = useRef(null);
  const scrimRef = useRef(null);
  const barRef = useRef(null);
  const hintRef = useRef(null);
  const [active, setActive] = useState(() => SCENES.map((s, i) => i === 0));
  const [hiddenCount, setHiddenCount] = useState(0);
  const [note, setNote] = useState('');

  useEffect(() => {
    const vid = vidRef.current;
    let ready = false;
    let url = '';
    // blob source keeps seeking smooth in Safari
    fetch('/landing/blinds.mp4')
      .then(r => r.blob())
      .then(b => {
        url = URL.createObjectURL(b);
        vid.src = url;
        vid.addEventListener('loadedmetadata', () => (ready = true), { once: true });
      })
      .catch(() => {});

    let cur = 0;
    let raf = 0;
    let lastActive = '';
    let lastHidden = -1;
    const progress = () => {
      const r = heroRef.current.getBoundingClientRect();
      return clamp(-r.top / (r.height - innerHeight), 0, 1);
    };
    const tick = () => {
      const p = progress();
      const dur = ready && vid.duration ? vid.duration : VIDEO_LEN;
      const target = p * (dur - 0.05);
      cur += (target - cur) * 0.14;
      if (Math.abs(target - cur) < 0.002) cur = target;
      if (ready && Math.abs(vid.currentTime - cur) > 0.01) vid.currentTime = cur;

      const t = (cur / (dur - 0.05)) * VIDEO_LEN;
      stageRef.current.classList.toggle('dark', darkness(t) > 0.45);

      let scrim = 0;
      const on = SCENES.map((s, i) => {
        const o = fade(p, s.from, s.to);
        const el = copyRef.current.children[i];
        el.style.opacity = o;
        el.style.transform = `translateY(${(1 - o) * 24}px)`;
        el.classList.toggle('on', o > 0.5);
        if (s.white) scrim = Math.max(scrim, o);
        return o > 0.05;
      });
      scrimRef.current.style.opacity = scrim;
      const key = on.join();
      if (key !== lastActive) {
        lastActive = key;
        setActive(on);
      }
      const hc = Math.floor(clamp((p - 0.16) / 0.2, 0, 1) * HIDDEN.length + 0.0001);
      if (hc !== lastHidden) {
        lastHidden = hc;
        setHiddenCount(hc);
      }
      barRef.current.style.width = `${p * 100}%`;
      hintRef.current.style.opacity = p < 0.02 ? 1 : 0;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  // 장면은 해시가 아니라 스크롤 진행도로 바뀌므로, 메뉴는 그 장면의 진행도 위치로 스크롤한다
  const goTo = id => e => {
    e.preventDefault();
    const scene = SCENES.find(s => s.id === id);
    const hero = heroRef.current;
    const p = clamp((scene.from + Math.min(scene.to, 1)) / 2, 0, 1);
    const top = hero.getBoundingClientRect().top + window.scrollY + p * (hero.offsetHeight - innerHeight);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  };

  const submit = e => {
    e.preventDefault();
    const input = e.currentTarget.elements.mail;
    setNote(`${input.value} 로 오픈 소식을 보내 드릴게요. (시안이라 실제로 저장되지는 않아요)`);
    input.value = '';
  };


  return (
    <section className="hero" id="hero" ref={heroRef}>
      <div className="stage" ref={stageRef}>
        <video ref={vidRef} muted playsInline preload="auto" poster="/landing/poster.jpg" />
        <div className="scrim" ref={scrimRef} />

        <header className="top">
          <a className="logo" href="#hero">
            <Glass width={34} height={34} backdrop={vidRef}><b>O</b></Glass>
            Orot
          </a>
          <Glass className="menu" height={52} backdrop={vidRef} frost={0.22} distortion={-12}>
            <nav aria-label="주요 메뉴" style={{ display: 'flex', gap: 2 }}>
              {MENU.map(([id, label]) => (
                <a key={id} href={`#${id}`} onClick={goTo(id)}>{label}</a>
              ))}
            </nav>
          </Glass>
          <SpecularButton size="sm" radius={999} tint="#ffffff" tintOpacity={0.96} textColor="#111111" baseColor="#d9d9d9" lineColor="#ffffff" idleIntensity={0.5} autoAnimate>
            시작하기
          </SpecularButton>
        </header>

        <div className="copy" ref={copyRef}>
          <div className="scene">
            {active[0] && (
              <>
                <Glass className="badge" height={30} backdrop={vidRef}>블라인드 실무 채용 플랫폼</Glass>
                <Heading level={1} lines={['오롯이', '당신의 실력으로']} />
                <p className="lead">이름·학교·나이 말고, 직접 푼 실무 문제로 보여 주세요. 기업은 풀이만 보고 먼저 연락합니다.</p>
                <Glass className="ask" width="min(520px, 100%)" height={58} backdrop={vidRef} frost={0.2}>
                  <form onSubmit={submit}>
                    <label htmlFor="mail" style={{ position: 'absolute', left: -9999 }}>이메일</label>
                    <input id="mail" name="mail" type="email" required placeholder="이메일을 입력하세요" autoComplete="email" />
                    <SpecularButton type="submit" size="sm" radius={999} tint="#ffffff" tintOpacity={0.96} textColor="#111111" baseColor="#d9d9d9" lineColor="#ffffff" idleIntensity={0.5} autoAnimate>
                      오픈 알림 받기
                    </SpecularButton>
                  </form>
                </Glass>
                <div className="note" aria-live="polite">{note}</div>
              </>
            )}
          </div>

          <div className="scene w">
            {active[1] && (
              <>
                <Heading lines={['판단을 흐리는 건', '가립니다']} />
                <p className="lead">지원자의 배경은 블라인드 뒤로. 평가에 필요 없는 정보는 기업에 보이지 않아요.</p>
                <div className="chips">
                  {HIDDEN.map((label, i) => (
                    <Glass key={label} className="chip" height={42} backdrop={vidRef} frost={0.08}>
                      {i < hiddenCount ? (
                        <DecryptedText key="h" text={'●'.repeat(label.replace(' ', '').length)} animateOn="view" speed={40} maxIterations={14} characters={HANGUL} encryptedClassName="enc" />
                      ) : (
                        <span>{label}</span>
                      )}
                    </Glass>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="scene w" id="how">
            {active[2] && (
              <>
                <Heading lines={['남는 건', '당신의 풀이뿐']} />
                <div className="cards" tabIndex={0} role="region" aria-label="오롯에서 할 수 있는 일">
                  {[
                    ['연습', 'AI 연습 문제', '직무별 실무 문제를 AI가 만들어 줘요. 원하는 만큼 풀어 보며 감을 잡으세요.'],
                    ['실전', '기업 실무 문제', '기업이 실제 업무에서 가져온 문제를 내요. 풀이가 곧 지원서예요.'],
                    ['평가', 'AI 답안 평가', '로컬·외부 AI가 기준에 따라 채점하고, 기업은 결과와 풀이를 함께 봐요.']
                  ].map(([tag, title, body]) => (
                    <Glass key={title} width="100%" radius={22} backdrop={vidRef} frost={0.2} distortion={-8}>
                      <div className="card"><em>{tag}</em><b>{title}</b><span>{body}</span></div>
                    </Glass>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="scene w" id="company">
            {active[3] && (
              <>
                <Glass className="badge" height={30} backdrop={vidRef}>기업에게</Glass>
                {['블라인드가 걷히면,', '기업이 먼저 찾아옵니다'].map((line, i) => (
                  <DecryptedText key={line} parentClassName={`dec${i ? ' dec2' : ''}`} text={line} animateOn="view" sequential revealDirection="start" speed={40} characters={HANGUL} encryptedClassName="enc" />
                ))}
                <p className="lead">기업은 풀이를 보고 마음에 드는 지원자에게 먼저 연락해요. 그때 처음으로 이름을 알게 되죠.</p>
              </>
            )}
          </div>

          <div className="scene w" id="start">
            {active[4] && (
              <>
                <Heading lines={['첫 문제를', '풀어 보세요']} />
                <p className="lead">가입하면 바로 AI 연습 문제 하나가 기다리고 있어요.</p>
                <div className="two">
                  <SpecularButton size="md" radius={999} tint="#ffffff" tintOpacity={0.96} textColor="#111111" baseColor="#d9d9d9" lineColor="#ffffff" idleIntensity={0.5} autoAnimate>
                    구직자로 시작하기
                  </SpecularButton>
                  <SpecularButton size="md" radius={999} tint="#13211f" tintOpacity={0.55} blur={10} textColor="#ffffff" baseColor="#8fa3a6" lineColor="#ffffff" idleIntensity={0.5} autoAnimate>
                    기업으로 문제 내기
                  </SpecularButton>
                </div>
                <p className="note" style={{ marginTop: 22 }}>Orot · 팀 !Slopaganda · 서비스 준비 중</p>
              </>
            )}
          </div>
        </div>

        <div className="hint" ref={hintRef}>스크롤해 보세요</div>
        <div className="bar" aria-hidden="true"><i ref={barRef} /></div>
        <div className="credit">UI components: React Bits (MIT + Commons Clause)</div>
      </div>
    </section>
  );
}
