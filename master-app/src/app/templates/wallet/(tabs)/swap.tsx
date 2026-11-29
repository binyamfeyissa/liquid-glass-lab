import React, { useEffect, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Button, colors, Field, IconButton, Input, Select } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import Exchange01Icon from "@hugeicons/core-free-icons/Exchange01Icon";

import { FEE_RATE, useWallet } from "../state";
import { FactRow, Ruled, Screen, SectionTitle, StatusLine, T, accentColor } from "../ui";

export default function SwapScreen() {
  const wallet = useWallet();
  const accent = accentColor(wallet.backdrop);
  const params = useLocalSearchParams<{ from?: string }>();

  const [fromId, setFromId] = useState<string>("btc");
  const [toId, setToId] = useState<string>("eth");
  const [amountText, setAmountText] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [doneLabel, setDoneLabel] = useState<string | null>(null);

  // Arriving from an asset page ("Swap" button) pre-selects the source.
  useEffect(() => {
    if (params.from && wallet.assets.some((a) => a.id === params.from)) {
      setFromId(params.from);
      if (params.from === toId) setToId(params.from === "eth" ? "btc" : "eth");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.from]);

  const from = wallet.assetById(fromId);
  const to = wallet.assetById(toId);
  const fromBalance = wallet.balanceOf(fromId);

  const amount = useMemo(() => Number(amountText.replace(/[^0-9.]/g, "")), [amountText]);
  const fromUSD = amount * from.priceUSD;
  const feeUSD = fromUSD * FEE_RATE;
  const receiveQty = fromUSD > 0 ? (fromUSD - feeUSD) / to.priceUSD : 0;
  const rate = from.priceUSD / to.priceUSD;

  const options = wallet.assets.map((a) => ({
    value: a.id,
    label: `${a.symbol} — ${a.name}`,
  }));

  const flip = () => {
    setFromId(toId);
    setToId(fromId);
    setDoneLabel(null);
  };

  const validate = (): boolean => {
    if (fromId === toId) {
      setError("Pick two different assets");
      return false;
    }
    if (!amountText.trim() || Number.isNaN(amount) || amount <= 0) {
      setError(`Enter an amount of ${from.symbol} above 0`);
      return false;
    }
    if (amount > fromBalance) {
      setError(`That's more than your ${from.symbol} balance (${wallet.fmtQty(fromId, fromBalance)})`);
      return false;
    }
    setError(undefined);
    return true;
  };

  return (
    <Screen belowTabBar title="Swap" subtitle="One asset for another, at simulated rates">
      {doneLabel ? (
        <View style={styles.doneHero}>
          <T variant="heading">Swap complete</T>
          <T variant="body" muted>
            {doneLabel}
          </T>
          <StatusLine tone="success">Confirmed</StatusLine>
        </View>
      ) : null}

      <View>
        <SectionTitle>From</SectionTitle>
        <Ruled>
          <View style={styles.pickerBody}>
            <Select
              value={fromId}
              onValueChange={(v) => {
                setFromId(v);
                setDoneLabel(null);
              }}
              options={options}
              accessibilityLabel="Asset to swap from"
              isDark={wallet.darkMode}
            />
            <T variant="caption" muted>
              Balance {wallet.fmtQty(fromId, fromBalance)} · {wallet.fmt(wallet.valueUSDOf(fromId))}
            </T>
          </View>
        </Ruled>
      </View>

      <View style={styles.flipRow}>
        <IconButton
          accessibilityLabel="Flip swap direction"
          onPress={flip}
          isDark={wallet.darkMode}
          icon={<HugeiconsIcon icon={Exchange01Icon} size={20} color={wallet.darkMode ? colors.dark.foreground : colors.light.foreground} />}
        />
      </View>

      <View>
        <SectionTitle>To</SectionTitle>
        <Ruled>
          <View style={styles.pickerBody}>
            <Select
              value={toId}
              onValueChange={(v) => {
                setToId(v);
                setDoneLabel(null);
              }}
              options={options}
              accessibilityLabel="Asset to swap into"
              isDark={wallet.darkMode}
            />
            <T variant="caption" muted>
              Balance {wallet.fmtQty(toId, wallet.balanceOf(toId))}
            </T>
          </View>
        </Ruled>
      </View>

      <Field label={`Amount (${from.symbol})`} error={error} isDark={wallet.darkMode}>
        <Input
          value={amountText}
          onChangeText={setAmountText}
          placeholder="0.00"
          keyboardType="numeric"
          accessibilityLabel={`Amount of ${from.symbol} to swap`}
          invalid={!!error}
          isDark={wallet.darkMode}
        />
      </Field>

      <View>
        <SectionTitle>Conversion</SectionTitle>
        <Ruled>
          <FactRow label="Rate" value={`1 ${from.symbol} ≈ ${rate.toLocaleString("en-US", { maximumFractionDigits: 6 })} ${to.symbol}`} />
          <FactRow label="Value" value={wallet.fmt(fromUSD)} />
          <FactRow label="Fee (0.5%)" value={wallet.fmt(feeUSD)} />
          <FactRow
            label="You receive"
            value={amount > 0 ? wallet.fmtQty(toId, receiveQty) : "—"}
          />
        </Ruled>
      </View>

      <Button
        isDark={wallet.darkMode}
        accessibilityLabel="Confirm swap"
        variant="filled"
        tint={accent}
        onPress={() => {
          if (!validate()) return;
          const summary = `${wallet.fmtQty(fromId, amount)} → ${wallet.fmtQty(toId, receiveQty)}`;
          wallet.swap(fromId, toId, amount);
          setDoneLabel(summary);
          setAmountText("");
        }}
      >{`Swap ${from.symbol} → ${to.symbol}`}</Button>
      <T variant="caption" muted style={styles.note}>
        Simulated rates — no real exchange is involved
      </T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pickerBody: { padding: 16, gap: 8 },
  flipRow: { flexDirection: "row", justifyContent: "center", marginVertical: -8 },
  doneHero: { gap: 8 },
  note: { textAlign: "center" },
});
