import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/Text';
import { TextField } from '@/components/forms/TextField';
import { Button } from '@/components/buttons/Button';
import { colors, radius, spacing } from '@/theme';
import type { DiagnosisAnswer, DiagnosisQuestion } from '@/types';

type Props = {
  question: DiagnosisQuestion;
  value?: DiagnosisAnswer['value'];
  onChange: (value: DiagnosisAnswer['value']) => void;
  onImagePick?: () => void;
};

export function QuestionRenderer({ question, value, onChange, onImagePick }: Props) {
  const [text, setText] = useState(typeof value === 'string' ? value : '');

  if (question.type === 'yes_no') {
    return (
      <View style={styles.wrap}>
        <Prompt question={question} />
        <View style={styles.row}>
          {[true, false].map((opt) => (
            <Pressable
              key={String(opt)}
              onPress={() => onChange(opt)}
              style={[styles.chip, value === opt && styles.chipActive, styles.half]}
            >
              <AppText
                variant="bodyMedium"
                style={{ color: value === opt ? colors.white : colors.text.primary }}
              >
                {opt ? 'Yes' : 'No'}
              </AppText>
            </Pressable>
          ))}
        </View>
      </View>
    );
  }

  if (question.type === 'single' && question.options) {
    return (
      <View style={styles.wrap}>
        <Prompt question={question} />
        {question.options.map((opt) => {
          const active = value === opt.id;
          return (
            <Pressable
              key={opt.id}
              onPress={() => onChange(opt.id)}
              style={[styles.option, active && styles.optionActive]}
            >
              <AppText
                variant="body"
                style={{ color: active ? colors.primary[700] : colors.text.primary }}
              >
                {opt.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    );
  }

  if (question.type === 'multiple' && question.options) {
    const selected = Array.isArray(value) ? value : [];
    return (
      <View style={styles.wrap}>
        <Prompt question={question} />
        {question.options.map((opt) => {
          const active = selected.includes(opt.id);
          return (
            <Pressable
              key={opt.id}
              onPress={() => {
                if (active) onChange(selected.filter((id) => id !== opt.id));
                else onChange([...selected, opt.id]);
              }}
              style={[styles.option, active && styles.optionActive]}
            >
              <View style={styles.optionRow}>
                {active ? (
                  <AppIcon name="check" size={16} color={colors.primary[700]} strokeWidth={2.6} />
                ) : null}
                <AppText
                  variant="body"
                  style={{ color: active ? colors.primary[700] : colors.text.primary }}
                >
                  {opt.label}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
    );
  }

  if (question.type === 'text') {
    return (
      <View style={styles.wrap}>
        <Prompt question={question} />
        <TextField
          placeholder="Type your answer..."
          value={text}
          onChangeText={(t) => {
            setText(t);
            onChange(t);
          }}
          multiline
          style={{ minHeight: 96, textAlignVertical: 'top' }}
        />
      </View>
    );
  }

  if (question.type === 'image') {
    return (
      <View style={styles.wrap}>
        <Prompt question={question} />
        <Button
          title={typeof value === 'string' && value ? 'Photo added — replace' : 'Add photo'}
          variant="outline"
          onPress={onImagePick}
        />
      </View>
    );
  }

  return null;
}

function Prompt({ question }: { question: DiagnosisQuestion }) {
  return (
    <View style={styles.prompt}>
      <AppText variant="h4">{question.prompt}</AppText>
      {question.helperText ? (
        <AppText variant="caption" muted style={{ marginTop: spacing.xs }}>
          {question.helperText}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
  },
  prompt: {
    marginBottom: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  half: {
    flex: 1,
    alignItems: 'center',
  },
  chip: {
    paddingVertical: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border.default,
    backgroundColor: colors.white,
  },
  chipActive: {
    backgroundColor: colors.primary[500],
    borderColor: colors.primary[500],
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  option: {
    padding: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    backgroundColor: colors.white,
    marginBottom: spacing.sm,
  },
  optionActive: {
    borderColor: colors.primary[400],
    backgroundColor: colors.primary[50],
  },
});
