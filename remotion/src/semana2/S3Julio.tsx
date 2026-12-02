import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT, NAVY_DARK, ORANGE, WHITE } from "../theme";
import { Progress, clamp } from "../semana1/kit";
import palavras from "./s3-palavras.json";

/* Júlio na tela + cartões de dados por cima.
   Vídeo-fonte: public/semana2/S3-julio-cortado.mp4 (pausas já cortadas). */

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
export const S3_DUR = f(22.8);

// início de cada trecho no vídeo cortado (segundos)
const CORTES = [0, 5.27, 9.21, 16.52, 19.92];

type W = { w: string; s: number; e: number };
const WORDS = palavras as W[];

/* ---------- legenda: blocos de até 4 palavras, quebra na pontuação ---------- */
const chunks: W[][] = [];
{
  let cur: W[] = [];
  for (const w of WORDS) {
    cur.push(w);
    if (cur.length >= 3 || /[.,]$/.test(w.w)) {
      chunks.push(cur);
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur);
}

const Legenda: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const idx = chunks.findIndex(
    (c, i) => t >= c[0].s && (i === chunks.length - 1 || t < chunks[i + 1][0].s),
  );
  if (idx < 0) return null;
  const c = chunks[idx];
  const pop = spring({
    frame: f(t - c[0].s),
    fps: FPS,
    config: { damping: 200 },
    durationInFrames: 6,
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 1470,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          background: "rgba(31,34,71,0.88)",
          borderRadius: 22,
          padding: "18px 30px",
          fontSize: 62,
          fontWeight: 900,
          lineHeight: 1.15,
          textAlign: "center",
          color: WHITE,
          transform: `scale(${0.92 + pop * 0.08})`,
        }}
      >
        {c.map((w, i) => {
          const on = t >= w.s;
          const ativo = on && (i === c.length - 1 || t < c[i + 1].s);
          return (
            <span
              key={i}
              style={{
                color: ativo ? ORANGE : WHITE,
                opacity: on ? 1 : 0.45,
              }}
            >
              {w.w.replace(/[,]$/, "")}
              {i < c.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- peças ---------- */
const Card: React.FC<{ children: React.ReactNode; inicio?: boolean }> = ({
  children,
  inicio,
}) => {
  const frame = useCurrentFrame();
  // o primeiro cartão já aparece completo no quadro 0 (vira a capa)
  const p = inicio ? 1 : spring({ frame, fps: FPS, config: { damping: 200 }, durationInFrames: 10 });
  return (
    <div
      style={{
        position: "absolute",
        top: 150,
        left: 70,
        right: 70,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
        background: "rgba(31,34,71,0.94)",
        borderRadius: 34,
        padding: "30px 36px 34px",
        textAlign: "center",
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [-40, 0])}px)`,
        boxShadow: "0 18px 50px rgba(0,0,0,0.25)",
      }}
    >
      {children}
    </div>
  );
};

const Tag: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      background: ORANGE,
      padding: "8px 26px",
      fontSize: 34,
      fontWeight: 800,
      letterSpacing: 3,
      textTransform: "uppercase",
      transform: "rotate(-2deg)",
    }}
  >
    {children}
  </div>
);

const O: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ color: ORANGE }}>{children}</span>
);

const Pop: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const frame = useCurrentFrame();
  const p = spring({ frame: frame - at, fps: FPS, config: { damping: 12 } });
  return (
    <div style={{ opacity: Math.min(1, p * 1.5), transform: `scale(${0.6 + p * 0.4})` }}>
      {children}
    </div>
  );
};

const Reais: React.FC<{ from: number; to: number; at: number; dur?: number; size?: number; color?: string }> = ({
  from,
  to,
  at,
  dur = 24,
  size = 96,
  color = WHITE,
}) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [at, at + dur], [from, to], {
    ...clamp,
    easing: (x) => 1 - Math.pow(1 - x, 3),
  });
  return (
    <span style={{ fontSize: size, fontWeight: 900, color, letterSpacing: -2 }}>
      R$ {Math.round(v)} mil
    </span>
  );
};

const Bug: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: 62,
      left: 0,
      right: 0,
      display: "flex",
      justifyContent: "center",
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        background: "rgba(31,34,71,0.85)",
        borderRadius: 40,
        padding: "8px 24px 8px 14px",
      }}
    >
      <Img src={staticFile("logo-shield.png")} style={{ width: 40, height: 43 }} />
      <div style={{ fontSize: 30, fontWeight: 700, color: WHITE }}>@julioallinsured</div>
    </div>
  </div>
);

/* ---------- cenas (tempos relativos ao início de cada Sequence) ---------- */
const Gancho: React.FC = () => (
  <Card inicio>
    <Tag>Caso real</Tag>
    <div style={{ fontSize: 74, fontWeight: 900, lineHeight: 1.06, letterSpacing: -1, whiteSpace: "nowrap" }}>
      Cortei <O>30%</O> do plano
      <br />e melhorei a rede
    </div>
  </Card>
);

const Antes: React.FC = () => {
  const base = f(CORTES[1]);
  return (
    <Card>
      <Tag>Antes</Tag>
      <div style={{ display: "flex", gap: 40, alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: 110, fontWeight: 900, lineHeight: 1 }}>34</div>
          <div style={{ fontSize: 36, fontWeight: 600, opacity: 0.85 }}>vidas</div>
        </div>
        <div style={{ width: 4, height: 120, background: ORANGE }} />
        <Pop at={f(7.41) - base}>
          <Reais from={0} to={26} at={f(7.41) - base} size={96} />
          <div style={{ fontSize: 36, fontWeight: 600, opacity: 0.85 }}>por mês</div>
        </Pop>
      </div>
    </Card>
  );
};

const Depois: React.FC = () => {
  const base = f(CORTES[2]);
  const frame = useCurrentFrame();
  const corte = f(12.8) - base;
  const risco = interpolate(frame, [corte, corte + 10], [0, 100], clamp);
  return (
    <Card>
      <Tag>Depois da análise</Tag>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ position: "relative", opacity: frame >= corte ? 0.55 : 1 }}>
          <span style={{ fontSize: 70, fontWeight: 900 }}>R$ 26 mil</span>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: "52%",
              height: 8,
              width: `${risco}%`,
              background: ORANGE,
            }}
          />
        </div>
        <Pop at={corte}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <span style={{ fontSize: 70, fontWeight: 900, color: ORANGE }}>→</span>
            <Reais from={26} to={18} at={corte} dur={30} size={84} color={ORANGE} />
          </div>
        </Pop>
      </div>
      <div style={{ display: "flex", gap: 18, marginTop: 4 }}>
        <Pop at={f(10.58) - base}>
          <Selo>✓ Rede melhor</Selo>
        </Pop>
        <Pop at={corte + 8}>
          <Selo>−30% por mês</Selo>
        </Pop>
      </div>
    </Card>
  );
};

const Selo: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      border: `3px solid ${WHITE}`,
      borderRadius: 40,
      padding: "6px 24px",
      fontSize: 34,
      fontWeight: 800,
    }}
  >
    {children}
  </div>
);

const Economia: React.FC = () => {
  const base = f(CORTES[3]);
  return (
    <Card>
      <Tag>Resultado</Tag>
      <Pop at={f(18.5) - base}>
        <div style={{ fontSize: 120, fontWeight: 900, color: ORANGE, lineHeight: 1, letterSpacing: -3 }}>
          R$ 90 mil
        </div>
      </Pop>
      <div style={{ fontSize: 44, fontWeight: 700 }}>de economia por ano + rede melhor</div>
    </Card>
  );
};

const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame / 5) * 0.03;
  return (
    <Card>
      <div style={{ fontSize: 44, fontWeight: 700 }}>Quer que eu olhe o seu?</div>
      <div
        style={{
          background: ORANGE,
          borderRadius: 40,
          padding: "22px 48px",
          fontSize: 64,
          fontWeight: 900,
          transform: `scale(${pulse})`,
        }}
      >
        Comente ECONOMIA
      </div>
    </Card>
  );
};

/* ---------- vídeo com punch-in leve nos cortes ---------- */
const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const seg = CORTES.filter((c) => t >= c).length - 1;
  const zoom = seg % 2 === 1 ? 1.07 : 1;
  return (
    <AbsoluteFill style={{ transform: `translateY(150px) scale(${zoom})`, transformOrigin: "50% 38%", filter: "grayscale(1) contrast(1.12) brightness(1.02)" }}>
      <OffthreadVideo src={staticFile("semana2/S3-julio-cortado.mp4")} />
    </AbsoluteFill>
  );
};

/* ---------- véu no topo: desfoca e escurece o alto da cabeça ---------- */
const VEU = 880;
const Veu: React.FC = () => {
  const mask =
    "linear-gradient(to bottom, black 0%, black 60%, rgba(0,0,0,0.85) 70%, rgba(0,0,0,0.55) 80%, rgba(0,0,0,0.2) 90%, transparent 100%)";
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: VEU,
        backdropFilter: "blur(22px)",
        WebkitBackdropFilter: "blur(22px)",
        background: "rgba(20,22,45,0.93)",
        maskImage: mask,
        WebkitMaskImage: mask,
      }}
    />
  );
};

export const S3Julio: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const ini = CORTES.map(f);
  const cenas = [Gancho, Antes, Depois, Economia, Cta];
  return (
    <AbsoluteFill style={{ backgroundColor: NAVY_DARK, fontFamily: FONT, color: WHITE }}>
      <Video />
      <Veu />
      <Bug />
      {cenas.map((C, i) => (
        <Sequence
          key={i}
          from={ini[i]}
          durationInFrames={(ini[i + 1] ?? durationInFrames) - ini[i]}
          layout="none"
        >
          <C />
        </Sequence>
      ))}
      <Legenda />
      <Progress />
    </AbsoluteFill>
  );
};
