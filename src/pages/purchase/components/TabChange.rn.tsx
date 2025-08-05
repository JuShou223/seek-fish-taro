import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, StatusBar, I18nManager } from 'react-native';
import { TabView, SceneMap, TabBar } from 'react-native-tab-view';
import Home from '@/pages/purchase/components/Home';
import Identify from '@/pages/purchase/components/Identify';
import Maintain from '@/pages/purchase/components/Maintain';
import Bidding from '@/pages/purchase/components/Bidding';
import { isIOS } from '@/utils/platform';

const SecondRoute = () => <View style={[styles.container, { backgroundColor: '#fff' }]} />;
const ThreeRoute = () => <View style={[styles.container, { backgroundColor: '#fff' }]} />;
const FourRoute = () => <View style={[styles.container, { backgroundColor: '#fff' }]} />;

const LazyPlaceholder = ({ route }) => (
  <View style={styles.container}>
    <Text>Loading {route.title}…</Text>
  </View>
);

export default function TabChange() {
  const [index, setIndex] = useState(0);
  const [routes] = useState([
    { key: 'first', title: '全部' },
    { key: 'five', title: '竞拍' },
    // { key: 'second', title: '鱼市码头' },
    { key: 'three', title: '鉴错赔付' },
    { key: 'four', title: '抛光养护' },
  ]);
  // 缓存每个tab内容，切换时不重置
  const [tabCache] = useState({});

  const renderScene = ({ route }) => {
    if (!tabCache[route.key]) {
      let element: React.ReactElement | null = null;
      switch (route.key) {
        case 'first':
          element = <Home key={route.key} />;
          break;
        case 'second':
          // element = <SecondRoute key={route.key} />;
          break;
        case 'three':
          element = <Identify />;
          break;
        case 'four':
          element = <Maintain />;
          break;
        case 'five':
          element = <Bidding />;
          break;
        default:
          element = null;
      }
      tabCache[route.key] = element;
    }
    return tabCache[route.key];
  };

  return (
    <TabView
      lazy
      navigationState={{ index, routes }}
      renderScene={renderScene}
      renderLazyPlaceholder={({ route }) => <LazyPlaceholder route={route} />}
      onIndexChange={setIndex}
      initialLayout={{ width: Dimensions.get('window').width }}
      style={styles.container}
      renderTabBar={props => (
        <TabBar
          {...props}
          indicatorStyle={{
            backgroundColor: '#1E40AF',
            height: 3,
          }}
          options={{
            first: { labelStyle: { fontSize: isIOS() ? 17 : 14 } },
            five: { labelStyle: { fontSize: isIOS() ? 17 : 14 } },
            second: {
              labelStyle: { fontSize: isIOS() ? 17 : 14 },
              badge: () => (
                <View
                  style={{
                    backgroundColor: '#EF4444',
                    width: 24,
                    height: 14,
                    marginTop: 4,
                    borderRadius: 3,
                  }}
                >
                  <Text style={{ color: 'white', fontSize: 8, textAlign: 'center', marginTop: 2 }}>
                    找货
                  </Text>
                </View>
              ),
            },
            three: { labelStyle: { fontSize: isIOS() ? 17 : 14 } },
            four: { labelStyle: { fontSize: isIOS() ? 17 : 14 } },
          }}
          // indicatorStyle={{
          //   width: 20, // 控制“短滚动条”的宽度
          //   left: `${(100 / routes.length - (20 / Dimensions.get('window').width) * 100) / 2}%`, // 居中对齐
          //   backgroundColor: '#1E40AF',
          //   height: 3,
          //   borderRadius: 2,
          // }}
          style={{
            backgroundColor: 'white',
            elevation: 0, // Android 阴影
            shadowOpacity: 0,
            borderBottomWidth: 0,
          }}
          tabStyle={{ width: 'auto' }}
          // labelStyle={{ color: '#f00' }}
          inactiveColor="#9CA3AF"
          activeColor="#1E40AF"
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 3,
  },
  tabBar: {
    flexDirection: 'row',
    paddingTop: StatusBar.currentHeight,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
  },
});
