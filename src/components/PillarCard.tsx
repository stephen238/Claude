import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Pillar } from '../types';
import { getDimensionById } from '../data/framework';

interface PillarCardProps {
  pillar: Pillar;
  score?: number;
  isCompleted?: boolean;
  isCurrent?: boolean;
  onPress?: () => void;
}

const PillarCard: React.FC<PillarCardProps> = ({
  pillar,
  score,
  isCompleted = false,
  isCurrent = false,
  onPress,
}) => {
  const dimension = getDimensionById(pillar.dimensionId);

  return (
    <TouchableOpacity
      style={[
        styles.container,
        isCurrent && styles.currentContainer,
        isCompleted && styles.completedContainer,
      ]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={[styles.colorBar, { backgroundColor: dimension?.color || '#666' }]} />

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.dimensionName}>{dimension?.name}</Text>
          {isCompleted && (
            <View style={styles.completedBadge}>
              <Text style={styles.completedText}>Completed</Text>
            </View>
          )}
          {isCurrent && (
            <View style={styles.currentBadge}>
              <Text style={styles.currentText}>Current</Text>
            </View>
          )}
        </View>

        <Text style={styles.pillarName}>{pillar.name}</Text>
        <Text style={styles.description} numberOfLines={2}>
          {pillar.description}
        </Text>

        {score !== undefined && (
          <View style={styles.scoreContainer}>
            <Text style={[styles.score, { color: dimension?.color || '#666' }]}>
              {score.toFixed(1)}
            </Text>
            <Text style={styles.scoreMax}>/5</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 12,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    overflow: 'hidden',
  },
  currentContainer: {
    borderWidth: 2,
    borderColor: '#1A5276',
  },
  completedContainer: {
    opacity: 0.8,
  },
  colorBar: {
    width: 6,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  dimensionName: {
    fontSize: 11,
    color: '#999',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  completedBadge: {
    backgroundColor: '#4ECDC4',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  completedText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  currentBadge: {
    backgroundColor: '#1A5276',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  currentText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  pillarName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 12,
  },
  score: {
    fontSize: 28,
    fontWeight: '700',
  },
  scoreMax: {
    fontSize: 16,
    color: '#999',
    marginLeft: 2,
  },
});

export default PillarCard;
