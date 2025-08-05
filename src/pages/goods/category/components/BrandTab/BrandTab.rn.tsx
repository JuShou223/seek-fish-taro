import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, StatusBar } from 'react-native';
import { TabView, TabBar } from 'react-native-tab-view';
import { isIOS } from '@/utils/platform';

import BrandList from '../BrandList';

const LazyPlaceholder = ({ route }) => (
  <View style={styles.container}>
    <Text>Loading {route.title}…</Text>
  </View>
);

export default function TabChange({ list, groupBrandList, listHeight }) {
  const [index, setIndex] = useState(0);
  const [routes, setRoutes] = useState([{ key: 'first', title: '品牌' }]);

  useEffect(() => {
    setRoutes([
      { key: '999', title: '品牌', child: groupBrandList, listHeight },
      ...list.map(item => ({
        key: item.id,
        title: item.categoryName,
        child: item.child,
      })),
    ]);
  }, [list]);

  return (
    <TabView
      lazy
      navigationState={{ index, routes }}
      renderScene={BrandList}
      renderLazyPlaceholder={({ route }) => <LazyPlaceholder route={route} />}
      onIndexChange={setIndex}
      initialLayout={{ width: Dimensions.get('window').width }}
      style={styles.container}
      renderTabBar={props => (
        <TabBar
          {...props}
          options={{
            999: { labelStyle: { fontSize: isIOS() ? 16 : 14 } },
            ...list.reduce((acc, cur) => {
              acc[cur.id] = { labelStyle: { fontSize: isIOS() ? 16 : 14 } };
              return acc;
            }, {}),
          }}
          indicatorStyle={{
            width: 20, // 控制“短滚动条”的宽度
            left: 25, // 居中对齐
            backgroundColor: '#1E40AF',
            height: 3,
            borderRadius: 2,
          }}
          style={{
            backgroundColor: 'white',
            elevation: 0, // Android 阴影
            shadowOpacity: 0,
            borderBottomWidth: 0,
          }}
          tabStyle={{ width: 70 }}
          inactiveColor="#9CA3AF"
          activeColor="#1E40AF"
          scrollEnabled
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
