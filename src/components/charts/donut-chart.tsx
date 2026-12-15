import { View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import type { ReactNode } from 'react';

export interface DonutSlice {
  value: number;
  color: string;
}

interface DonutChartProps {
  slices: DonutSlice[];
  size?: number;
  thickness?: number;
  children?: ReactNode;
}

/** Donut chart ringan berbasis SVG (pengganti fl_chart PieChart). */
export const DonutChart = ({ slices, size = 160, thickness = 20, children }: DonutChartProps) => {
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  let offset = 0;

  return (
    <View style={{ width: size, height: size }} className="items-center justify-center">
      <Svg width={size} height={size}>
        <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#E2E8F0"
            strokeWidth={thickness}
            fill="transparent"
          />
          {total > 0
            ? slices.map((slice, index) => {
                const length = (slice.value / total) * circumference;
                const dashOffset = -offset;
                offset += length;
                return (
                  <Circle
                    key={`${slice.color}-${index}`}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={slice.color}
                    strokeWidth={thickness}
                    strokeDasharray={`${length} ${circumference - length}`}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="butt"
                    fill="transparent"
                  />
                );
              })
            : null}
        </G>
      </Svg>
      <View className="absolute items-center justify-center">{children}</View>
    </View>
  );
};
