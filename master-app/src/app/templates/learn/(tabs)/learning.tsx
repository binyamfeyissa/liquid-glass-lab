import React from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { colors, Badge, Button } from "glacia-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import Award01Icon from "@hugeicons/core-free-icons/Award01Icon";

import { useLearn } from "../state";
import { QUIZ_COURSE_ID, findCourse } from "../data";
import {
  CourseCard,
  Figure,
  NavRow,
  Ruled,
  Screen,
  SectionTitle,
  Serif,
  T,
  accentColor,
  initialsOfTitle,
  plateColor,
} from "../ui";

export default function LearningScreen() {
  const learn = useLearn();
  const inProgress = learn.enrolledCourses.filter(
    (c) => !learn.isCourseComplete(c),
  );
  const completedCourses = learn.enrolledCourses.filter((c) =>
    learn.isCourseComplete(c),
  );
  const quiz = learn.quizResults[QUIZ_COURSE_ID];
  const quizCourse = findCourse(QUIZ_COURSE_ID);
  const hasCertificates =
    completedCourses.length > 0 || (quiz && quiz.passed && quizCourse);

  return (
    <Screen belowTabBar
      title="My Learning"
      subtitle="Everything you are enrolled in, with progress from the lessons you finish"
    >
      <View>
        <SectionTitle>In progress</SectionTitle>
        {inProgress.length > 0 ? (
          <View style={styles.list}>
            {inProgress.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onPress={() => router.push(`/templates/learn/course/${course.id}`)}
              />
            ))}
          </View>
        ) : (
          <View style={styles.empty}>
            <T variant="body" muted style={styles.emptyText}>
              {learn.enrolledCourses.length === 0
                ? "You are not enrolled in anything yet"
                : "Nothing in progress — every enrolled course is finished"}
            </T>
            <Button
              isDark={learn.darkMode}
              accessibilityLabel="Browse courses in Discover"
              variant="filled"
              tint={accentColor(learn.backdrop)}
              onPress={() => router.push("/templates/learn/(tabs)/discover")}
              style={styles.browseButton}
            >
              Browse courses
            </Button>
          </View>
        )}
      </View>

      <View>
        <SectionTitle>Certificates</SectionTitle>
        {hasCertificates ? (
          <Ruled>
            {completedCourses.map((course) => (
              <View key={course.id} style={styles.certRow}>
                <View
                  style={[
                    styles.certPlate,
                    { backgroundColor: plateColor(course, learn.backdrop) },
                  ]}
                >
                  <Serif
                    variant="label"
                    style={{
                      color: learn.backdrop === "light" ? "#1f1b16" : "#f7f4ee",
                    }}
                  >
                    {initialsOfTitle(course.title)}
                  </Serif>
                </View>
                <View style={styles.certText}>
                  <Serif variant="body">{course.title}</Serif>
                  <T variant="caption" muted>
                    Course certificate · all lessons completed
                  </T>
                </View>
                <Badge tone="muted" isDark={learn.darkMode}>
                  Earned
                </Badge>
              </View>
            ))}
            {quiz && quiz.passed && quizCourse ? (
              <View style={styles.certRow}>
                <View
                  style={[
                    styles.certPlate,
                    { backgroundColor: plateColor(quizCourse, learn.backdrop) },
                  ]}
                >
                  <Serif
                    variant="label"
                    style={{
                      color: learn.backdrop === "light" ? "#1f1b16" : "#f7f4ee",
                    }}
                  >
                    {initialsOfTitle(quizCourse.title)}
                  </Serif>
                </View>
                <View style={styles.certText}>
                  <Serif variant="body">{quizCourse.title} — Quiz</Serif>
                  <T variant="caption" muted>
                    Passed with{" "}
                    <Figure variant="caption" muted>
                      {quiz.correct}
                    </Figure>{" "}
                    of{" "}
                    <Figure variant="caption" muted>
                      {quiz.total}
                    </Figure>{" "}
                    (
                    <Figure variant="caption" muted>
                      {quiz.percent}%
                    </Figure>
                    )
                  </T>
                </View>
                <Badge tone="muted" isDark={learn.darkMode}>
                  Earned
                </Badge>
              </View>
            ) : null}
          </Ruled>
        ) : (
          <View style={styles.empty}>
            <View style={styles.emptyMark}>
              <HugeiconsIcon
                icon={Award01Icon}
                size={26}
                color={learn.darkMode ? colors.dark.muted : colors.light.muted}
              />
            </View>
            <T variant="body" muted style={styles.emptyText}>
              No certificates yet. Finish every lesson in a course — or pass
              the Liquid Glass quiz with{" "}
              <Figure>80%</Figure> or more — and your certificates will
              appear here
            </T>
            {quizCourse ? (
              <Button
                isDark={learn.darkMode}
                accessibilityLabel="Take the Liquid Glass quiz"
                variant="filled"
                tint={accentColor(learn.backdrop)}
                onPress={() => router.push(`/templates/learn/quiz/${quizCourse.id}`)}
                style={styles.browseButton}
              >
                Take the Liquid Glass quiz
              </Button>
            ) : null}
          </View>
        )}
      </View>

      {quiz && !quiz.passed ? (
        <View>
          <SectionTitle>Quiz attempts</SectionTitle>
          <Ruled>
            <NavRow
              title={`${quizCourse?.title ?? "Course"} quiz`}
              description={`Last attempt: ${quiz.correct} of ${quiz.total} (${quiz.percent}%) — 80% needed to pass`}
              detail="Retake"
              onPress={() => router.push(`/templates/learn/quiz/${QUIZ_COURSE_ID}`)}
            />
          </Ruled>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: 28 },
  browseButton: { marginTop: 16, alignSelf: "flex-start" },
  empty: {
    alignItems: "center",
    paddingVertical: 8,
    gap: 16,
  },
  emptyText: { textAlign: "center", lineHeight: 24 },
  emptyMark: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(127,127,127,0.18)",
  },
  certRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 12,
  },
  certPlate: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  certText: { flex: 1 },
});
