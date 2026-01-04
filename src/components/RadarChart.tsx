import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Polygon, Circle, Line, Text as SvgText, G } from 'react-native-svg';
import { PillarResults } from '../types';
import { PILLARS, getDimensionById } from '../data/framework';

interface RadarChartProps {
  results: PillarResults[];
  showMin?: boolean;
  showMax?: boolean;
  showAvg?: boolean;
  size?: number;
}

const RadarChart: React.FC<RadarChartProps> = ({
  results,
  showMin = true,
  showMax = true,
  showAvg = true,
  size = Dimensions.get('window').width - 40,
}) => {
  const centerX = size / 2;
  const centerY = size / 2;
  const maxRadius = (size / 2) - 60; // Leave space for labels
  const numPoints = PILLARS.length;
  const angleStep = (2 * Math.PI) / numPoints;

  // Calculate point position for a given pillar index and score
  const getPoint = (index: number, score: number): { x: number; y: number } => {
    const angle = (index * angleStep) - (Math.PI / 2); // Start from top
    const radius = (score / 5) * maxRadius;
    return {
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle),
    };
  };

  // Generate points string for polygon
  const getPolygonPoints = (scores: number[]): string => {
    return scores
      .map((score, index) => {
        const point = getPoint(index, score);
        return `${point.x},${point.y}`;
      })
      .join(' ');
  };

  // Get scores arrays
  const minScores = results.map(r => r.minScore);
  const maxScores = results.map(r => r.maxScore);
  const avgScores = results.map(r => r.avgScore);

  // Generate grid circles
  const gridCircles = [1, 2, 3, 4, 5];

  return (
    <View style={styles.container}>
      <Svg width={size} height={size}>
        {/* Background grid circles */}
        {gridCircles.map(level => (
          <Circle
            key={level}
            cx={centerX}
            cy={centerY}
            r={(level / 5) * maxRadius}
            stroke="#E0E0E0"
            strokeWidth={1}
            fill="none"
          />
        ))}

        {/* Axis lines */}
        {PILLARS.map((_, index) => {
          const endPoint = getPoint(index, 5);
          return (
            <Line
              key={index}
              x1={centerX}
              y1={centerY}
              x2={endPoint.x}
              y2={endPoint.y}
              stroke="#E0E0E0"
              strokeWidth={1}
            />
          );
        })}

        {/* Min score polygon (light red) */}
        {showMin && minScores.some(s => s > 0) && (
          <Polygon
            points={getPolygonPoints(minScores)}
            fill="rgba(255, 107, 107, 0.2)"
            stroke="#FF6B6B"
            strokeWidth={2}
            strokeDasharray="5,5"
          />
        )}

        {/* Max score polygon (light green) */}
        {showMax && maxScores.some(s => s > 0) && (
          <Polygon
            points={getPolygonPoints(maxScores)}
            fill="rgba(78, 205, 196, 0.2)"
            stroke="#4ECDC4"
            strokeWidth={2}
            strokeDasharray="5,5"
          />
        )}

        {/* Average score polygon (solid) */}
        {showAvg && avgScores.some(s => s > 0) && (
          <Polygon
            points={getPolygonPoints(avgScores)}
            fill="rgba(69, 183, 209, 0.4)"
            stroke="#1A5276"
            strokeWidth={3}
          />
        )}

        {/* Score level labels */}
        {gridCircles.map(level => (
          <SvgText
            key={level}
            x={centerX + 5}
            y={centerY - (level / 5) * maxRadius + 4}
            fontSize={10}
            fill="#999"
          >
            {level}
          </SvgText>
        ))}

        {/* Pillar labels */}
        {PILLARS.map((pillar, index) => {
          const labelPoint = getPoint(index, 5.8);
          const dimension = getDimensionById(pillar.dimensionId);

          // Adjust text anchor based on position
          const angle = (index * angleStep) - (Math.PI / 2);
          let textAnchor: 'start' | 'middle' | 'end' = 'middle';
          if (angle > Math.PI / 4 && angle < (3 * Math.PI) / 4) {
            textAnchor = 'start';
          } else if (angle > (5 * Math.PI) / 4 || angle < -Math.PI / 4) {
            textAnchor = 'end';
          }

          // Truncate long names
          const displayName = pillar.name.length > 12
            ? pillar.name.substring(0, 10) + '...'
            : pillar.name;

          return (
            <G key={pillar.id}>
              <SvgText
                x={labelPoint.x}
                y={labelPoint.y}
                fontSize={9}
                fill={dimension?.color || '#666'}
                textAnchor={textAnchor}
                fontWeight="600"
              >
                {displayName}
              </SvgText>
            </G>
          );
        })}

        {/* Data points */}
        {showAvg && avgScores.map((score, index) => {
          const point = getPoint(index, score);
          return (
            <Circle
              key={index}
              cx={point.x}
              cy={point.y}
              r={4}
              fill="#1A5276"
              stroke="white"
              strokeWidth={2}
            />
          );
        })}
      </Svg>

      {/* Legend */}
      <View style={styles.legend}>
        {showMax && (
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#4ECDC4' }]} />
            <Text style={styles.legendText}>Highest</Text>
          </View>
        )}
        {showAvg && (
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#1A5276' }]} />
            <Text style={styles.legendText}>Average</Text>
          </View>
        )}
        {showMin && (
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#FF6B6B' }]} />
            <Text style={styles.legendText}>Lowest</Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
    gap: 24,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
});

export default RadarChart;
