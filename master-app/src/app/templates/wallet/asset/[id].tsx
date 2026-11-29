import React from "react";
import { StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import Activity01Icon from "@hugeicons/core-free-icons/Activity01Icon";

import { useWallet } from "../state";
import {
  AssetTile,
  ChangeText,
  EmptyState,
  Figure,
  Ruled,
  Screen,
  SectionTitle,
  SparkBars,
  T,
  TxRow,
  accentColor,
} from "../ui";

export default function AssetDetailScreen() {
  const wallet = useWallet();
  const accent = accentColor(wallet.backdrop);
  const { id } = useLocalSearchParams<{ id: string }>();
  const asset = wallet.assets.find((a) => a.id === id) ?? wallet.assets[0];
  const balance = wallet.balanceOf(asset.id);
  const value = wallet.valueUSDOf(asset.id);

  const related = wallet.transactions.filter(
    (tx) =>
      tx.amountLabel.includes(asset.symbol) ||
      tx.detail.includes(asset.symbol) ||
      tx.title.includes(asset.name),
  );

  return (
    <Screen title={asset.name} subtitle={`${asset.symbol} · Simulated market data`}>
      {/* Balance — open hero, not a card */}
      <View style={styles.balanceHero}>
        <View style={styles.balanceHead}>
          <AssetTile asset={asset} size={52} />
          <View style={styles.flex}>
            <T variant="label" muted>
              Your balance
            </T>
            <Figure variant="heading">
              {wallet.hideBalances ? "••••" : wallet.fmtQty(asset.id, balance)}
            </Figure>
            {asset.id !== "usd" ? (
              <Figure variant="body" muted>
                {wallet.hideBalances ? "••••" : wallet.fmt(value)}
              </Figure>
            ) : null}
          </View>
        </View>
        <View style={styles.priceRow}>
          <Figure variant="body" muted>
            Price {wallet.fmt(asset.priceUSD)}
          </Figure>
          <ChangeText pct={asset.change24h} />
          <T variant="caption" muted>
            24h
          </T>
        </View>
        <SparkBars points={asset.history} height={64} />
        <T variant="caption" muted>
          Last {asset.history.length} ticks · simulated price history
        </T>
      </View>

      {/* Actions */}
      {asset.id === "usd" ? (
        <View style={styles.actions}>
          <View style={styles.flex}>
            <Button
              isDark={wallet.darkMode}
              size="sm"
              accessibilityLabel="Add money"
              variant="filled"
              tint={accent}
              onPress={() => router.push("/templates/wallet/topup")}
            >
              Add money
            </Button>
          </View>
          <View style={styles.flex}>
            <Button
              isDark={wallet.darkMode}
              size="sm"
              accessibilityLabel="Send dollars"
              variant="ghost"
              onPress={() => router.push("/templates/wallet/send")}
            >
              Send
            </Button>
          </View>
          <View style={styles.flex}>
            <Button
              isDark={wallet.darkMode}
              size="sm"
              accessibilityLabel="Swap dollars"
              variant="ghost"
              onPress={() =>
                router.push({ pathname: "/templates/wallet/(tabs)/swap", params: { from: asset.id } })
              }
            >
              Swap
            </Button>
          </View>
        </View>
      ) : (
        <View style={styles.actions}>
          <View style={styles.flex}>
            <Button
              isDark={wallet.darkMode}
              size="sm"
              accessibilityLabel={`Buy ${asset.name}`}
              variant="filled"
              tint={accent}
              onPress={() =>
                router.push({ pathname: "/templates/wallet/trade", params: { asset: asset.id, side: "buy" } })
              }
            >
              Buy
            </Button>
          </View>
          <View style={styles.flex}>
            <Button
              isDark={wallet.darkMode}
              size="sm"
              accessibilityLabel={`Sell ${asset.name}`}
              variant="ghost"
              onPress={() =>
                router.push({ pathname: "/templates/wallet/trade", params: { asset: asset.id, side: "sell" } })
              }
            >
              Sell
            </Button>
          </View>
          <View style={styles.flex}>
            <Button
              isDark={wallet.darkMode}
              size="sm"
              accessibilityLabel={`Swap ${asset.name}`}
              variant="ghost"
              onPress={() =>
                router.push({ pathname: "/templates/wallet/(tabs)/swap", params: { from: asset.id } })
              }
            >
              Swap
            </Button>
          </View>
        </View>
      )}

      {/* Related activity */}
      <View>
        <SectionTitle>{asset.symbol} activity</SectionTitle>
        {related.length > 0 ? (
          <Ruled>
            {related.slice(0, 5).map((tx) => (
              <TxRow key={tx.id} tx={tx} />
            ))}
          </Ruled>
        ) : (
          <EmptyState
            icon={
              <HugeiconsIcon
                icon={Activity01Icon}
                size={44}
                color={wallet.darkMode ? "#85858b" : "#7b7266"}
              />
            }
            text={`No ${asset.symbol} movements yet — trades will show here`}
          />
        )}
      </View>

      <Button isDark={wallet.darkMode} accessibilityLabel="Back" variant="ghost" onPress={() => router.back()}>
        Back
      </Button>
    </Screen>
  );
}

const styles = StyleSheet.create({
  balanceHero: { gap: 16 },
  balanceHead: { flexDirection: "row", alignItems: "center", gap: 16 },
  flex: { flex: 1 },
  priceRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  actions: { flexDirection: "row", gap: 8 },
});
