import { Tabs } from 'expo-router';
import { Text as RNText } from 'react-native'; // RENOMEAR IMPORT
import { colors } from '../../constants/colors';

export default function AdminLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color }) => <RNText style={{ fontSize: 24 }}>📊</RNText>,
        }}
      />
      <Tabs.Screen
        name="imoveis"
        options={{
          title: 'Imóveis',
          tabBarIcon: ({ color }) => <RNText style={{ fontSize: 24 }}>🏠</RNText>,
        }}
      />
      <Tabs.Screen
        name="corretores"
        options={{
          title: 'Corretores',
          tabBarIcon: ({ color }) => <RNText style={{ fontSize: 24 }}>👥</RNText>,
        }}
      />
      <Tabs.Screen
        name="adicionar-corretor"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="adicionar-imovel"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="editar-imovel"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}