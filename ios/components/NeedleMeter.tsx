import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Circle, Line, Text as SvgText, G } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withSpring,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { Colors } from '@/constants/colors';

const { width } = Dimensions.get('window');
const SIZE = Math.min(width - 48, 320);
const CX = SIZE / 2;
const CY = SIZE * 0.58;
const R = SIZE * 0.42;

const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedG = Animated.createAnimatedComponent(G);

type Props = {
  cents: number | null;      // -50 to +50
  color: string;
  isDark: boolean;
};

function centsToAngle(cents: number): number {
  // -50 cents = -80°, 0 = 0°, +50 cents = +80°
  return interpolate(
    Math.max(-50, Math.min(50, cents)),
    [-50, 0, 50],
    [-80, 0, 80],
    Extrapolation.CLAMP
  );
}

export function NeedleMeter({ cents, color, isDark }: Props) {
  const rotation = useSharedValue(0);

  useEffect(() => {
    const target = cents !== null ? centsToAngle(cents) : 0;
    rotation.value = withSpring(target, {
      damping: 18,
      stiffness: 120,
      mass: 0.8,
    });
  }, [cents]);

  const animatedProps = useAnimatedProps(() => {
    const angle = (rotation.value * Math.PI) / 180;
    const needleLength = R * 0.88;
    const x2 = CX + needleLength * Math.sin(angle);
    const y2 = CY - needleLength * Math.cos(angle);
    return {
      x2: `${x2}`,
      y2: `${y2}`,
    };
  });

  const bg = isDark ? Colors.backgroundDark : Colors.background;
  const textColor = isDark ? Colors.textDark : Colors.text;
  const borderColor = isDark ? Colors.borderDark : Colors.border;
  const trackColor = isDark ? '#3A3530' : '#E8E0D0';

  // 圓弧路徑
  const startAngle = -80 * (Math.PI / 180);
  const endAngle = 80 * (Math.PI / 180);
  const arcPath = describeArc(CX, CY, R, startAngle, endAngle);

  // 刻度
  const ticks = [-50, -25, 0, 25, 50];

  return (
    <View style={[styles.container, { width: SIZE, height: SIZE * 0.68 }]}>
      <Svg width={SIZE} height={SIZE * 0.68}>
        {/* 底部圓弧軌道 */}
        <Path d={arcPath} fill="none" stroke={trackColor} strokeWidth={6} strokeLinecap="round" />

        {/* 有效區段（±15 cent 翡翠綠） */}
        <Path
          d={describeArc(CX, CY, R, centsToAngle(-15) * Math.PI / 180, centsToAngle(15) * Math.PI / 180)}
          fill="none"
          stroke={Colors.jadeLight}
          strokeWidth={6}
          strokeLinecap="round"
        />

        {/* 刻度線 */}
        {ticks.map((tick) => {
          const angle = centsToAngle(tick) * (Math.PI / 180);
          const inner = R - 10;
          const outer = R + 4;
          return (
            <React.Fragment key={tick}>
              <Line
                x1={CX + inner * Math.sin(angle)}
                y1={CY - inner * Math.cos(angle)}
                x2={CX + outer * Math.sin(angle)}
                y2={CY - outer * Math.cos(angle)}
                stroke={borderColor}
                strokeWidth={tick === 0 ? 2.5 : 1.5}
              />
              <SvgText
                x={CX + (R - 22) * Math.sin(angle)}
                y={CY - (R - 22) * Math.cos(angle)}
                textAnchor="middle"
                alignmentBaseline="middle"
                fontSize={9}
                fill={Colors.textSecondary}
              >
                {tick === 0 ? '0' : tick > 0 ? `+${tick}` : `${tick}`}
              </SvgText>
            </React.Fragment>
          );
        })}

        {/* ♭ ♯ 標籤 */}
        <SvgText x={CX - R - 6} y={CY + 14} textAnchor="middle" fontSize={14} fill={Colors.amber}>♭</SvgText>
        <SvgText x={CX + R + 6} y={CY + 14} textAnchor="middle" fontSize={14} fill={Colors.cinnabar}>♯</SvgText>

        {/* 指針 */}
        <AnimatedLine
          x1={CX}
          y1={CY}
          animatedProps={animatedProps}
          stroke={color}
          strokeWidth={2.5}
          strokeLinecap="round"
        />

        {/* 中心點 */}
        <Circle cx={CX} cy={CY} r={6} fill={color} />
        <Circle cx={CX} cy={CY} r={3} fill={bg} />
      </Svg>
    </View>
  );
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const x1 = cx + r * Math.sin(startAngle);
  const y1 = cy - r * Math.cos(startAngle);
  const x2 = cx + r * Math.sin(endAngle);
  const y2 = cy - r * Math.cos(endAngle);
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
  return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
});
