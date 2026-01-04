import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  Share,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useWorkshop } from '../context/WorkshopContext';
import { PILLARS } from '../data/framework';
import PillarCard from '../components/PillarCard';

interface WorkshopDetailScreenProps {
  navigation: any;
  route: any;
}

const WorkshopDetailScreen: React.FC<WorkshopDetailScreenProps> = ({
  navigation,
  route,
}) => {
  const { workshops, currentWorkshop, setCurrentWorkshop, startWorkshop, deleteWorkshop } = useWorkshop();

  const workshopId = route.params?.workshopId;
  const workshop = workshops.find(w => w.id === workshopId) || currentWorkshop;

  if (!workshop) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Workshop not found</Text>
      </SafeAreaView>
    );
  }

  const handleCopyCode = async () => {
    await Clipboard.setStringAsync(workshop.inviteCode);
    Alert.alert('Copied!', 'Invite code copied to clipboard');
  };

  const handleShareCode = async () => {
    try {
      await Share.share({
        message: `Join my Extraordinary Brand Framework workshop!\n\nWorkshop: ${workshop.name}\nClient: ${workshop.clientName}\n\nInvite Code: ${workshop.inviteCode}\n\nDownload the Bonfire Workshop app and enter this code to join.`,
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleStartWorkshop = async () => {
    if (workshop.delegates.length === 0) {
      Alert.alert(
        'No Delegates',
        'Wait for at least one delegate to join before starting the workshop.',
        [{ text: 'OK' }]
      );
      return;
    }

    Alert.alert(
      'Start Workshop',
      'Are you ready to begin? Delegates will start scoring the first pillar.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Start',
          onPress: async () => {
            await startWorkshop(workshop.id);
            navigation.navigate('HostSession', { workshopId: workshop.id });
          },
        },
      ]
    );
  };

  const handleViewResults = () => {
    navigation.navigate('Results', { workshopId: workshop.id });
  };

  const handleDeleteWorkshop = () => {
    Alert.alert(
      'Delete Workshop',
      'Are you sure you want to delete this workshop? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteWorkshop(workshop.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleContinueSession = () => {
    navigation.navigate('HostSession', { workshopId: workshop.id });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>
          {workshop.name}
        </Text>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={handleDeleteWorkshop}
        >
          <Text style={styles.deleteButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Workshop Info */}
        <View style={styles.infoCard}>
          <Text style={styles.clientName}>{workshop.clientName}</Text>
          <View style={styles.statusRow}>
            <View style={[styles.statusBadge, styles[`statusBadge_${workshop.status}`]]}>
              <Text style={styles.statusBadgeText}>
                {workshop.status === 'setup'
                  ? 'Setting up'
                  : workshop.status === 'in_progress'
                  ? 'In progress'
                  : 'Completed'}
              </Text>
            </View>
            <Text style={styles.delegateCount}>
              {workshop.delegates.length} delegate{workshop.delegates.length !== 1 ? 's' : ''} joined
            </Text>
          </View>
        </View>

        {/* Invite Code */}
        <View style={styles.inviteCard}>
          <Text style={styles.inviteLabel}>Invite Code</Text>
          <Text style={styles.inviteCode}>{workshop.inviteCode}</Text>
          <View style={styles.inviteActions}>
            <TouchableOpacity style={styles.inviteButton} onPress={handleCopyCode}>
              <Text style={styles.inviteButtonText}>Copy</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.inviteButton} onPress={handleShareCode}>
              <Text style={styles.inviteButtonText}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Delegates List */}
        {workshop.delegates.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Delegates</Text>
            {workshop.delegates.map((delegate, index) => (
              <View key={delegate.id} style={styles.delegateRow}>
                <View style={styles.delegateAvatar}>
                  <Text style={styles.delegateAvatarText}>
                    {(index + 1).toString()}
                  </Text>
                </View>
                <Text style={styles.delegateName}>{delegate.name}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Pillar Progress */}
        {workshop.status !== 'setup' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Pillar Progress ({workshop.currentPillarIndex}/{PILLARS.length})
            </Text>
            {PILLARS.map((pillar, index) => (
              <PillarCard
                key={pillar.id}
                pillar={pillar}
                isCompleted={index < workshop.currentPillarIndex}
                isCurrent={index === workshop.currentPillarIndex}
              />
            ))}
          </View>
        )}

        {/* Spacer for buttons */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.footer}>
        {workshop.status === 'setup' && (
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleStartWorkshop}
          >
            <Text style={styles.primaryButtonText}>Start Workshop</Text>
          </TouchableOpacity>
        )}
        {workshop.status === 'in_progress' && (
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleContinueSession}
          >
            <Text style={styles.primaryButtonText}>Continue Session</Text>
          </TouchableOpacity>
        )}
        {workshop.status === 'completed' && (
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleViewResults}
          >
            <Text style={styles.primaryButtonText}>View Results</Text>
          </TouchableOpacity>
        )}
      </View>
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
  backButton: {
    paddingVertical: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: '#1A5276',
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1A1A1A',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 8,
  },
  deleteButton: {
    paddingVertical: 8,
  },
  deleteButtonText: {
    fontSize: 16,
    color: '#E74C3C',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  infoCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  clientName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadge_setup: {
    backgroundColor: '#FFF3E0',
  },
  statusBadge_in_progress: {
    backgroundColor: '#E0F7FA',
  },
  statusBadge_completed: {
    backgroundColor: '#E8F5E9',
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  delegateCount: {
    fontSize: 14,
    color: '#666',
  },
  inviteCard: {
    backgroundColor: '#1A5276',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  inviteLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  inviteCode: {
    fontSize: 36,
    fontWeight: '700',
    color: 'white',
    letterSpacing: 4,
    marginBottom: 16,
  },
  inviteActions: {
    flexDirection: 'row',
    gap: 12,
  },
  inviteButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  inviteButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  delegateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  delegateAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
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
    color: '#1A1A1A',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingBottom: 32,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  primaryButton: {
    backgroundColor: '#1A5276',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default WorkshopDetailScreen;
