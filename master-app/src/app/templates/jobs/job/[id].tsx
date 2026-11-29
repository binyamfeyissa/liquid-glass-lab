import React from "react";
import { StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button, Chip } from "glacia-native";

import { useJobs } from "../state";
import {
  CompanyTile,
  Figure,
  MatchScore,
  Ruled,
  Screen,
  SectionTitle,
  T,
  chromeColors,
} from "../ui";
import { postedLabel, salaryLabel } from "../data";

export default function JobDetailScreen() {
  const jobs = useJobs();
  const chrome = chromeColors(jobs.backdrop);
  const { id } = useLocalSearchParams<{ id: string }>();
  const job = id ? jobs.jobById(id) : undefined;

  if (!job) {
    return (
      <Screen title="Job not found" subtitle="This posting may have been filled or removed">
        <Button
          isDark={jobs.darkMode}
          accessibilityLabel="Back to jobs"
          variant="filled"
          tint={chrome.accent}
          onPress={() => router.replace("/templates/jobs/(tabs)")}
        >
          Back to jobs
        </Button>
      </Screen>
    );
  }

  const application = jobs.applicationFor(job.id);
  const saved = jobs.isSaved(job.id);

  return (
    <Screen title={job.title} subtitle={`${job.company} · ${job.location}`}>
      {/* Header — open hero: company, then the salary as the figure */}
      <View style={styles.hero}>
        <View style={styles.headerRow}>
          <CompanyTile company={job.company} size={58} />
          <View style={styles.headerText}>
            <T variant="heading">{job.company}</T>
            <T variant="body" muted>
              {job.location}
            </T>
            <T variant="caption" muted>
              {postedLabel(job)} · {job.applicants} applicants
            </T>
          </View>
        </View>
        <Figure variant="title">
          {salaryLabel(job)}
          <Figure variant="body" muted>
            {" "}
            / year
          </Figure>
        </Figure>
        <View style={styles.metaRow}>
          <T variant="caption" muted>
            {job.type} · {job.mode} · {job.category}
          </T>
          <MatchScore job={job} />
        </View>
      </View>

      {/* About */}
      <View>
        <SectionTitle>About the role</SectionTitle>
        <T variant="body">{job.about}</T>
      </View>

      {/* Responsibilities */}
      <View>
        <SectionTitle>What you'll do</SectionTitle>
        <Ruled>
          {job.responsibilities.map((item) => (
            <View key={item} style={styles.bulletRow}>
              <View style={[styles.bulletDot, { backgroundColor: chrome.accent }]} />
              <T variant="body" style={styles.bulletText}>
                {item}
              </T>
            </View>
          ))}
        </Ruled>
      </View>

      {/* Requirements */}
      <View>
        <SectionTitle>What you'll bring</SectionTitle>
        <Ruled>
          {job.requirements.map((item) => (
            <View key={item} style={styles.bulletRow}>
              <View style={[styles.bulletDot, { backgroundColor: chrome.accent }]} />
              <T variant="body" style={styles.bulletText}>
                {item}
              </T>
            </View>
          ))}
        </Ruled>
      </View>

      {/* Skills */}
      <View>
        <SectionTitle>Skills for this role</SectionTitle>
        <View style={styles.skillWrap}>
          {job.skills.map((skill) => {
            const mine = jobs.profile.skills.some(
              (s) => s.toLowerCase() === skill.toLowerCase(),
            );
            return (
              <Chip
                key={skill}
                label={skill}
                selected={mine}
                onPress={() => (mine ? jobs.removeSkill(skill) : jobs.addSkill(skill))}
                isDark={jobs.darkMode}
              />
            );
          })}
        </View>
        <T variant="caption" muted style={styles.skillNote}>
          Filled skills are on your profile — tap one to add or remove it
        </T>
      </View>

      {/* Actions */}
      {application ? (
        <Button
          isDark={jobs.darkMode}
          accessibilityLabel="View your application"
          variant="filled"
          tint={chrome.accent}
          onPress={() => router.push(`/templates/jobs/application/${application.id}`)}
        >
          Applied · View application
        </Button>
      ) : (
        <Button
          isDark={jobs.darkMode}
          accessibilityLabel={`Apply to ${job.title}`}
          variant="filled"
          tint={chrome.accent}
          onPress={() => router.push(`/templates/jobs/apply/${job.id}`)}
        >
          Apply now
        </Button>
      )}
      <Button
        isDark={jobs.darkMode}
        accessibilityLabel={saved ? "Remove from saved" : "Save this job"}
        variant="glass"
        onPress={() => jobs.toggleSaved(job.id)}
      >
        {saved ? "Saved — tap to remove" : "Save for later"}
      </Button>
      <Button
        isDark={jobs.darkMode}
        accessibilityLabel="Back"
        variant="ghost"
        onPress={() => router.back()}
      >
        Back
      </Button>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  headerText: { flex: 1, gap: 4 },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  bulletRow: {
    flexDirection: "row",
    gap: 12,
    paddingVertical: 12,
    alignItems: "flex-start",
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
    flexShrink: 0,
  },
  bulletText: { flex: 1 },
  skillWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  skillNote: {
    marginTop: 12,
    marginLeft: 4,
  },
});
