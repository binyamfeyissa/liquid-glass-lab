import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Avatar, Separator } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import ArrowDown01Icon from "@hugeicons/core-free-icons/ArrowDown01Icon";
import ArrowLeftRightIcon from "@hugeicons/core-free-icons/ArrowLeftRightIcon";
import ArrowUp01Icon from "@hugeicons/core-free-icons/ArrowUp01Icon";
import PlusSignIcon from "@hugeicons/core-free-icons/PlusSignIcon";

import { useWallet } from "../state";
import {
  AssetRow,
  ChangeText,
  Figure,
  Ruled,
  Screen,
  SectionTitle,
  T,
  TxRow,
  accentColor,
} from "../ui";

export default function PortfolioScreen() {
  const wallet = useWallet();
  const accent = accentColor(wallet.backdrop);

  return (
    <Screen belowTabBar>
      {/* Header */}
      <View style={styles.header}>
        <Avatar name={wallet.userName} size="md" isDark={wallet.darkMode} source={wallet.userImage} />
        <View style={styles.headerText}>
          <T variant="caption" muted>
            {wallet.userHandle}
          </T>
          <T variant="heading">{wallet.userName}</T>
        </View>
      </View>

      {/* Portfolio total — the statement figure, open on the backdrop */}
      <View style={styles.totalHero}>
        <T variant="label" muted>
          Total balance · {wallet.currency}
        </T>
        <Figure variant="title" style={styles.total}>
          {wallet.hideBalances ? "••••••" : wallet.fmt(wallet.totalUSD)}
        </Figure>
        <View style={styles.changeRow}>
          <ChangeText pct={wallet.changePct24h} />
          <Figure variant="caption" muted>
            {wallet.hideBalances
              ? "past 24 hours"
              : `${wallet.fmtSigned(wallet.changeUSD24h)} past 24 hours`}
          </Figure>
        </View>
        <T variant="caption" muted style={styles.simNote}>
          Simulated prices — no real assets move
        </T>
      </View>
      <Separator isDark={wallet.darkMode} inset={0} />

      {/* Quick actions — one ruled row of four tappable cells */}
      <View style={styles.actions}>
        <ActionCell
          label="Add"
          icon={<HugeiconsIcon icon={PlusSignIcon} size={20} color={accent} />}
          accessibilityLabel="Add money"
          onPress={() => router.push("/templates/wallet/topup")}
        />
        <ActionCell
          label="Send"
          icon={<HugeiconsIcon icon={ArrowUp01Icon} size={20} color={accent} />}
          accessibilityLabel="Send money"
          onPress={() => router.push("/templates/wallet/send")}
        />
        <ActionCell
          label="Request"
          icon={<HugeiconsIcon icon={ArrowDown01Icon} size={20} color={accent} />}
          accessibilityLabel="Request money"
          onPress={() => router.push("/templates/wallet/request")}
        />
        <ActionCell
          label="Swap"
          icon={<HugeiconsIcon icon={ArrowLeftRightIcon} size={20} color={accent} />}
          accessibilityLabel="Swap assets"
          onPress={() => router.push("/templates/wallet/(tabs)/swap")}
        />
      </View>

      {/* Assets */}
      <View>
        <SectionTitle>Assets</SectionTitle>
        <Ruled>
          {wallet.assets.map((asset) => (
            <AssetRow
              key={asset.id}
              asset={asset}
              onPress={() => router.push({ pathname: "/templates/wallet/asset/[id]", params: { id: asset.id } })}
            />
          ))}
        </Ruled>
      </View>

      {/* Recent activity */}
      <View>
        <SectionTitle>Recent activity</SectionTitle>
        <Ruled>
          {wallet.transactions.slice(0, 3).map((tx) => (
            <TxRow key={tx.id} tx={tx} />
          ))}
        </Ruled>
      </View>
    </Screen>
  );
}

function ActionCell({
  label,
  icon,
  accessibilityLabel,
  onPress,
}: {
  label: string;
  icon: React.ReactNode;
  accessibilityLabel: string;
  onPress: () => void;
}) {
  const wallet = useWallet();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.actionCell,
        pressed && {
          backgroundColor: wallet.darkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)",
        },
      ]}
    >
      {icon}
      <T variant="body">{label}</T>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: 12 },
  headerText: { flex: 1, gap: 4 },
  totalHero: { gap: 8 },
  total: {},
  changeRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  simNote: { marginTop: 4 },
  actions: { flexDirection: "row", gap: 8 },
  actionCell: {
    flex: 1,
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
});
