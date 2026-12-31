import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppLanguage } from '../lib/i18n';

interface LanguageOptionsProps {
  selectedLanguage: AppLanguage;
  disabled?: boolean;
  onSelect: (language: AppLanguage) => void;
}

const options: { language: AppLanguage; key: 'english' | 'malayalam' }[] = [
  { language: 'en', key: 'english' },
  { language: 'ml', key: 'malayalam' },
];

export default function LanguageOptions({
  selectedLanguage,
  disabled = false,
  onSelect,
}: LanguageOptionsProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.options}>
      {options.map(({ language, key }) => {
        const selected = selectedLanguage === language;
        const label = t(`language.${key}`);

        return (
          <Pressable
            key={language}
            accessibilityRole="radio"
            accessibilityLabel={label}
            accessibilityState={{ selected, disabled }}
            disabled={disabled}
            onPress={() => onSelect(language)}
            style={[
              styles.option,
              selected && styles.selectedOption,
              disabled && styles.disabledOption,
            ]}
          >
            <Text
              numberOfLines={2}
              style={[styles.label, selected && styles.selectedLabel]}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  option: {
    flex: 1,
    flexBasis: '45%',
    minHeight: 56,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    backgroundColor: '#fff',
  },
  selectedOption: {
    borderColor: '#3b82f6',
    backgroundColor: '#eff6ff',
  },
  disabledOption: {
    opacity: 0.6,
  },
  label: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  selectedLabel: {
    color: '#1d4ed8',
  },
});
