import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useWorkshop } from '../context/WorkshopContext';

interface JoinWorkshopScreenProps {
  navigation: any;
}

const JoinWorkshopScreen: React.FC<JoinWorkshopScreenProps> = ({
  navigation,
}) => {
  const { joinWorkshop, currentWorkshop } = useWorkshop();
  const [inviteCode, setInviteCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  const handleJoin = async () => {
    if (inviteCode.trim().length !== 6) {
      Alert.alert('Error', 'Please enter a valid 6-character invite code');
      return;
    }

    setIsJoining(true);
    try {
      const success = await joinWorkshop(inviteCode.trim().toUpperCase());
      if (success) {
        navigation.replace('DelegateSession');
      } else {
        Alert.alert('Error', 'Workshop not found. Please check the invite code.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to join workshop');
    } finally {
      setIsJoining(false);
    }
  };

  const formatCode = (text: string) => {
    return text.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.content}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Join Workshop</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Form */}
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Invite Code</Text>
            <TextInput
              style={styles.codeInput}
              placeholder="XXXXXX"
              value={inviteCode}
              onChangeText={(text) => setInviteCode(formatCode(text))}
              autoCapitalize="characters"
              autoFocus
              maxLength={6}
              textAlign="center"
            />
            <Text style={styles.hint}>
              Enter the 6-character code provided by the workshop host
            </Text>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>Anonymous Participation</Text>
            <Text style={styles.infoText}>
              Your responses will be completely anonymous. The workshop host will only see aggregated scores, not individual responses.
            </Text>
          </View>
        </View>

        {/* Join Button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.joinButton,
              inviteCode.length !== 6 && styles.joinButtonDisabled,
            ]}
            onPress={handleJoin}
            disabled={inviteCode.length !== 6 || isJoining}
          >
            <Text style={styles.joinButtonText}>
              {isJoining ? 'Joining...' : 'Join Workshop'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  content: {
    flex: 1,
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
    paddingHorizontal: 4,
  },
  backButtonText: {
    fontSize: 16,
    color: '#1A5276',
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  placeholder: {
    width: 60,
  },
  form: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
  },
  inputGroup: {
    alignItems: 'center',
    marginBottom: 32,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  codeInput: {
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 20,
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: 8,
    borderWidth: 2,
    borderColor: '#1A5276',
    width: '100%',
    color: '#1A1A1A',
  },
  hint: {
    fontSize: 13,
    color: '#666',
    marginTop: 12,
    textAlign: 'center',
  },
  infoBox: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#4ECDC4',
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
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 24,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  joinButton: {
    backgroundColor: '#1A5276',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  joinButtonDisabled: {
    backgroundColor: '#B0BEC5',
  },
  joinButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default JoinWorkshopScreen;
