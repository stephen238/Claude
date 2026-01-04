import React, { useState } from 'react';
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
import { Paths, File } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useWorkshop } from '../context/WorkshopContext';
import { PILLARS, DIMENSIONS, getDimensionById, INDUSTRY_BASELINES } from '../data/framework';
import RadarChart from '../components/RadarChart';

interface ResultsScreenProps {
  navigation: any;
  route: any;
}

const ResultsScreen: React.FC<ResultsScreenProps> = ({ navigation, route }) => {
  const { workshops, getWorkshopResults } = useWorkshop();
  const [showDetails, setShowDetails] = useState(false);
  const [exporting, setExporting] = useState(false);

  const workshopId = route.params?.workshopId;
  const workshop = workshops.find(w => w.id === workshopId);
  const results = workshop ? getWorkshopResults(workshop.id) : null;

  if (!workshop || !results) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.errorText}>Results not found</Text>
      </SafeAreaView>
    );
  }

  const calculateOverallScore = (): number => {
    const totalAvg = results.pillarResults.reduce((sum, r) => sum + r.avgScore, 0);
    return totalAvg / results.pillarResults.length;
  };

  const getPerformanceLevel = (score: number): { level: string; color: string } => {
    if (score >= 4) return { level: 'Extraordinary', color: '#27AE60' };
    if (score >= 3) return { level: 'Strong', color: '#3498DB' };
    if (score >= 2) return { level: 'Functional', color: '#F39C12' };
    if (score >= 1) return { level: 'Developing', color: '#E67E22' };
    return { level: 'Critical', color: '#E74C3C' };
  };

  const overallScore = calculateOverallScore();
  const performance = getPerformanceLevel(overallScore);

  const handleExportReport = async () => {
    setExporting(true);
    try {
      // Generate report content
      let report = `# Extraordinary Brand Framework Report\n\n`;
      report += `## Workshop: ${results.workshopName}\n`;
      report += `## Client: ${results.clientName}\n`;
      report += `## Date: ${new Date().toLocaleDateString()}\n`;
      report += `## Total Delegates: ${results.totalDelegates}\n\n`;
      report += `---\n\n`;
      report += `## Overall Score: ${overallScore.toFixed(1)}/5 (${performance.level})\n\n`;
      report += `---\n\n`;

      // Dimension summaries
      DIMENSIONS.forEach(dimension => {
        const dimensionPillars = results.pillarResults.filter(
          pr => PILLARS.find(p => p.id === pr.pillarId)?.dimensionId === dimension.id
        );
        const dimensionAvg =
          dimensionPillars.reduce((sum, p) => sum + p.avgScore, 0) / dimensionPillars.length;

        report += `## ${dimension.name}\n`;
        report += `**Dimension Average: ${dimensionAvg.toFixed(1)}/5**\n\n`;

        dimensionPillars.forEach(pillarResult => {
          const baseline = INDUSTRY_BASELINES[pillarResult.pillarId] || 2.5;
          const vsBaseline = pillarResult.avgScore - baseline;

          report += `### ${pillarResult.pillarName}\n`;
          report += `- **Average Score:** ${pillarResult.avgScore.toFixed(1)}/5\n`;
          report += `- **Range:** ${pillarResult.minScore.toFixed(1)} - ${pillarResult.maxScore.toFixed(1)}\n`;
          report += `- **vs Industry Baseline (${baseline}):** ${vsBaseline >= 0 ? '+' : ''}${vsBaseline.toFixed(1)}\n\n`;

          if (pillarResult.descriptions.length > 0) {
            report += `**Responses:**\n`;
            pillarResult.descriptions.forEach(desc => {
              report += `- ${desc}\n`;
            });
            report += `\n`;
          }

          if (pillarResult.associatedWords.length > 0) {
            report += `**Associated Words:**\n`;
            report += pillarResult.associatedWords.join(', ') + '\n\n';
          }
        });

        report += `---\n\n`;
      });

      // Save and share
      const filename = `${results.workshopName.replace(/[^a-z0-9]/gi, '_')}_Report_${new Date().toISOString().split('T')[0]}.md`;
      const file = new File(Paths.cache, filename);
      await file.write(report);

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, {
          mimeType: 'text/markdown',
          dialogTitle: 'Export Workshop Report',
        });
      } else {
        await Share.share({
          message: report,
          title: 'Workshop Report',
        });
      }
    } catch (error) {
      console.error('Export error:', error);
      Alert.alert('Export Failed', 'Unable to export report. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      // CSV header
      let csv = 'Pillar,Dimension,Min Score,Max Score,Avg Score,Industry Baseline,vs Baseline,Descriptions,Associated Words\n';

      results.pillarResults.forEach(pr => {
        const pillar = PILLARS.find(p => p.id === pr.pillarId);
        const dimension = pillar ? getDimensionById(pillar.dimensionId) : null;
        const baseline = INDUSTRY_BASELINES[pr.pillarId] || 2.5;
        const vsBaseline = pr.avgScore - baseline;

        const descriptions = pr.descriptions.join(' | ').replace(/"/g, '""');
        const words = pr.associatedWords.join(' | ').replace(/"/g, '""');

        csv += `"${pr.pillarName}","${dimension?.name || ''}",${pr.minScore.toFixed(1)},${pr.maxScore.toFixed(1)},${pr.avgScore.toFixed(1)},${baseline},${vsBaseline.toFixed(1)},"${descriptions}","${words}"\n`;
      });

      const filename = `${results.workshopName.replace(/[^a-z0-9]/gi, '_')}_Data_${new Date().toISOString().split('T')[0]}.csv`;
      const file = new File(Paths.cache, filename);
      await file.write(csv);

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, {
          mimeType: 'text/csv',
          dialogTitle: 'Export Workshop Data',
        });
      }
    } catch (error) {
      console.error('CSV export error:', error);
      Alert.alert('Export Failed', 'Unable to export data.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Results</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Workshop Info */}
        <View style={styles.workshopInfo}>
          <Text style={styles.workshopName}>{results.workshopName}</Text>
          <Text style={styles.clientName}>{results.clientName}</Text>
          <Text style={styles.delegateInfo}>
            {results.totalDelegates} delegate{results.totalDelegates !== 1 ? 's' : ''} participated
          </Text>
        </View>

        {/* Overall Score */}
        <View style={[styles.overallCard, { borderLeftColor: performance.color }]}>
          <Text style={styles.overallLabel}>Overall Brand Score</Text>
          <View style={styles.overallScoreRow}>
            <Text style={[styles.overallScore, { color: performance.color }]}>
              {overallScore.toFixed(1)}
            </Text>
            <Text style={styles.overallMax}>/5</Text>
          </View>
          <Text style={[styles.performanceLevel, { color: performance.color }]}>
            {performance.level}
          </Text>
        </View>

        {/* Radar Chart */}
        <View style={styles.chartSection}>
          <Text style={styles.sectionTitle}>Brand Radar</Text>
          <RadarChart results={results.pillarResults} />
        </View>

        {/* Pillar Breakdown */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.sectionHeader}
            onPress={() => setShowDetails(!showDetails)}
          >
            <Text style={styles.sectionTitle}>Pillar Breakdown</Text>
            <Text style={styles.toggleText}>
              {showDetails ? 'Hide Details' : 'Show Details'}
            </Text>
          </TouchableOpacity>

          {DIMENSIONS.map(dimension => {
            const dimensionPillars = results.pillarResults.filter(
              pr => PILLARS.find(p => p.id === pr.pillarId)?.dimensionId === dimension.id
            );

            return (
              <View key={dimension.id} style={styles.dimensionSection}>
                <View
                  style={[
                    styles.dimensionHeader,
                    { backgroundColor: dimension.color + '20' },
                  ]}
                >
                  <View
                    style={[styles.dimensionDot, { backgroundColor: dimension.color }]}
                  />
                  <Text style={styles.dimensionName}>{dimension.name}</Text>
                </View>

                {dimensionPillars.map(pillarResult => {
                  const baseline = INDUSTRY_BASELINES[pillarResult.pillarId] || 2.5;
                  const vsBaseline = pillarResult.avgScore - baseline;

                  return (
                    <View key={pillarResult.pillarId} style={styles.pillarResult}>
                      <View style={styles.pillarHeader}>
                        <Text style={styles.pillarName}>{pillarResult.pillarName}</Text>
                        <View style={styles.scoreChip}>
                          <Text style={styles.scoreChipText}>
                            {pillarResult.avgScore.toFixed(1)}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.scoreDetails}>
                        <View style={styles.scoreDetail}>
                          <Text style={styles.scoreDetailLabel}>Min</Text>
                          <Text style={[styles.scoreDetailValue, { color: '#FF6B6B' }]}>
                            {pillarResult.minScore.toFixed(1)}
                          </Text>
                        </View>
                        <View style={styles.scoreDetail}>
                          <Text style={styles.scoreDetailLabel}>Avg</Text>
                          <Text style={[styles.scoreDetailValue, { color: '#1A5276' }]}>
                            {pillarResult.avgScore.toFixed(1)}
                          </Text>
                        </View>
                        <View style={styles.scoreDetail}>
                          <Text style={styles.scoreDetailLabel}>Max</Text>
                          <Text style={[styles.scoreDetailValue, { color: '#4ECDC4' }]}>
                            {pillarResult.maxScore.toFixed(1)}
                          </Text>
                        </View>
                        <View style={styles.scoreDetail}>
                          <Text style={styles.scoreDetailLabel}>vs Baseline</Text>
                          <Text
                            style={[
                              styles.scoreDetailValue,
                              { color: vsBaseline >= 0 ? '#27AE60' : '#E74C3C' },
                            ]}
                          >
                            {vsBaseline >= 0 ? '+' : ''}{vsBaseline.toFixed(1)}
                          </Text>
                        </View>
                      </View>

                      {showDetails && (
                        <>
                          {pillarResult.descriptions.length > 0 && (
                            <View style={styles.responsesSection}>
                              <Text style={styles.responsesTitle}>Responses:</Text>
                              {pillarResult.descriptions.map((desc, i) => (
                                <Text key={i} style={styles.responseText}>
                                  "{desc}"
                                </Text>
                              ))}
                            </View>
                          )}

                          {pillarResult.associatedWords.length > 0 && (
                            <View style={styles.wordsSection}>
                              <Text style={styles.wordsTitle}>Associated Words:</Text>
                              <View style={styles.wordTags}>
                                {pillarResult.associatedWords.map((word, i) => (
                                  <View key={i} style={styles.wordTag}>
                                    <Text style={styles.wordTagText}>{word}</Text>
                                  </View>
                                ))}
                              </View>
                            </View>
                          )}
                        </>
                      )}
                    </View>
                  );
                })}
              </View>
            );
          })}
        </View>

        {/* Export Buttons */}
        <View style={styles.exportSection}>
          <Text style={styles.sectionTitle}>Export Results</Text>
          <TouchableOpacity
            style={styles.exportButton}
            onPress={handleExportReport}
            disabled={exporting}
          >
            <Text style={styles.exportButtonText}>
              {exporting ? 'Exporting...' : 'Export Full Report (Markdown)'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.exportButton, styles.exportButtonSecondary]}
            onPress={handleExportCSV}
            disabled={exporting}
          >
            <Text style={[styles.exportButtonText, styles.exportButtonSecondaryText]}>
              Export Data (CSV)
            </Text>
          </TouchableOpacity>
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
    width: 50,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  errorText: {
    textAlign: 'center',
    color: '#666',
    marginTop: 40,
  },
  workshopInfo: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  workshopName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  clientName: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  delegateInfo: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  overallCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    borderLeftWidth: 4,
    marginBottom: 16,
    alignItems: 'center',
  },
  overallLabel: {
    fontSize: 12,
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  overallScoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 8,
  },
  overallScore: {
    fontSize: 56,
    fontWeight: '700',
  },
  overallMax: {
    fontSize: 24,
    color: '#999',
    marginLeft: 4,
  },
  performanceLevel: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 4,
  },
  chartSection: {
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  toggleText: {
    fontSize: 14,
    color: '#1A5276',
  },
  dimensionSection: {
    marginBottom: 16,
  },
  dimensionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  dimensionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  dimensionName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  pillarResult: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  pillarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  pillarName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  scoreChip: {
    backgroundColor: '#1A5276',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  scoreChipText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  scoreDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  scoreDetail: {
    alignItems: 'center',
  },
  scoreDetailLabel: {
    fontSize: 11,
    color: '#999',
    marginBottom: 2,
  },
  scoreDetailValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  responsesSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  responsesTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  responseText: {
    fontSize: 13,
    color: '#1A1A1A',
    fontStyle: 'italic',
    marginBottom: 6,
    lineHeight: 18,
  },
  wordsSection: {
    marginTop: 12,
  },
  wordsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  wordTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  wordTag: {
    backgroundColor: '#E8F4FD',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  wordTagText: {
    fontSize: 12,
    color: '#1A5276',
  },
  exportSection: {
    marginBottom: 24,
  },
  exportButton: {
    backgroundColor: '#1A5276',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  exportButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  exportButtonSecondary: {
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#1A5276',
  },
  exportButtonSecondaryText: {
    color: '#1A5276',
  },
});

export default ResultsScreen;
