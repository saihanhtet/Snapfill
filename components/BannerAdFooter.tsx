import { View } from 'react-native';

let BannerAd: any, BannerAdSize: any, TestIds: any;
let adsAvailable = false;
try {
  const ads = require('react-native-google-mobile-ads');
  BannerAd = ads.BannerAd;
  BannerAdSize = ads.BannerAdSize;
  TestIds = ads.TestIds;
  adsAvailable = true;
} catch {}

const AD_UNIT_ID = __DEV__
  ? (TestIds?.BANNER ?? 'ca-app-pub-3940256099942544/6300978111')
  : 'ca-app-pub-3406079100510997/4294703880';

export function BannerAdFooter() {
  if (!adsAvailable) return null;
  return (
    <View>
      <BannerAd
        unitId={AD_UNIT_ID}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: false }}
      />
    </View>
  );
}
