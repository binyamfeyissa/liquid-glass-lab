import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Badge, Button, Select, Slider } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import Bathtub01Icon from "@hugeicons/core-free-icons/Bathtub01Icon";
import BedDoubleIcon from "@hugeicons/core-free-icons/BedDoubleIcon";
import RulerIcon from "@hugeicons/core-free-icons/RulerIcon";
import Tick01Icon from "@hugeicons/core-free-icons/Tick01Icon";

import {
  MORTGAGE_RATE,
  agentOf,
  money,
  moneyExact,
  monthlyPayment,
  propertyById,
} from "../data";
import { useHomes } from "../state";
import {
  AgentLine,
  EmptyState,
  FactRow,
  Figure,
  Panel,
  PropertyVisual,
  Ruled,
  SaveButton,
  SectionTitle,
  StackHeader,
  T,
  accentColor,
  SERIF,
} from "../ui";
import { colors as glaciaColors } from "glacia-native";

const YEAR_OPTIONS = [10, 15, 20, 25, 30].map((y) => ({
  label: `${y} years`,
  value: String(y),
}));

export default function PropertyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { backdrop, darkMode } = useHomes();
  const { width } = useWindowDimensions();
  const property = propertyById(id ?? "");

  const [depositPct, setDepositPct] = useState(20);
  const [years, setYears] = useState("25");

  const monthly = useMemo(
    () => (property ? monthlyPayment(property.price, depositPct, Number(years)) : 0),
    [property, depositPct, years],
  );

  if (!property) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <StackHeader title="Home not found" />
        <EmptyState
          title="This home is no longer listed"
          hint="It may have been sold — browse the latest homes instead"
        />
        <Button
          variant="filled"
          accessibilityLabel="Back to home"
          isDark={darkMode}
          tint={accentColor(backdrop)}
          onPress={() => router.replace("/templates/homes")}
        >
          Back to home
        </Button>
      </ScrollView>
    );
  }

  const agent = agentOf(property);
  const depositAmount = (property.price * depositPct) / 100;
  const muted = glaciaColors[darkMode ? "dark" : "light"].muted;
  // Gallery slides span the full content width (screen minus the 24pt
  // page margins), so the photograph — not a card — is the hero.
  const slideWidth = width - 48;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <StackHeader
        title={property.title}
        subtitle={`${property.address} · ${property.area}`}
        titleStyle={{ fontFamily: SERIF }}
      />

      {/* Gallery — three views of the same home, full-bleed slides */}
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.gallery}
      >
        {[0, 1, 2].map((variant) => (
          <View key={variant} style={[styles.gallerySlide, { width: slideWidth }]}>
            <PropertyVisual property={property} height={260} variant={variant} radius={16} image={property.image} />
            <View style={styles.galleryTag}>
              <Badge tone="muted" isDark={darkMode}>
                {variant === 0 ? "Front" : variant === 1 ? "Golden hour" : "Evening"}
              </Badge>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Price row */}
      <View style={styles.priceRow}>
        <View style={styles.priceText}>
          <Figure variant="title">{money(property.price)}</Figure>
          <View style={styles.badgeRow}>
            <Badge tone="muted" isDark={darkMode}>
              {property.status}
            </Badge>
            {property.newBuild ? (
              <Badge tone="muted" isDark={darkMode}>
                New build
              </Badge>
            ) : null}
          </View>
        </View>
        <SaveButton propertyId={property.id} large />
      </View>

      {/* Facts — a ledger, not a grid in a card */}
      <View>
        <SectionTitle>Facts</SectionTitle>
        <Ruled>
          <FactRow
            label="Bedrooms"
            value={String(property.beds)}
            figure
            icon={<HugeiconsIcon icon={BedDoubleIcon} size={16} color={muted} />}
          />
          <FactRow
            label="Bathrooms"
            value={String(property.baths)}
            figure
            icon={<HugeiconsIcon icon={Bathtub01Icon} size={16} color={muted} />}
          />
          <FactRow
            label="Floor area"
            value={`${property.sqft.toLocaleString()} sq ft`}
            figure
            icon={<HugeiconsIcon icon={RulerIcon} size={16} color={muted} />}
          />
          <FactRow label="Type" value={property.type} />
          <FactRow label="Tenure" value={property.tenure} />
          <FactRow
            label="Price per sq ft"
            value={money(Math.round(property.price / property.sqft))}
            figure
          />
        </Ruled>
      </View>

      {/* Description + features — open text, ruled feature list */}
      <View>
        <SectionTitle>About this home</SectionTitle>
        <T variant="body">{property.description}</T>
        <View style={styles.featureList}>
          <Ruled>
            {property.features.map((f) => (
              <View key={f} style={styles.featureRow}>
                <HugeiconsIcon icon={Tick01Icon} size={16} color={accentColor(backdrop)} />
                <T variant="body" style={styles.featureText}>
                  {f}
                </T>
              </View>
            ))}
          </Ruled>
        </View>
      </View>

      {/* Mortgage calculator — flat panel, never glass */}
      <View>
        <SectionTitle>Mortgage calculator</SectionTitle>
        <Panel>
          <View style={styles.calcRow}>
            <T variant="body">Deposit</T>
            <Figure variant="body">
              {depositPct}% · {money(depositAmount)}
            </Figure>
          </View>
          <Slider
            value={depositPct}
            onValueChange={setDepositPct}
            min={5}
            max={60}
            step={1}
            accessibilityLabel="Deposit percentage"
            isDark={darkMode}
          />
          <View style={styles.calcRow}>
            <T variant="body">Term</T>
            <View style={styles.yearsSelect}>
              <Select
                value={years}
                onValueChange={setYears}
                options={YEAR_OPTIONS}
                accessibilityLabel="Mortgage term"
                isDark={darkMode}
              />
            </View>
          </View>
          <View style={styles.calcResult}>
            <View style={styles.calcResultText}>
              <T variant="caption" muted>
                Monthly payment
              </T>
              <T variant="caption" muted>
                at {MORTGAGE_RATE}% fixed, borrowing {money(property.price - depositAmount)}
              </T>
            </View>
            <Figure variant="title">{moneyExact(monthly)}</Figure>
          </View>
          <T variant="caption" muted style={styles.hint}>
            Illustrative only — not a mortgage offer. Your agent can introduce
            a broker.
          </T>
        </Panel>
      </View>

      {/* Agent — open row, no card */}
      <View>
        <SectionTitle>Listed by</SectionTitle>
        <Ruled>
          <AgentLine property={property} />
          <View style={styles.agentPhone}>
            <T variant="body" muted>
              Call {agent.name.split(" ")[0]} on {agent.phone}
            </T>
          </View>
        </Ruled>
      </View>

      <Button
        variant="filled"
        size="lg"
        accessibilityLabel={`Book a viewing of ${property.title}`}
        isDark={darkMode}
        tint={accentColor(backdrop)}
        onPress={() => router.push(`/templates/homes/viewing/${property.id}`)}
      >
        Book a viewing
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 112,
    paddingBottom: 36,
    gap: 20,
  },
  gallery: {
    gap: 12,
  },
  gallerySlide: {
  },
  galleryTag: {
    position: "absolute",
    bottom: 8,
    left: 8,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  priceText: {
    flex: 1,
    gap: 8,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 8,
  },
  featureList: {
    marginTop: 16,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    gap: 10,
  },
  featureText: {
    flex: 1,
  },
  calcRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginVertical: 8,
  },
  yearsSelect: {
    width: 150,
  },
  calcResult: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
    paddingTop: 12,
  },
  calcResultText: {
    flex: 1,
    gap: 2,
  },
  hint: {
    marginTop: 8,
  },
  agentPhone: {
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
});
