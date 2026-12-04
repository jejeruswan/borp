import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AccountProvider } from '@/state/account';
import { BorpProvider } from '@/state/borp';
import { LocationProvider } from '@/state/location';
import { SignUpProvider } from '@/state/sign-up';
import { SurveyProvider } from '@/state/survey';
import { TrailsProvider } from '@/state/trails';
import { colors } from '@/theme';

// Keep the navy native splash up until the welcome screen is ready to start the logo animation.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // Gesture handler's root: swiping a pin row to delete it
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
    <SignUpProvider>
      <AccountProvider>
        <BorpProvider>
          <TrailsProvider>
            <LocationProvider>
              <SurveyProvider>
                <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.white } }}>
                  <Stack.Screen name="index" options={{ contentStyle: { backgroundColor: colors.navy } }} />
                  <Stack.Screen name="add-trail" options={{ presentation: 'modal' }} />
                  {/* A sheet you can swipe away; opens full height because search is focused with the keyboard up. The
                      system's corner radius, so it's as round as Add a trail's sheet */}
                  <Stack.Screen
                    name="location"
                    options={{ presentation: 'formSheet', sheetAllowedDetents: [1], sheetGrabberVisible: true }}
                  />
                  {/* Fake system location alert, over whatever screen asked */}
                  <Stack.Screen
                    name="location-access"
                    options={{ presentation: 'transparentModal', animation: 'fade', gestureEnabled: false, contentStyle: { backgroundColor: 'transparent' } }}
                  />
                  {/* Get ready → At the trailhead: the page fades in and only the step bar moves (its second bar fills);
                      the two pages share a frame, so sliding the whole screen across read as abrupt */}
                  <Stack.Screen name="survey/[id]/trailhead" options={{ animation: 'fade', animationDuration: 250 }} />
                  {/* No swipe-back mid-survey: the × pauses and returns to the trail instead */}
                  <Stack.Screen name="survey/[id]/session" options={{ gestureEnabled: false, fullScreenGestureEnabled: false }} />
                  {/* Sent replaces Review; there's no going back into a finished survey */}
                  <Stack.Screen name="survey/[id]/sent" options={{ gestureEnabled: false, fullScreenGestureEnabled: false, animation: 'fade' }} />
                  {/* Trailhead answers, changed mid-survey without leaving the map behind */}
                  <Stack.Screen name="survey/[id]/trailhead-edit" options={{ presentation: 'modal' }} />
                  {/* BORP's side: writing to a surveyor, blurring a photo, picking who a trail goes to */}
                  <Stack.Screen name="admin/survey/[id]/send-back" options={{ presentation: 'modal' }} />
                  <Stack.Screen name="admin/survey/[id]/photo" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
                  <Stack.Screen name="admin/trail/[id]/assign" options={{ presentation: 'modal' }} />
                  <Stack.Screen name="admin/volunteer/[id]/assign" options={{ presentation: 'modal' }} />
                  {/* Home, Review (BORP only) and Profile; switching between them happens inside, with no transition */}
                  <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
                </Stack>
              </SurveyProvider>
            </LocationProvider>
          </TrailsProvider>
        </BorpProvider>
      </AccountProvider>
    </SignUpProvider>
    </GestureHandlerRootView>
  );
}
