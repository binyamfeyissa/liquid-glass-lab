import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Chip, Input } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import Search01Icon from "@hugeicons/core-free-icons/Search01Icon";

import type { TxType } from "../state";
import { useWallet } from "../state";
import { EmptyState, Ruled, Screen, SectionTitle, T, TxRow } from "../ui";

type Filter = "All" | TxType;

const FILTERS: { key: Filter; label: string }[] = [
  { key: "All", label: "All" },
  { key: "buy", label: "Buys" },
  { key: "sell", label: "Sells" },
  { key: "swap", label: "Swaps" },
  { key: "send", label: "Sent" },
  { key: "receive", label: "Received" },
  { key: "topup", label: "Top-ups" },
  { key: "payment", label: "Payments" },
];

export default function ActivityScreen() {
  const wallet = useWallet();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return wallet.transactions.filter((tx) => {
      if (filter !== "All" && tx.type !== filter) return false;
      if (!q) return true;
      return (
        tx.title.toLowerCase().includes(q) ||
        tx.detail.toLowerCase().includes(q) ||
        tx.amountLabel.toLowerCase().includes(q)
      );
    });
  }, [wallet.transactions, query, filter]);

  return (
    <Screen belowTabBar title="Activity" subtitle="All movements across your assets">
      <Input
        value={query}
        onChangeText={setQuery}
        placeholder="Search trades, people, assets…"
        accessibilityLabel="Search activity"
        isDark={wallet.darkMode}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        {FILTERS.map((f) => (
          <Chip
            key={f.key}
            label={f.label}
            selected={filter === f.key}
            onSelectedChange={(selected) => {
              if (selected) setFilter(f.key);
            }}
            isDark={wallet.darkMode}
          />
        ))}
      </ScrollView>

      <View>
        <SectionTitle>
          {results.length} {results.length === 1 ? "movement" : "movements"}
        </SectionTitle>
        {results.length === 0 ? (
          <EmptyState
            icon={
              <HugeiconsIcon
                icon={Search01Icon}
                size={44}
                color={wallet.darkMode ? "#85858b" : "#7b7266"}
              />
            }
            text="Nothing matches — try a different search or filter"
          />
        ) : (
          <Ruled>
            {results.map((tx) => (
              <TxRow key={tx.id} tx={tx} />
            ))}
          </Ruled>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { gap: 8, paddingVertical: 4 },
});
