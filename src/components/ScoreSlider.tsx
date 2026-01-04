import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  PanResponder,
  Dimensions,
  Animated,
} from 'react-native';
import { SCORE_DESCRIPTIONS } from '../data/framework';

interface ScoreSliderProps {
  value: number;
  onValueChange: (value: number) => void;
  color?: string;
}

const ScoreSlider: React.FC<ScoreSliderProps> = ({
  value,
  onValueChange,
  color = '#1A5276',
}) => {
  const sliderWidth = Dimensions.get('window').width - 80;
  const [isDragging, setIsDragging] = useState(false);

  const getScoreLabel = (score: number): string => {
    const rounded = Math.round(score);
    return SCORE_DESCRIPTIONS[rounded]?.label || '';
  };

  const calculateValueFromPosition = (x: number): number => {
    const clampedX = Math.max(0, Math.min(x, sliderWidth));
    const rawValue = (clampedX / sliderWidth) * 5;
    // Round to nearest 0.1
    return Math.round(rawValue * 10) / 10;
  };

  const calculatePositionFromValue = (val: number): number => {
    return (val / 5) * sliderWidth;
  };

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (evt) => {
      setIsDragging(true);
      const newValue = calculateValueFromPosition(evt.nativeEvent.locationX);
      onValueChange(newValue);
    },
    onPanResponderMove: (evt) => {
      const newValue = calculateValueFromPosition(evt.nativeEvent.locationX);
      onValueChange(newValue);
    },
    onPanResponderRelease: () => {
      setIsDragging(false);
    },
  });

  const thumbPosition = calculatePositionFromValue(value);

  // Generate tick marks
  const ticks = [0, 1, 2, 3, 4, 5];

  return (
    <View style={styles.container}>
      {/* Score display */}
      <View style={styles.scoreDisplay}>
        <Text style={[styles.scoreValue, { color }]}>{value.toFixed(1)}</Text>
        <Text style={styles.scoreLabel}>{getScoreLabel(value)}</Text>
      </View>

      {/* Slider track */}
      <View style={styles.sliderContainer} {...panResponder.panHandlers}>
        <View style={[styles.track, { width: sliderWidth }]}>
          {/* Filled portion */}
          <View
            style={[
              styles.filledTrack,
              { width: thumbPosition, backgroundColor: color },
            ]}
          />

          {/* Tick marks */}
          {ticks.map((tick) => (
            <View
              key={tick}
              style={[
                styles.tick,
                {
                  left: (tick / 5) * sliderWidth - 1,
                  backgroundColor: tick <= value ? 'white' : '#ccc',
                },
              ]}
            />
          ))}
        </View>

        {/* Thumb */}
        <View
          style={[
            styles.thumb,
            {
              left: thumbPosition - 16,
              backgroundColor: color,
              transform: [{ scale: isDragging ? 1.2 : 1 }],
            },
          ]}
        >
          <Text style={styles.thumbText}>{value.toFixed(1)}</Text>
        </View>
      </View>

      {/* Tick labels */}
      <View style={[styles.tickLabels, { width: sliderWidth }]}>
        {ticks.map((tick) => (
          <Text key={tick} style={styles.tickLabel}>
            {tick}
          </Text>
        ))}
      </View>

      {/* Score descriptions */}
      <View style={styles.descriptions}>
        <View style={styles.descRow}>
          <Text style={styles.descLabel}>0 - Not started</Text>
          <Text style={styles.descLabel}>5 - Extraordinary</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
  },
  scoreDisplay: {
    alignItems: 'center',
    marginBottom: 24,
  },
  scoreValue: {
    fontSize: 48,
    fontWeight: '700',
  },
  scoreLabel: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  sliderContainer: {
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 60,
    justifyContent: 'center',
  },
  track: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    position: 'relative',
  },
  filledTrack: {
    height: '100%',
    borderRadius: 4,
    position: 'absolute',
    left: 0,
  },
  tick: {
    position: 'absolute',
    width: 2,
    height: 16,
    top: -4,
    borderRadius: 1,
  },
  thumb: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  thumbText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '700',
  },
  tickLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingHorizontal: 16,
  },
  tickLabel: {
    fontSize: 12,
    color: '#999',
    width: 20,
    textAlign: 'center',
  },
  descriptions: {
    marginTop: 16,
  },
  descRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  descLabel: {
    fontSize: 11,
    color: '#999',
  },
});

export default ScoreSlider;
