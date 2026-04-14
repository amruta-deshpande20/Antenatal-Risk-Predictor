import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, Switch, SafeAreaView, Modal,
  StatusBar, Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, FONTS, RADIUS } from '../utils/theme';
import { calculateRisk } from '../utils/riskEngine';
import { useLanguage } from '../context/LanguageContext';
import AppHeader from '../components/AppHeader';

const STORAGE_KEY = 'mg_screenings';

export default function NewScreeningScreen({ navigation }) {
  const { t } = useLanguage();

  const [form, setForm] = useState({
    fullName: '',
    age: '25',
    gestationalAge: '12',
    gravida: '1',
    para: '0',
    systolicBP: '120',
    diastolicBP: '80',
    hemoglobin: '12',
    bloodSugar: '90',
    proteinInUrine: 'None',
    edema: false,
    persistentHeadache: false,
    blurredVision: false,
    vaginalBleeding: false,
    reducedFetalMovement: false,
    multiplePregnancy: false,
    previousCSection: false,
    diabetesHistory: false,
    hypertensionHistory: false,
  });

  const [showProteinPicker, setShowProteinPicker] = useState(false);

  function set(key, value) {
    setForm(prev => ({ ...prev, [key]: value }));
  }

  async function handleAnalyze() {
    if (!form.fullName.trim()) {
      Alert.alert('Missing Info', 'Please enter the patient name.');
      return;
    }
    const result = calculateRisk(form);
    const entry = {
      formData: form,
      result,
      date: new Date().toLocaleDateString(),
    };
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const existing = raw ? JSON.parse(raw) : [];
      existing.push(entry);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
    } catch (_) {}
    navigation.replace('Results', { result, formData: form });
  }

  const InputField = ({ label, value, onChangeText, keyboardType = 'default', placeholder }) => (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        placeholder={placeholder || ''}
        placeholderTextColor={COLORS.textMuted}
      />
    </View>
  );

  const ToggleRow = ({ label, value, onValueChange }) => (
    <View style={styles.toggleRow}>
      <Text style={styles.toggleLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: COLORS.toggleOff, true: COLORS.primary }}
        thumbColor={COLORS.white}
      />
    </View>
  );

  const SectionHeader = ({ icon, title, color }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionIcon}>{icon}</Text>
      <Text style={[styles.sectionTitle, color && { color }]}>{title}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.white} barStyle="dark-content" />
      <AppHeader />

      <View style={styles.topBar}>
        <Text style={styles.pageTitle}>{t.newPatientScreening}</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancelText}>{t.cancel}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Patient Information */}
        <View style={styles.card}>
          <SectionHeader icon="📋" title={t.patientInformation} color={COLORS.primary} />
          <InputField
            label={t.fullName}
            value={form.fullName}
            onChangeText={v => set('fullName', v)}
            placeholder={t.patientName}
          />
          <InputField
            label={t.age}
            value={form.age}
            onChangeText={v => set('age', v)}
            keyboardType="numeric"
          />
          <InputField
            label={t.gestationalAge}
            value={form.gestationalAge}
            onChangeText={v => set('gestationalAge', v)}
            keyboardType="numeric"
          />
          <InputField
            label={t.gravida}
            value={form.gravida}
            onChangeText={v => set('gravida', v)}
            keyboardType="numeric"
          />
          <InputField
            label={t.para}
            value={form.para}
            onChangeText={v => set('para', v)}
            keyboardType="numeric"
          />
        </View>

        {/* Clinical Measurements */}
        <View style={styles.card}>
          <SectionHeader icon="🩺" title={t.clinicalMeasurements} color={COLORS.primary} />
          <InputField
            label={t.systolicBP}
            value={form.systolicBP}
            onChangeText={v => set('systolicBP', v)}
            keyboardType="numeric"
          />
          <InputField
            label={t.diastolicBP}
            value={form.diastolicBP}
            onChangeText={v => set('diastolicBP', v)}
            keyboardType="numeric"
          />
          <InputField
            label={t.hemoglobin}
            value={form.hemoglobin}
            onChangeText={v => set('hemoglobin', v)}
            keyboardType="numeric"
          />
          <InputField
            label={t.bloodSugar}
            value={form.bloodSugar}
            onChangeText={v => set('bloodSugar', v)}
            keyboardType="numeric"
          />

          {/* Protein in Urine Picker */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>{t.proteinInUrine}</Text>
            <TouchableOpacity
              style={styles.pickerBtn}
              onPress={() => setShowProteinPicker(true)}
              activeOpacity={0.8}
            >
              <Text style={styles.pickerBtnText}>{form.proteinInUrine}</Text>
              <Text style={styles.pickerArrow}>▾</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Symptoms & History */}
        <View style={styles.card}>
          <SectionHeader icon="📝" title={t.symptomsHistory} color={COLORS.primary} />
          <ToggleRow label={t.edema} value={form.edema} onValueChange={v => set('edema', v)} />
          <ToggleRow label={t.persistentHeadache} value={form.persistentHeadache} onValueChange={v => set('persistentHeadache', v)} />
          <ToggleRow label={t.blurredVision} value={form.blurredVision} onValueChange={v => set('blurredVision', v)} />
          <ToggleRow label={t.vaginalBleeding} value={form.vaginalBleeding} onValueChange={v => set('vaginalBleeding', v)} />
          <ToggleRow label={t.reducedFetalMovement} value={form.reducedFetalMovement} onValueChange={v => set('reducedFetalMovement', v)} />
          <ToggleRow label={t.multiplePregnancy} value={form.multiplePregnancy} onValueChange={v => set('multiplePregnancy', v)} />
          <ToggleRow label={t.previousCSection} value={form.previousCSection} onValueChange={v => set('previousCSection', v)} />
          <ToggleRow label={t.diabetesHistory} value={form.diabetesHistory} onValueChange={v => set('diabetesHistory', v)} />
          <ToggleRow label={t.hypertensionHistory} value={form.hypertensionHistory} onValueChange={v => set('hypertensionHistory', v)} />
        </View>

        <TouchableOpacity style={styles.analyzeBtn} onPress={handleAnalyze} activeOpacity={0.85}>
          <Text style={styles.analyzeBtnText}>🔍 {t.analyzeRisk}</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Protein Picker Modal */}
      <Modal
        visible={showProteinPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowProteinPicker(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowProteinPicker(false)}
        >
          <View style={styles.pickerSheet}>
            <Text style={styles.pickerSheetTitle}>{t.proteinInUrine}</Text>
            {t.proteinOptions.map((opt, i) => (
              <TouchableOpacity
                key={i}
                style={[
                  styles.pickerOption,
                  form.proteinInUrine === opt && styles.pickerOptionActive,
                ]}
                onPress={() => {
                  set('proteinInUrine', opt);
                  setShowProteinPicker(false);
                }}
              >
                {form.proteinInUrine === opt && (
                  <Text style={styles.pickerCheck}>✓ </Text>
                )}
                <Text style={[
                  styles.pickerOptionText,
                  form.proteinInUrine === opt && { color: COLORS.primary, ...FONTS.semibold },
                ]}>
                  {opt}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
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
    paddingVertical: 14,
  },
  pageTitle: {
    fontSize: 20,
    color: COLORS.textPrimary,
    ...FONTS.bold,
  },
  cancelText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    ...FONTS.medium,
  },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 40, gap: 16 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  sectionIcon: { fontSize: 20 },
  sectionTitle: {
    fontSize: 18,
    color: COLORS.primary,
    ...FONTS.bold,
  },
  fieldGroup: { marginBottom: 14 },
  label: {
    fontSize: 13,
    color: COLORS.textSecondary,
    ...FONTS.medium,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.inputBg,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pickerBtn: {
    backgroundColor: COLORS.inputBg,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pickerBtnText: {
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  pickerArrow: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 10,
  },
  toggleLabel: {
    fontSize: 14,
    color: COLORS.textPrimary,
    ...FONTS.medium,
    flex: 1,
    marginRight: 12,
  },
  analyzeBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
    elevation: 3,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  analyzeBtnText: {
    color: COLORS.white,
    fontSize: 16,
    ...FONTS.bold,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  pickerSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  pickerSheetTitle: {
    fontSize: 16,
    color: COLORS.textPrimary,
    ...FONTS.bold,
    marginBottom: 12,
    textAlign: 'center',
  },
  pickerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
    marginBottom: 6,
  },
  pickerOptionActive: {
    backgroundColor: COLORS.primaryLight,
  },
  pickerCheck: {
    color: COLORS.primary,
    fontSize: 16,
    ...FONTS.bold,
  },
  pickerOptionText: {
    fontSize: 15,
    color: COLORS.textPrimary,
  },
});
