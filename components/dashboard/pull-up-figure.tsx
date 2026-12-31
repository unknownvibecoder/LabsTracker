/** Stickman hít xà. Hàm thuần: `lift` = 0 là treo người, 1 là cằm qua xà. */

const BAR_Y = 34;
const CENTER = 120;
const ARM_BONE = 36;

interface Point {
  x: number;
  y: number;
}

const at = (p: Point) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Khuỷu tay của cánh tay có hai đoạn dài bằng nhau, luôn gập ra ngoài và xuống dưới. */
function elbow(shoulder: Point, hand: Point, side: 1 | -1): Point {
  const dx = hand.x - shoulder.x;
  const dy = hand.y - shoulder.y;
  const distance = Math.hypot(dx, dy);
  const height = Math.sqrt(Math.max(0, ARM_BONE ** 2 - (distance / 2) ** 2));
  return {
    x: shoulder.x + dx / 2 - (side * dy * height) / distance,
    y: shoulder.y + dy / 2 + (side * dx * height) / distance,
  };
}

export function PullUpFigure({ lift }: { lift: number }) {
  const shoulderY = mix(103, 53, lift);
  const hip: Point = { x: CENTER, y: shoulderY + 50 };

  const limbs = ([-1, 1] as const).map((side) => {
    const shoulder = { x: CENTER + side * 7, y: shoulderY };
    const hand = { x: CENTER + side * 25, y: BAR_Y };
    const knee = { x: CENTER + side * mix(9, 14, lift), y: hip.y + 29 };
    const foot = { x: CENTER + side * mix(8, 7, lift), y: hip.y + mix(59, 55, lift) };
    return {
      side,
      hand,
      arm: `M${CENTER} ${shoulderY}L${at(shoulder)}L${at(elbow(shoulder, hand, side))}L${at(hand)}`,
      leg: `M${at(hip)}L${at(knee)}L${at(foot)}`,
    };
  });

  return (
    <svg aria-hidden viewBox="20 8 200 232" className="h-full w-full">
      <g fill="none" stroke="var(--ink)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round">
        <path d={`M${CENTER} ${shoulderY}L${at(hip)}`} />
        {limbs.map((limb) => (
          <path key={limb.side} d={`${limb.arm}${limb.leg}`} />
        ))}
        <circle cx={CENTER} cy={shoulderY - 17} r="14" fill="var(--ink)" stroke="none" />
      </g>
      <path
        d={`M40 18V232M200 18V232M40 ${BAR_Y}H200`}
        fill="none"
        stroke="var(--bar)"
        strokeWidth="9"
        strokeLinecap="round"
      />
      {/* Bàn tay nằm trên xà, còn đầu đi phía sau xà. */}
      {limbs.map(({ side, hand }) => (
        <circle key={side} cx={hand.x} cy={hand.y - 2} r="6.5" fill="var(--ink)" />
      ))}
    </svg>
  );
}
