import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useWorkshop } from '../context/WorkshopContext';
import { PILLARS, getDimensionById, getDimensionColor } from '../data/framework';
import { PillarScore } from '../types';
import ScoreSlider from '../components/ScoreSlider';

interface ScoringScreenProps {
  navigation: any;
  route: any;
}

const ScoringScreen: React.FC<ScoringScreenProps> = ({ navigation, route }) => {
  const { currentWorkshop, currentResponse, submitPillarScore } = useWorkshop();
  const pillarIndex = route.params?.pillarIndex ?? 0;
  const pillar = PILLARS[pillarIndex];
  const dimension = getDimensionById(pillar.dimensionId);
  const dimensionColor = getDimensionColor(pillar.id);

  // Get existing score if any
  const existingScore = currentResponse?.pillarScores.find(
    ps => ps.pillarId === pillar.id
  );

  const [score, setScore] = useState(existingScore?.score ?? 2.5);
  const [description, setDescription] = useState(existingScore?.description ?? '');
  const [associatedWords, setAssociatedWords] = useState(existingScore?.associatedWords ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (score === 0 && !description.trim()) {
      Alert.alert(
        'Confirm Score',
        'You have scored this pillar as 0 (Not started). Is this correct?',
        [
          { text: 'Go Back', style: 'cancel' },
          { text: 'Confirm', onPress: () => doSubmit() },
        ]
      );
      return;
    }
    await doSubmit();
  };

  const doSubmit = async () => {
    setIsSubmitting(true);
    try {
      const pillarScore: PillarScore = {
        pillarId: pillar.id,
        score,
        description: description.trim(),
        associatedWords: associatedWords.trim(),
      };
      await submitPillarScore(pillarScore);
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to submit score');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.pillarNumber}>
            Pillar {pillarIndex + 1} of {PILLARS.length}
          </Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Pillar Info */}
          <View style={[styles.pillarHeader, { borderLeftColor: dimensionColor }]}>
            <Text style={[styles.dimensionName, { color: dimensionColor }]}>
              {dimension?.name}
            </Text>
            <Text style={styles.pillarName}>{pillar.name}</Text>
            <Text style={styles.pillarDescription}>{pillar.description}</Text>
          </View>

          {/* Score Slider */}
          <View style={styles.sliderContainer}>
            <Text style={styles.sectionTitle}>Your Score</Text>
            <ScoreSlider
              value={score}
              onValueChange={setScore}
              color={dimensionColor}
            />
          </View>

          {/* Description Field */}
          <View style={styles.inputSection}>
            <Text style={styles.sectionTitle}>Why did you give this score?</Text>
            <Text style={styles.inputHint}>
              Describe your reasoning and any evidence that influenced your score
            </Text>
            <TextInput
              style={styles.textArea}
              placeholder="Enter your thoughts..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* Associated Words Field */}
          <View style={styles.inputSection}>
            <Text style={styles.sectionTitle}>Associated Words</Text>
            <Text style={styles.inputHint}>
              List words or phrases you associate with this pillar for this brand
            </Text>
            <TextInput
              style={styles.textArea}
              placeholder="e.g., innovative, trustworthy, modern..."
              value={associatedWords}
              onChangeText={setAssociatedWords}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          {/* Spacer */}
          <View style={{ height: 100 }} />
        </ScrollView>

        {/* Submit Button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.submitButton, { backgroundColor: dimensionColor }]}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting ? 'Submitting...' : 'Submit Score'}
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
  keyboardView: {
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
  },
  backButtonText: {
    fontSize: 16,
    color: '#1A5276',
  },
  pillarNumber: {
    fontSize: 14,
    color: '#666',
  },
  placeholder: {
    width: 60,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  pillarHeader: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    borderLeftWidth: 4,
    marginBottom: 24,
  },
  dimensionName: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  pillarName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  pillarDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  sliderContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  inputSection: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  inputHint: {
    fontSize: 13,
    color: '#666',
    marginBottom: 12,
  },
  textArea: {
    backgroundColor: '#F5F7FA',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 80,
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
  submitButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ScoringScreen;
