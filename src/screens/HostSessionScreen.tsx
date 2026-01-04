import React, { useState } from 'react';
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

interface HostSessionScreenProps {
  navigation: any;
  route: any;
}

const HostSessionScreen: React.FC<HostSessionScreenProps> = ({
  navigation,
  route,
}) => {
  const { workshops, currentWorkshop, advancePillar, completeWorkshop, refreshWorkshops } = useWorkshop();
  const [refreshing, setRefreshing] = useState(false);

  const workshopId = route.params?.workshopId;
  const workshop = workshops.find(w => w.id === workshopId) || currentWorkshop;

  if (!workshop) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Workshop not found</Text>
      </SafeAreaView>
    );
  }

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshWorkshops();
    setRefreshing(false);
  };

  const currentPillarIndex = workshop.currentPillarIndex;
  const currentPillar = PILLARS[currentPillarIndex];
  const isLastPillar = currentPillarIndex >= PILLARS.length - 1;

  // Calculate how many delegates have scored current pillar
  const delegatesScored = workshop.responses.filter(r =>
    r.pillarScores.some(ps => ps.pillarId === currentPillar?.id)
  ).length;
  const totalDelegates = workshop.delegates.length;

  const handleAdvancePillar = () => {
    if (delegatesScored < totalDelegates) {
      Alert.alert(
        'Not All Delegates Scored',
        `Only ${delegatesScored} of ${totalDelegates} delegates have scored this pillar. Continue anyway?`,
        [
          { text: 'Wait', style: 'cancel' },
          { text: 'Continue', onPress: () => doAdvance() },
        ]
      );
    } else {
      doAdvance();
    }
  };

  const doAdvance = async () => {
    if (isLastPillar) {
      Alert.alert(
        'Complete Workshop',
        'This is the last pillar. Complete the workshop and view results?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Complete',
            onPress: async () => {
              await completeWorkshop();
              navigation.replace('Results', { workshopId: workshop.id });
            },
          },
        ]
      );
    } else {
      await advancePillar();
    }
  };

  const handleEndSession = () => {
    Alert.alert(
      'End Session',
      'Are you sure you want to end this session? You can resume later.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'End',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };

  const handleViewResults = () => {
    navigation.navigate('Results', { workshopId: workshop.id });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.endButton} onPress={handleEndSession}>
          <Text style={styles.endButtonText}>End</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Host Session</Text>
        <TouchableOpacity style={styles.resultsButton} onPress={handleViewResults}>
          <Text style={styles.resultsButtonText}>Results</Text>
        </TouchableOpacity>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${((currentPillarIndex) / PILLARS.length) * 100}%` },
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          Pillar {currentPillarIndex + 1} of {PILLARS.length}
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
          <View style={styles.currentSection}>
            <Text style={styles.sectionTitle}>Current Pillar</Text>
            <PillarCard pillar={currentPillar} isCurrent={true} />

            {/* Delegate Progress */}
            <View style={styles.delegateProgress}>
              <Text style={styles.delegateProgressTitle}>Delegate Responses</Text>
              <View style={styles.delegateProgressBar}>
                <View
                  style={[
                    styles.delegateProgressFill,
                    {
                      width: totalDelegates > 0
                        ? `${(delegatesScored / totalDelegates) * 100}%`
                        : '0%',
                    },
                  ]}
                />
              </View>
              <Text style={styles.delegateProgressText}>
                {delegatesScored} of {totalDelegates} delegates have scored
              </Text>
            </View>

            {/* Advance Button */}
            <TouchableOpacity
              style={styles.advanceButton}
              onPress={handleAdvancePillar}
            >
              <Text style={styles.advanceButtonText}>
                {isLastPillar ? 'Complete Workshop' : 'Next Pillar'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Delegates */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Delegates ({workshop.delegates.length})
          </Text>
          {workshop.delegates.map((delegate, index) => {
            const response = workshop.responses.find(
              r => r.delegateId === delegate.id
            );
            const hasScored = response?.pillarScores.some(
              ps => ps.pillarId === currentPillar?.id
            );
            const completedCount = response?.completedPillars.length || 0;

            return (
              <View key={delegate.id} style={styles.delegateCard}>
                <View style={styles.delegateInfo}>
                  <View style={styles.delegateAvatar}>
                    <Text style={styles.delegateAvatarText}>{index + 1}</Text>
                  </View>
                  <View>
                    <Text style={styles.delegateName}>{delegate.name}</Text>
                    <Text style={styles.delegateStatus}>
                      {completedCount} pillars scored
                    </Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.statusIndicator,
                    hasScored ? styles.statusComplete : styles.statusPending,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusIndicatorText,
                      hasScored ? styles.statusCompleteText : styles.statusPendingText,
                    ]}
                  >
                    {hasScored ? 'Scored' : 'Pending'}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Pillar Overview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>All Pillars</Text>
          {PILLARS.map((pillar, index) => (
            <PillarCard
              key={pillar.id}
              pillar={pillar}
              isCompleted={index < currentPillarIndex}
              isCurrent={index === currentPillarIndex}
            />
          ))}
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
  endButton: {
    paddingVertical: 8,
  },
  endButtonText: {
    fontSize: 16,
    color: '#E74C3C',
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  resultsButton: {
    paddingVertical: 8,
  },
  resultsButtonText: {
    fontSize: 16,
    color: '#1A5276',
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
    backgroundColor: '#1A5276',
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
  currentSection: {
    marginBottom: 24,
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
  delegateProgress: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
  },
  delegateProgressTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  delegateProgressBar: {
    height: 12,
    backgroundColor: '#E0E0E0',
    borderRadius: 6,
    marginBottom: 8,
  },
  delegateProgressFill: {
    height: '100%',
    backgroundColor: '#4ECDC4',
    borderRadius: 6,
  },
  delegateProgressText: {
    fontSize: 13,
    color: '#666',
  },
  advanceButton: {
    backgroundColor: '#1A5276',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  advanceButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  delegateCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  delegateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  delegateAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1A5276',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  delegateAvatarText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  delegateName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1A1A1A',
  },
  delegateStatus: {
    fontSize: 12,
    color: '#666',
  },
  statusIndicator: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusComplete: {
    backgroundColor: '#E8F5E9',
  },
  statusPending: {
    backgroundColor: '#FFF3E0',
  },
  statusIndicatorText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusCompleteText: {
    color: '#2E7D32',
  },
  statusPendingText: {
    color: '#E65100',
  },
});

export default HostSessionScreen;
