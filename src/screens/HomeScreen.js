import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  Modal,
  StatusBar,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { COLORS, FONTS, RADIUS } from "../utils/theme";
import { useLanguage, LANGUAGES } from "../context/LanguageContext";
import AppHeader from "../components/AppHeader";

const STORAGE_KEY = "mg_screenings";

export default function HomeScreen({ navigation }) {
  const [screenings, setScreenings] = useState([]);
  const [showLangModal, setShowLangModal] = useState(false);
  const { t, currentLang, setCurrentLang, languages } = useLanguage();

  useFocusEffect(
    useCallback(() => {
      loadScreenings();
    }, []),
  );

  async function loadScreenings() {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) setScreenings(JSON.parse(raw));
    } catch (_) {}
  }

  function getRiskColor(risk) {
    if (risk === "High Risk") return COLORS.highRisk;
    if (risk === "Moderate Risk") return COLORS.moderateRisk;
    return COLORS.lowRisk;
  }

  function getRiskBg(risk) {
    if (risk === "High Risk") return COLORS.highRiskBg;
    if (risk === "Moderate Risk") return COLORS.moderateRiskBg;
    return COLORS.lowRiskBg;
  }

  function getRiskLabel(risk) {
    if (risk === "High Risk") return t.highRisk;
    if (risk === "Moderate Risk") return t.moderateRisk;
    return t.lowRisk;
  }

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() =>
        navigation.navigate("Results", {
          result: item.result,
          formData: item.formData,
        })
      }
    >
      <View style={styles.cardLeft}>
        <Text style={styles.patientName}>
          {item.formData.fullName || "Unknown Patient"}
        </Text>
        <Text style={styles.cardMeta}>
          Age {item.formData.age} • GA {item.formData.gestationalAge}w •{" "}
          {item.date}
        </Text>
      </View>
      <View
        style={[
          styles.riskBadge,
          { backgroundColor: getRiskBg(item.result.overallRisk) },
        ]}
      >
        <Text
          style={[
            styles.riskBadgeText,
            { color: getRiskColor(item.result.overallRisk) },
          ]}
        >
          {getRiskLabel(item.result.overallRisk)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.white} barStyle="dark-content" />
      <AppHeader
        showNewButton
        onNewScreening={() => navigation.navigate("NewScreening")}
      />

      {/* Offline badge */}
      <View style={styles.offlineBanner}>
        <View style={styles.offlineDot} />
        <Text style={styles.offlineText}>{t.worksOffline}</Text>
      </View>

      <View style={styles.titleRow}>
        <Text style={styles.sectionTitle}>{t.recentScreenings}</Text>
        <TouchableOpacity
          onPress={() => setShowLangModal(true)}
          style={styles.langBtn}
        >
          <Text style={styles.langBtnText}>
            🌐 {LANGUAGES[currentLang].nativeName}
          </Text>
        </TouchableOpacity>
      </View>

      {screenings.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}></Text>
          <Text style={styles.emptyText}>{t.noScreenings}</Text>
        </View>
      ) : (
        <FlatList
          data={[...screenings].reverse()}
          keyExtractor={(_, i) => String(i)}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Language Modal */}
      <Modal
        visible={showLangModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLangModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowLangModal(false)}
        >
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>{t.selectLanguage}</Text>
            {Object.entries(languages).map(([code, lang]) => (
              <TouchableOpacity
                key={code}
                style={[
                  styles.langOption,
                  currentLang === code && styles.langOptionActive,
                ]}
                onPress={() => {
                  setCurrentLang(code);
                  setShowLangModal(false);
                }}
              >
                <Text
                  style={[
                    styles.langOptionText,
                    currentLang === code && styles.langOptionTextActive,
                  ]}
                >
                  {lang.nativeName}
                </Text>
                <Text style={styles.langOptionSub}>{lang.name}</Text>
                {currentLang === code && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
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
  offlineBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 6,
  },
  offlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  offlineText: {
    fontSize: 12,
    color: COLORS.primaryDark,
    ...FONTS.medium,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 4,
  },
  sectionTitle: {
    fontSize: 18,
    color: COLORS.textPrimary,
    ...FONTS.bold,
  },
  langBtn: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  langBtnText: {
    fontSize: 13,
    color: COLORS.textPrimary,
    ...FONTS.medium,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyText: {
    textAlign: "center",
    color: COLORS.textSecondary,
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
  },
  cardLeft: { flex: 1, marginRight: 12 },
  patientName: {
    fontSize: 15,
    color: COLORS.textPrimary,
    ...FONTS.semibold,
    marginBottom: 4,
  },
  cardMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  riskBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
  },
  riskBadgeText: {
    fontSize: 12,
    ...FONTS.semibold,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 18,
    color: COLORS.textPrimary,
    ...FONTS.bold,
    marginBottom: 16,
    textAlign: "center",
  },
  langOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
    marginBottom: 8,
    backgroundColor: COLORS.background,
  },
  langOptionActive: {
    backgroundColor: COLORS.primaryLight,
  },
  langOptionText: {
    fontSize: 16,
    color: COLORS.textPrimary,
    ...FONTS.semibold,
    flex: 1,
  },
  langOptionTextActive: {
    color: COLORS.primaryDark,
  },
  langOptionSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginRight: 8,
  },
  checkmark: {
    fontSize: 16,
    color: COLORS.primary,
    ...FONTS.bold,
  },
});
