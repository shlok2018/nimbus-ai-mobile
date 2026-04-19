import { Tabs } from 'expo-router';
import { View, Text } from 'react-native';

function TabIcon({ icon, label, focused }: { icon: string; label: string; focused: boolean }) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', paddingTop: 4 }}>
      <Text style={{ fontSize: 20 }}>{icon}</Text>
      <Text style={{ fontSize: 10, color: focused ? '#ff8c42' : '#4a5568', marginTop: 2, fontWeight: focused ? '700' : '400' }}>
        {label}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0c0e17',
          borderTopColor: '#1a1f35',
          borderTopWidth: 1,
          height: 80,
          paddingBottom: 10,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon icon="📊" label="Dashboard" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="resources"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon icon="🖥" label="Resources" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="ai"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon icon="🤖" label="AI Chat" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="actions"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon icon="⚡" label="Actions" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="costs"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon icon="💰" label="Costs" focused={focused} />,
        }}
      />
    </Tabs>
  );
}
