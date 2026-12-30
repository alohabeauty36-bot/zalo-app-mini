import type { ReactNode } from "react";

type Look = { about: string; art: ReactNode };

const LEAF = "M0 0C-26-20-32-62 0-104C32-62 26-20 0 0Z";
const HALF = "M0 0C26-20 32-62 0-104Z";
/** Một chiếc lá có gân, nửa phải đậm hơn vì nắng từ bên trái. */
const Leaf = ({ x, y, turn, size = 1, color, shade }: { x: number; y: number; turn: number; size?: number; color: string; shade: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
    <path d={LEAF} fill={color} />
    <path d={HALF} fill={shade} />
    <path d="M0 0V-92M0-26l13-13M0-26l-13-13M0-50l13-13M0-50l-13-13" stroke="#fff" strokeOpacity=".32" strokeWidth="2.4" strokeLinecap="round" fill="none" />
  </g>
);

// Hình của từng mục, vẽ sẵn để bài không có ảnh bìa vẫn đẹp. Vật chính nằm giữa nên cắt vuông vẫn đủ.
const HERB = (
  <>
    <circle cx="238" cy="62" r="92" fill="#dcebd3" />
    <path d="M0 206C70 180 130 196 190 186S290 176 320 188V240H0Z" fill="#a9c9a4" />
    <path d="M162 226C158 176 164 130 160 66" stroke="#2f6b46" strokeWidth="6" strokeLinecap="round" fill="none" />
    <Leaf x={161} y={196} turn={-68} color="#4f9560" shade="#3b7d4d" />
    <Leaf x={161} y={190} turn={66} color="#5da56b" shade="#43885a" />
    <Leaf x={162} y={146} turn={-52} size={0.92} color="#3f8653" shade="#2f6e45" />
    <Leaf x={162} y={142} turn={52} size={0.92} color="#5da56b" shade="#43885a" />
    <Leaf x={160} y={96} turn={-28} size={0.72} color="#6fb479" shade="#549a63" />
    <Leaf x={160} y={94} turn={26} size={0.72} color="#7fc087" shade="#5da56b" />
  </>
);
const REMEDY = (
  <>
    <circle cx="96" cy="66" r="84" fill="#f8e6bd" />
    <path d="M0 196H320V240H0Z" fill="#d9a862" />
    <ellipse cx="164" cy="204" rx="92" ry="10" fill="#b98443" />
    <path d="M186 128L238 38" stroke="#7a4a22" strokeWidth="20" strokeLinecap="round" />
    <path d="M190 128L241 41" stroke="#94602f" strokeWidth="8" strokeLinecap="round" />
    <Leaf x={134} y={124} turn={-34} size={0.74} color="#5c9a5c" shade="#457f49" />
    <Leaf x={150} y={122} turn={-4} size={0.8} color="#74ae6b" shade="#578f55" />
    <path d="M82 116H238C238 158 216 180 194 186V194C194 200 204 200 208 206H112C116 200 126 200 126 194V186C104 180 82 158 82 116Z" fill="#a8562c" />
    <path d="M160 116H238C238 158 216 180 194 186V194C194 200 204 200 208 206H160C196 180 206 150 206 116Z" fill="#8a4320" />
    <rect x="74" y="106" width="172" height="17" rx="8.5" fill="#c46f3e" />
    <path d="M104 134C108 152 116 164 128 172" stroke="#dc9464" strokeWidth="6" strokeLinecap="round" fill="none" />
    <g transform="translate(268 194)">
      <ellipse rx="25" ry="14" fill="#c98f35" />
      <ellipse cy="-4" rx="25" ry="14" fill="#f2cf74" />
      <ellipse cy="-4" rx="16" ry="8" fill="none" stroke="#dcae4a" strokeWidth="2.5" />
    </g>
  </>
);
const HEALTH = (
  <>
    <circle cx="160" cy="112" r="58" fill="#ffd66b" />
    <circle cx="160" cy="112" r="84" fill="#ffd66b" opacity=".28" />
    <path d="M0 150C50 118 96 128 140 146S250 116 320 136V240H0Z" fill="#8fc3b0" />
    <path d="M0 184C60 154 120 172 176 178S280 158 320 170V240H0Z" fill="#4f977f" />
    <path d="M178 178C150 194 214 202 170 240H232C250 206 190 196 196 178Z" fill="#f3e3bd" />
    <path d="M0 214C70 196 110 214 150 240H0Z" fill="#2c7560" />
    <g transform="translate(76 210)">
      <path d="M0 8V-44" stroke="#5b4030" strokeWidth="6" strokeLinecap="round" />
      <circle cy="-62" r="30" fill="#1f6450" />
      <path d="M8-91A30 30 0 0 1 8-33C22-48 22-76 8-91Z" fill="#174f40" />
    </g>
    <g transform="translate(262 184)">
      <path d="M0 6V-24" stroke="#5b4030" strokeWidth="4" strokeLinecap="round" />
      <circle cy="-36" r="19" fill="#2c7560" />
    </g>
  </>
);

const LOOKS: Record<string, Look> = {
  herb: { about: "Nhận biết cây quanh nhà, cách trồng và cách dùng", art: HERB },
  remedy: { about: "Kinh nghiệm ông bà truyền lại, đọc để tham khảo", art: REMEDY },
  health: { about: "Thói quen nhỏ để ăn ngon, ngủ yên, sống khỏe", art: HEALTH },
};
/** Máy chủ thêm mục mới mà app chưa biết thì dùng hình cỏ cây. Màu theo data-topic ở app.css. */
export const lookOf = (topic: string) => LOOKS[topic] ?? { about: "", art: HERB };

export const TopicArt = ({ topic }: { topic: string }) => (
  <svg className="topic-art" viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {lookOf(topic).art}
  </svg>
);
