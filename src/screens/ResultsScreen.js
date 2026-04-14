import React from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, SafeAreaView, StatusBar, Alert,
} from 'react-native';
import { COLORS, FONTS, RADIUS } from '../utils/theme';
import { useLanguage } from '../context/LanguageContext';
import AppHeader from '../components/AppHeader';

export default function ResultsScreen({ navigation, route }) {
  const { result, formData } = route.params;
  const { t } = useLanguage();

  const overallRisk = result.overallRisk;

  function getRiskColor(risk) {
    if (risk === 'High Risk') return COLORS.highRisk;
    if (risk === 'Moderate Risk') return COLORS.moderateRisk;
    return COLORS.lowRisk;
  }

  function getRiskBg(risk) {
    if (risk === 'High Risk') return COLORS.highRiskBg;
    if (risk === 'Moderate Risk') return COLORS.moderateRiskBg;
    return COLORS.lowRiskBg;
  }

  function getRiskBorder(risk) {
    if (risk === 'High Risk') return COLORS.highRiskBorder;
    if (risk === 'Moderate Risk') return COLORS.moderateRiskBorder;
    return COLORS.lowRiskBorder;
  }

  function getRiskLabel(risk) {
    if (risk === 'High Risk') return t.highRisk;
    if (risk === 'Moderate Risk') return t.moderateRisk;
    return t.lowRisk;
  }

  function getRiskIcon(risk) {
    if (risk === 'High Risk') return '⚠️';
    if (risk === 'Moderate Risk') return '⚠️';
    return '✅';
  }

  function handleExportPDF() {
    Alert.alert(
      'Export PDF',
      'In a production app, this would generate a PDF report using react-native-html-to-pdf or similar library.',
      [{ text: 'OK' }]
    );
  }

  const ConditionCard = ({ condition }) => {
    const riskColor = getRiskColor(condition.risk);
    const riskBg = getRiskBg(condition.risk);
    const riskBorder = getRiskBorder(condition.risk);
    const hasFactors = condition.factors && condition.factors.length > 0;

    return (
      <View style={[styles.conditionCard, { borderLeftColor: riskColor }]}>
        <View style={styles.conditionHeader}>
          <View style={styles.conditionTitleRow}>
            <Text style={styles.conditionIcon}>{condition.risk === 'Low Risk' ? '✅' : '⚠️'}</Text>
            <Text style={styles.conditionName}>{condition.condition}</Text>
          </View>
          <View style={[styles.riskChip, { backgroundColor: riskBg, borderColor: riskBorder }]}>
            <Text style={[styles.riskChipText, { color: riskColor }]}>
              {getRiskLabel(condition.risk)}
            </Text>
          </View>
        </View>

        {hasFactors && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>{t.riskFactorsIdentified}</Text>
            {condition.factors.map((f, i) => (
              <View key={i} style={styles.bulletRow}>
                <View style={[styles.bullet, { backgroundColor: riskColor }]} />
                <Text style={styles.bulletText}>{f}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{t.recommendations}</Text>
          {condition.recommendations.map((r, i) => (
            <View key={i} style={styles.bulletRow}>
              <View style={[styles.bullet, { backgroundColor: COLORS.primary }]} />
              <Text style={styles.bulletText}>{r}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.white} barStyle="dark-content" />
      <AppHeader
        showNewButton
        onNewScreening={() => navigation.navigate('NewScreening')}
      />

      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>{t.back}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.exportBtn} onPress={handleExportPDF} activeOpacity={0.8}>
          <Text style={styles.exportBtnText}>{t.exportPDF}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Overall Assessment Banner */}
        <View style={[
          styles.overallBanner,
          { backgroundColor: getRiskBg(overallRisk), borderColor: getRiskBorder(overallRisk) },
        ]}>
          <Text style={styles.overallFor}>
            {t.overallAssessment} {formData.fullName || 'Patient'}
          </Text>
          <View style={styles.overallRow}>
            <Text style={styles.overallRiskIcon}>{getRiskIcon(overallRisk)}</Text>
            <Text style={[styles.overallRiskText, { color: getRiskColor(overallRisk) }]}>
              {getRiskLabel(overallRisk)}
            </Text>
          </View>
          <Text style={styles.overallDate}>{new Date().toLocaleDateString()}</Text>
        </View>

        {/* Per-condition cards */}
        {result.conditions.map((c, i) => (
          <ConditionCard key={i} condition={c} />
        ))}

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: { padding: 4 },
  backText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    ...FONTS.medium,
  },
  exportBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  exportBtnText: {
    color: COLORS.white,
    fontSize: 13,
    ...FONTS.semibold,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
    gap: 16,
  },
  overallBanner: {
    borderRadius: RADIUS.lg,
    padding: 20,
    borderWidth: 1,
  },
  overallFor: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  overallRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  overallRiskIcon: { fontSize: 32 },
  overallRiskText: {
    fontSize: 28,
    ...FONTS.bold,
  },
  overallDate: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  conditionCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 18,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
  },
  conditionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    flexWrap: 'wrap',
    gap: 8,
  },
  conditionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  conditionIcon: { fontSize: 20 },
  conditionName: {
    fontSize: 18,
    color: COLORS.textPrimary,
    ...FONTS.bold,
    flexShrink: 1,
  },
  riskChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
  },
  riskChipText: {
    fontSize: 12,
    ...FONTS.semibold,
  },
  section: { marginBottom: 12 },
  sectionLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    ...FONTS.semibold,
    marginBottom: 8,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 6,
  },
  bullet: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginTop: 5,
    flexShrink: 0,
  },
  bulletText: {
    fontSize: 14,
    color: COLORS.textPrimary,
    flex: 1,
    lineHeight: 20,
  },
});
