import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';

function getIconColor(color: unknown): string {
  return typeof color === 'string' ? color : '#3b82f6';
}

export default function TabLayout() {
  const { t } = useTranslation();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#3b82f6',
        tabBarInactiveTintColor: 'gray',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.orders'),
          tabBarLabel: ({ color }) => (
            <Text
              numberOfLines={2}
              style={{ color, fontSize: 10, lineHeight: 13, textAlign: 'center' }}
            >
              {t('tabs.orders')}
            </Text>
          ),
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="list-outline"
              size={size}
              color={getIconColor(color)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="customers"
        options={{
          title: t('tabs.customers'),
          tabBarLabel: ({ color }) => (
            <Text
              numberOfLines={2}
              style={{ color, fontSize: 10, lineHeight: 13, textAlign: 'center' }}
            >
              {t('tabs.customers')}
            </Text>
          ),
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="people-outline"
              size={size}
              color={getIconColor(color)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="new-order"
        options={{
          title: t('tabs.newOrder'),
          tabBarLabel: ({ color }) => (
            <Text
              numberOfLines={2}
              style={{ color, fontSize: 10, lineHeight: 13, textAlign: 'center' }}
            >
              {t('tabs.newOrder')}
            </Text>
          ),
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="add-circle-outline"
              size={size}
              color={getIconColor(color)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('tabs.settings'),
          tabBarLabel: ({ color }) => (
            <Text
              numberOfLines={2}
              style={{ color, fontSize: 10, lineHeight: 13, textAlign: 'center' }}
            >
              {t('tabs.settings')}
            </Text>
          ),
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="settings-outline"
              size={size}
              color={getIconColor(color)}
            />
          ),
        }}
      />
    </Tabs>
  );
}
