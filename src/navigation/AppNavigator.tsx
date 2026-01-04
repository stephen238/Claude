import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from '../screens/HomeScreen';
import CreateWorkshopScreen from '../screens/CreateWorkshopScreen';
import JoinWorkshopScreen from '../screens/JoinWorkshopScreen';
import WorkshopDetailScreen from '../screens/WorkshopDetailScreen';
import HostSessionScreen from '../screens/HostSessionScreen';
import DelegateSessionScreen from '../screens/DelegateSessionScreen';
import ScoringScreen from '../screens/ScoringScreen';
import ResultsScreen from '../screens/ResultsScreen';

export type RootStackParamList = {
  Home: undefined;
  CreateWorkshop: undefined;
  JoinWorkshop: undefined;
  WorkshopDetail: { workshopId: string };
  HostSession: { workshopId: string };
  DelegateSession: undefined;
  Scoring: { pillarIndex: number };
  Results: { workshopId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: '#F5F7FA' },
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen
          name="CreateWorkshop"
          component={CreateWorkshopScreen}
          options={{ animation: 'slide_from_bottom' }}
        />
        <Stack.Screen
          name="JoinWorkshop"
          component={JoinWorkshopScreen}
          options={{ animation: 'slide_from_bottom' }}
        />
        <Stack.Screen name="WorkshopDetail" component={WorkshopDetailScreen} />
        <Stack.Screen name="HostSession" component={HostSessionScreen} />
        <Stack.Screen name="DelegateSession" component={DelegateSessionScreen} />
        <Stack.Screen
          name="Scoring"
          component={ScoringScreen}
          options={{ animation: 'slide_from_bottom' }}
        />
        <Stack.Screen name="Results" component={ResultsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
