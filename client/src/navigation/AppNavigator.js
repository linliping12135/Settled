import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import Icon from 'react-native-vector-icons/MaterialIcons';

// 认证相关页面
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// 主要功能页面
import HomeScreen from '../screens/main/HomeScreen';
import DecisionsScreen from '../screens/main/DecisionsScreen';
import CreateDecisionScreen from '../screens/main/CreateDecisionScreen';
import DecisionDetailScreen from '../screens/main/DecisionDetailScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import QuickDecisionScreen from '../screens/main/QuickDecisionScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// 主标签导航
const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = 'home';
          } else if (route.name === 'Decisions') {
            iconName = 'list';
          } else if (route.name === 'Quick') {
            iconName = 'flash-on';
          } else if (route.name === 'Profile') {
            iconName = 'person';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#6200ee',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ title: '首页' }}
      />
      <Tab.Screen 
        name="Decisions" 
        component={DecisionsScreen} 
        options={{ title: '决策' }}
      />
      <Tab.Screen 
        name="Quick" 
        component={QuickDecisionScreen} 
        options={{ title: '快速决策' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ title: '我的' }}
      />
    </Tab.Navigator>
  );
};

// 认证导航
const AuthNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
};

// 主应用导航
const AppNavigator = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    // 可以添加加载屏幕
    return null;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <>
          <Stack.Screen name="MainTabs" component={MainTabNavigator} />
          <Stack.Screen 
            name="CreateDecision" 
            component={CreateDecisionScreen}
            options={{ 
              title: '创建决策',
              headerShown: true,
              headerBackTitle: '返回'
            }}
          />
          <Stack.Screen 
            name="DecisionDetail" 
            component={DecisionDetailScreen}
            options={{ 
              title: '决策详情',
              headerShown: true,
              headerBackTitle: '返回'
            }}
          />
        </>
      ) : (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;
