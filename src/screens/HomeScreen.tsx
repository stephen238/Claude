import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  Image,
} from 'react-native';
import { useWorkshop } from '../context/WorkshopContext';
import { Workshop } from '../types';

interface HomeScreenProps {
  navigation: any;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { workshops, setCurrentWorkshop, loading } = useWorkshop();

  const handleCreateWorkshop = () => {
    navigation.navigate('CreateWorkshop');
  };

  const handleJoinWorkshop = () => {
    navigation.navigate('JoinWorkshop');
  };

  const handleSelectWorkshop = (workshop: Workshop) => {
    setCurrentWorkshop(workshop);
    navigation.navigate('WorkshopDetail', { workshopId: workshop.id });
  };

  const renderWorkshopItem = ({ item }: { item: Workshop }) => (
    <TouchableOpacity
      style={styles.workshopCard}
      onPress={() => handleSelectWorkshop(item)}
    >
      <View style={styles.workshopHeader}>
        <View style={[styles.statusDot, styles[`status_${item.status}`]]} />
        <Text style={styles.statusText}>
          {item.status === 'setup'
            ? 'Setting up'
            : item.status === 'in_progress'
            ? 'In progress'
            : 'Completed'}
        </Text>
      </View>
      <Text style={styles.workshopName}>{item.name}</Text>
      <Text style={styles.clientName}>{item.clientName}</Text>
      <View style={styles.workshopMeta}>
        <Text style={styles.metaText}>
          {item.delegates.length} delegate{item.delegates.length !== 1 ? 's' : ''}
        </Text>
        <Text style={styles.metaText}>
          Code: {item.inviteCode}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>Bonfire</Text>
        <Text style={styles.subtitle}>Extraordinary Brand Framework</Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleCreateWorkshop}
        >
          <Text style={styles.primaryButtonText}>Create Workshop</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleJoinWorkshop}
        >
          <Text style={styles.secondaryButtonText}>Join Workshop</Text>
        </TouchableOpacity>
      </View>

      {/* Workshop List */}
      <View style={styles.listContainer}>
        <Text style={styles.sectionTitle}>Your Workshops</Text>

        {loading ? (
          <Text style={styles.emptyText}>Loading...</Text>
        ) : workshops.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No workshops yet</Text>
            <Text style={styles.emptySubtext}>
              Create a workshop to get started
            </Text>
          </View>
        ) : (
          <FlatList
            data={workshops.sort(
              (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
            )}
            renderItem={renderWorkshopItem}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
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
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
  },
  logo: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FF6B35',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  actions: {
    paddingHorizontal: 24,
    gap: 12,
    marginBottom: 24,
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
  secondaryButton: {
    backgroundColor: 'white',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#1A5276',
  },
  secondaryButtonText: {
    color: '#1A5276',
    fontSize: 16,
    fontWeight: '600',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  listContent: {
    paddingBottom: 24,
  },
  workshopCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  workshopHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  status_setup: {
    backgroundColor: '#FFB347',
  },
  status_in_progress: {
    backgroundColor: '#4ECDC4',
  },
  status_completed: {
    backgroundColor: '#95A5A6',
  },
  statusText: {
    fontSize: 12,
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  workshopName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 2,
  },
  clientName: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  workshopMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaText: {
    fontSize: 12,
    color: '#999',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
});

export default HomeScreen;
