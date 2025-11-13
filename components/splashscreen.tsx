import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { G, Path, Svg } from 'react-native-svg';

SplashScreen.preventAutoHideAsync();

export default function SplashScreenComponent({ onFinish }: any) {
  useEffect(() => {
    const prepare = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (e) {
        console.warn(e);
      } finally {
        await SplashScreen.hideAsync();
        if (onFinish) onFinish();
      }
    };

    prepare();
  }, []);

  return (
    <View style={styles.container}>
      {/* Status Bar Icons */}
      <View style={styles.statusBar}>
        <Text style={styles.time}>9:41</Text>
        <View style={styles.statusIcons}>
          <Text style={styles.icon}>📶</Text>
          <Text style={styles.icon}>📡</Text>
          <Text style={styles.icon}>🔋</Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <View style={styles.logo}>
            <Image
              source={require('@/assets/images/Logo.png')}
              style={{ width: 100, height: 100 }}
              contentFit="cover"
            />
          </View>
        </View>

        <Text style={styles.appName}>Taksi</Text>
      </View>

      <View style={styles.cityscape}>
        <Svg width="100%" height="150" viewBox="0 0 375 150" preserveAspectRatio="none">
          <G opacity="0.3">
            <Path d="M0 150V80H30V150H0Z" fill="#4BC99B" />
            <Path d="M30 150V100H50V150H30Z" fill="#4BC99B" />
            <Path d="M50 150V60H80V150H50Z" fill="#4BC99B" />
            <Path d="M80 150V90H100V150H80Z" fill="#4BC99B" />
            <Path d="M100 150V70H130V150H100Z" fill="#4BC99B" />
            <Path d="M130 150V110H150V150H130Z" fill="#4BC99B" />
            <Path d="M150 150V50H185V150H150Z" fill="#4BC99B" />
            <Path d="M185 150V85H210V150H185Z" fill="#4BC99B" />
            <Path d="M210 150V95H235V150H210Z" fill="#4BC99B" />
            <Path d="M235 150V65H270V150H235Z" fill="#4BC99B" />
            <Path d="M270 150V105H290V150H270Z" fill="#4BC99B" />
            <Path d="M290 150V75H320V150H290Z" fill="#4BC99B" />
            <Path d="M320 150V120H345V150H320Z" fill="#4BC99B" />
            <Path d="M345 150V90H375V150H345Z" fill="#4BC99B" />
          </G>
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#5FD4A8',
  },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  time: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  statusIcons: {
    flexDirection: 'row',
    gap: 5,
  },
  icon: {
    fontSize: 16,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 100,
  },
  logoContainer: {
    marginBottom: 20,
  },
  logo: {
    width: 120,
    height: 120,
    backgroundColor: 'white',
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  appName: {
    fontSize: 64,
    fontWeight: '300',
    color: 'white',
    letterSpacing: -2,
  },
  cityscape: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 150,
  },
});
