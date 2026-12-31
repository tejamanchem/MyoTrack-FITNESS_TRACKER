import React, { useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { Calendar, Dna, Home, Users, Utensils } from 'lucide-react-native';
import { LoginScreen, OnboardingScreen, RegisterScreen } from '../features/auth/AuthScreens';
import { DietProgressScreen } from '../features/diet/DietProgressScreen';
import { GroupsScreen } from '../features/groups/GroupsScreen';
import { HomeScreen } from '../features/home/HomeScreen';
import { LearnScreen } from '../features/learn/LearnScreen';
import { ScheduleScreen } from '../features/schedule/ScheduleScreen';
import { useAuthStore } from '../store/useAuthStore';
import { colors, fonts } from '../theme/tokens';

const Tab = createBottomTabNavigator();

const NavTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.bg,
    card: '#0F1319',
    border: colors.border,
    text: colors.text,
    primary: colors.lime,
  },
};

export function RootNavigator() {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [dietInitial, setDietInitial] = useState<'nutrition' | 'progress'>('nutrition');

  if (!accessToken || !user) {
    return authMode === 'login' ? (
      <LoginScreen onGoRegister={() => setAuthMode('register')} />
    ) : (
      <RegisterScreen onGoLogin={() => setAuthMode('login')} />
    );
  }

  if (!user.onboardedAt) {
    return <OnboardingScreen />;
  }

  return (
    <NavigationContainer theme={NavTheme}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#0F1319',
            borderTopColor: colors.border,
            height: 68,
            paddingBottom: 8,
            paddingTop: 6,
          },
          tabBarActiveTintColor: colors.lime,
          tabBarInactiveTintColor: colors.dim,
          tabBarLabelStyle: { fontFamily: fonts.semiBold, fontSize: 10.5 },
        }}
      >
        <Tab.Screen
          name="Home"
          options={{ tabBarIcon: ({ color, size }) => <Home color={color} size={size} /> }}
        >
          {({ navigation }) => (
            <HomeScreen
              onOpenProgress={() => {
                setDietInitial('progress');
                navigation.navigate('Diet');
              }}
            />
          )}
        </Tab.Screen>
        <Tab.Screen
          name="Schedule"
          component={ScheduleScreen}
          options={{ tabBarIcon: ({ color, size }) => <Calendar color={color} size={size} /> }}
        />
        <Tab.Screen
          name="Learn"
          component={LearnScreen}
          options={{ tabBarIcon: ({ color, size }) => <Dna color={color} size={size} /> }}
        />
        <Tab.Screen
          name="Diet"
          options={{ tabBarIcon: ({ color, size }) => <Utensils color={color} size={size} /> }}
        >
          {() => <DietProgressScreen key={dietInitial} initialSubTab={dietInitial} />}
        </Tab.Screen>
        <Tab.Screen
          name="Groups"
          component={GroupsScreen}
          options={{ tabBarIcon: ({ color, size }) => <Users color={color} size={size} /> }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
