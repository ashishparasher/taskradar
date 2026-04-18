import React from 'react';
import { Tabs } from 'expo-router';
import { Map, List, PlusCircle, User } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useColorScheme } from 'react-native';

export default function TabsLayout() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const activeColor = colorScheme === 'dark' ? '#f97316' : '#f97316';

  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: activeColor }}>
      <Tabs.Screen
        name="map"
        options={{
          title: t('map'),
          tabBarIcon: ({ color }) => <Map color={color} size={24} />,
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: t('feed'),
          tabBarIcon: ({ color }) => <List color={color} size={24} />,
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: t('create'),
          tabBarIcon: ({ color }) => <PlusCircle color={color} size={24} />,
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('profile'),
          tabBarIcon: ({ color }) => <User color={color} size={24} />,
          headerShown: false,
        }}
      />
    </Tabs>
  );
}
