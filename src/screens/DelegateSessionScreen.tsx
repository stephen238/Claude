import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  RefreshControl,
} from 'react-native';
import { useWorkshop } from '../context/WorkshopContext';
import { PILLARS, getDimensionById } from '../data/framework';
import PillarCard from '../components/PillarCard';

interface DelegateSessionScreenProps {
  navigation: any;
}

const DelegateSessionScreen: React.FC<DelegateSessionScreenProps> = ({
  navigation,
}) => {
  const { currentWorkshop, currentDelegate, currentResponse, refreshWorkshops } = useWorkshop();
  const [refreshing, setRefreshing] = useState(false);

  if (!currentWorkshop || !currentDelegate) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Session not found</Text>
      </SafeAreaView>
    );
  }

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshWorkshops();
    setRefreshing(false);
  };

  const handleScorePillar = (pillarIndex: number) => {
    navigation.navigate('Scoring', { pillarIndex });
  };

  const handleExitSession = () => {
    Alert.alert(
      'Leave Workshop',
      'Are you sure you want to leave this workshop session?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: () => navigation.replace('Home'),
        },
      ]
    );
  };

  // Calculate progress
  const completedPillars = currentResponse?.completedPillars || [];
  const totalPillars = PILLARS.length;
  const progress = (completedPillars.length / totalPillars) * 100;

  // Check if workshop is still in setup
  if (currentWorkshop.status === 'setup') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.exitButton} onPress={handleExitSession}>
            <Text style={styles.exitButtonText}>Leave</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{currentWorkshop.name}</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.waitingContainer}>
          <View style={styles.waitingCard}>
            <Text style={styles.waitingEmoji}>⏳</Text>
            <Text style={styles.waitingTitle}>Waiting to Start</Text>
            <Text style={styles.waitingText}>
              The workshop host will start the session shortly. Please wait for instructions.
            </Text>
            <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
              <Text style={styles.refreshButtonText}>Refresh</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>About this Workshop</Text>
            <Text style={styles.infoText}>
              You will score the brand across 12 pillars using the Extraordinary Brand Framework.
              Your responses are completely anonymous.
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Workshop completed
  if (currentWorkshop.status === 'completed') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.exitButton} onPress={handleExitSession}>
            <Text style={styles.exitButtonText}>Leave</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{currentWorkshop.name}</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.waitingContainer}>
          <View style={styles.completedCard}>
            <Text style={styles.completedEmoji}>✅</Text>
            <Text style={styles.completedTitle}>Workshop Complete</Text>
            <Text style={styles.completedText}>
              Thank you for participating! The workshop host will share the results with you.
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Active session
  const currentPillarIndex = currentWorkshop.currentPillarIndex;
  const currentPillar = PILLARS[currentPillarIndex];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.exitButton} onPress={handleExitSession}>
          <Text style={styles.exitButtonText}>Leave</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{currentWorkshop.name}</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.progressText}>
          {completedPillars.length} of {totalPillars} pillars scored
        </Text>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Current Pillar */}
        {currentPillar && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Current Pillar</Text>
            <TouchableOpacity
              onPress={() => handleScorePillar(currentPillarIndex)}
            >
              <PillarCard
                pillar={currentPillar}
                isCurrent={true}
                score={
                  currentResponse?.pillarScores.find(
                    ps => ps.pillarId === currentPillar.id
                  )?.score
                }
                isCompleted={completedPillars.includes(currentPillar.id)}
              />
            </TouchableOpacity>

            {!completedPillars.includes(currentPillar.id) && (
              <TouchableOpacity
                style={styles.scoreButton}
                onPress={() => handleScorePillar(currentPillarIndex)}
              >
                <Text style={styles.scoreButtonText}>Score This Pillar</Text>
              </TouchableOpacity>
            )}

            {completedPillars.includes(currentPillar.id) && (
              <View style={styles.waitingNextCard}>
                <Text style={styles.waitingNextText}>
                  Waiting for host to advance to next pillar...
                </Text>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => handleScorePillar(currentPillarIndex)}
                >
                  <Text style={styles.editButtonText}>Edit Score</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {/* All Pillars */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>All Pillars</Text>
          {PILLARS.map((pillar, index) => {
            const isCompleted = completedPillars.includes(pillar.id);
            const isCurrent = index === currentPillarIndex;
            const pillarScore = currentResponse?.pillarScores.find(
              ps => ps.pillarId === pillar.id
            );

            return (
              <TouchableOpacity
                key={pillar.id}
                onPress={() => {
                  if (index <= currentPillarIndex) {
                    handleScorePillar(index);
                  }
                }}
                disabled={index > currentPillarIndex}
              >
                <PillarCard
                  pillar={pillar}
                  isCompleted={isCompleted}
                  isCurrent={isCurrent}
                  score={pillarScore?.score}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    backgroundColor: 'white',
  },
  exitButton: {
    paddingVertical: 8,
  },
  exitButtonText: {
    fontSize: 16,
    color: '#E74C3C',
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  placeholder: {
    width: 50,
  },
  progressContainer: {
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4ECDC4',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  scoreButton: {
    backgroundColor: '#1A5276',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  scoreButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  waitingContainer: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  waitingCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    marginBottom: 24,
  },
  waitingEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  waitingTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  waitingText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  refreshButton: {
    backgroundColor: '#1A5276',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  refreshButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  completedCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
  },
  completedEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  completedTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  completedText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  infoCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#1A5276',
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 20,
  },
  waitingNextCard: {
    backgroundColor: '#FFF3E0',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    alignItems: 'center',
  },
  waitingNextText: {
    fontSize: 13,
    color: '#E65100',
    textAlign: 'center',
    marginBottom: 12,
  },
  editButton: {
    backgroundColor: '#E65100',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  editButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default DelegateSessionScreen;
