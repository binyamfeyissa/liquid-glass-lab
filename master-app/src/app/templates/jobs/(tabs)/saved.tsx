import React from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button, colors } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import Bookmark01Icon from "@hugeicons/core-free-icons/Bookmark01Icon";

import { useJobs } from "../state";
import { EmptyMark, JobCard, Ruled, Screen, T, chromeColors } from "../ui";

export default function SavedScreen() {
  const jobs = useJobs();
  const chrome = chromeColors(jobs.backdrop);
  const savedJobs = jobs.savedIds
    .map((id) => jobs.jobById(id))
    .filter((j): j is NonNullable<typeof j> => !!j);

  return (
    <Screen belowTabBar
      title="Saved"
      subtitle="Jobs you bookmarked for a closer look"
    >
      {savedJobs.length === 0 ? (
        <View style={styles.empty}>
          <EmptyMark>
            <HugeiconsIcon
              icon={Bookmark01Icon}
              size={28}
              color={colors[jobs.darkMode ? "dark" : "light"].muted}
            />
          </EmptyMark>
          <T variant="heading">Nothing saved yet</T>
          <T variant="body" muted style={styles.emptyText}>
            Save a job from any listing and it will wait for you here
          </T>
          <Button
            isDark={jobs.darkMode}
            accessibilityLabel="Find jobs to save"
            variant="filled"
            tint={chrome.accent}
            onPress={() => router.push("/templates/jobs/(tabs)")}
          >
            Find jobs
          </Button>
        </View>
      ) : (
        <Ruled>
          {savedJobs.map((job) => {
            const applied = !!jobs.applicationFor(job.id);
            return (
              <View key={job.id}>
                <JobCard job={job} />
                <View style={styles.actions}>
                  <Button
                    isDark={jobs.darkMode}
                    accessibilityLabel={`Remove ${job.title} from saved`}
                    variant="glass"
                    size="sm"
                    onPress={() => jobs.toggleSaved(job.id)}
                    style={styles.action}
                  >
                    Remove
                  </Button>
                  <Button
                    isDark={jobs.darkMode}
                    accessibilityLabel={
                      applied ? `View application for ${job.title}` : `Apply to ${job.title}`
                    }
                    variant="filled"
                    tint={chrome.accent}
                    size="sm"
                    onPress={() =>
                      applied
                        ? router.push(`/templates/jobs/application/${jobs.applicationFor(job.id)!.id}`)
                        : router.push(`/templates/jobs/apply/${job.id}`)
                    }
                    style={styles.action}
                  >
                    {applied ? "View application" : "Apply now"}
                  </Button>
                </View>
              </View>
            );
          })}
        </Ruled>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 12,
    paddingBottom: 16,
  },
  action: { flex: 1 },
  empty: {
    alignItems: "center",
    gap: 12,
    paddingVertical: 32,
  },
  emptyText: { textAlign: "center" },
});
