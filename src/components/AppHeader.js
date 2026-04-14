import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { COLORS, FONTS, RADIUS } from "../utils/theme";
import { useLanguage } from "../context/LanguageContext";

export default function AppHeader({ onNewScreening, showNewButton = false }) {
  const { t } = useLanguage();
  return (
    <View style={styles.header}>
      <View style={styles.left}>
        <View style={styles.logoBox}>
          <Text style={styles.logoIcon}>MG</Text>
        </View>
        <View>
          <Text style={styles.appName}>{t.appName}</Text>
          <Text style={styles.appSubtitle}>{t.appSubtitle}</Text>
        </View>
      </View>
      {showNewButton && (
        <TouchableOpacity
          style={styles.newBtn}
          onPress={onNewScreening}
          activeOpacity={0.85}
        >
          <Text style={styles.newBtnText}>{t.newScreening}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: COLORS.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoBox: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  logoIcon: {
    fontSize: 22,
  },
  appName: {
    fontSize: 17,
    color: COLORS.textPrimary,
    ...FONTS.bold,
  },
  appSubtitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
    ...FONTS.regular,
  },
  newBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
  },
  newBtnText: {
    color: COLORS.white,
    fontSize: 13,
    ...FONTS.semibold,
  },
});
