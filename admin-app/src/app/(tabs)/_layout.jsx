import { Pressable, Text, View } from 'react-native';
import { Tabs } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { C, F } from '../../theme';

function LogoutButton() {
  return (
    <Pressable
      onPress={() => supabase.auth.signOut()}
      accessibilityLabel='Log out'
      style={{ marginRight: 14, flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 2, borderColor: C.black, backgroundColor: C.orange, paddingHorizontal: 10, paddingVertical: 5 }}
    >
      <Feather name='log-out' size={14} color={C.black} />
      <Text style={{ fontFamily: F.bold, fontSize: 12, color: C.black }}>Logout</Text>
    </Pressable>
  );
}

function HeaderTitle({ children }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
      <Text style={{ fontFamily: F.display, fontSize: 20, color: C.yellow }}>{children}</Text>
      <Text style={{ fontFamily: F.display, fontSize: 20, color: C.orange }}>.</Text>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: C.navy, borderBottomWidth: 3, borderBottomColor: C.black },
        headerShadowVisible: false,
        headerTitle: (p) => <HeaderTitle {...p} />,
        headerRight: () => <LogoutButton />,
        tabBarStyle: { backgroundColor: C.navy, borderTopWidth: 3, borderTopColor: C.black, height: 64, paddingTop: 6 },
        tabBarActiveTintColor: C.yellow,
        tabBarInactiveTintColor: 'rgba(255,255,255,0.6)',
        tabBarLabelStyle: { fontFamily: F.semi, fontSize: 12 },
        sceneStyle: { backgroundColor: C.cyan },
      }}
    >
      <Tabs.Screen
        name='index'
        options={{ title: 'Projects', tabBarIcon: ({ color, size }) => <Feather name='grid' color={color} size={size} /> }}
      />
      <Tabs.Screen
        name='messages'
        options={{ title: 'Messages', tabBarIcon: ({ color, size }) => <Feather name='mail' color={color} size={size} /> }}
      />
      <Tabs.Screen
        name='resume'
        options={{ title: 'Resume', tabBarIcon: ({ color, size }) => <Feather name='file-text' color={color} size={size} /> }}
      />
    </Tabs>
  );
}
