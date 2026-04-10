import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AdminPanel,
  ConfettiLayer,
  DistanceRow,
  DualButtonGroup,
  FloatingToast,
  IconButton,
  Media,
  PrimaryButton,
  Radar,
  SecondaryButton,
  SectionA,
  SectionB,
} from './components'
import { useCompass, useNavigation } from './hooks'
import { loadSettings, saveSettings } from '../lib/admin'
import bubblesMedia from './assets/bubbles.png'
import dogLookingBackMedia from './assets/dog-looking-back.png'
import dogStandingMedia from './assets/dog-standing.png'
import dogWalkingMedia from './assets/dog-walking.png'
import logo from './assets/logo.svg'
import orangeMatMedia from './assets/orange-mat.png'
import './App.css'

const APP_STATES = {
  SPLASH: 'splash',
  ONBOARDING_1: 'onboarding-1',
  ONBOARDING_2: 'onboarding-2',
  ONBOARDING_3: 'onboarding-3',
  NAV_IDLE: 'nav-idle',
  NAV_MOVING: 'nav-moving',
  NAV_NEAR: 'nav-near',
  NAV_WRONG_DIRECTION: 'nav-wrong-direction',
  NAV_STATIONARY: 'nav-stationary',
  NAV_OVERSHOOT: 'nav-overshoot',
  ARRIVAL: 'arrival',
  SUCCESS: 'success',
  HELP: 'help',
}

const STATE_CONFIG = {
  [APP_STATES.SPLASH]: {
    sectionAVariant: 'logo',
    sectionBVisible: false,
    title: '',
    mediaSrc: null,
    toastText: '',
    logo,
  },
  [APP_STATES.ONBOARDING_1]: {
    sectionAVariant: 'logo',
    sectionBVisible: true,
    mediaSrc: dogStandingMedia,
    toastTitle: 'Welcome to Cubbon Designs!',
    toastText: 'I will help you find Peggy. Follow the clues and keep moving.',
  },
  [APP_STATES.ONBOARDING_2]: {
    sectionAVariant: 'logo',
    sectionBVisible: true,
    mediaSrc: orangeMatMedia,
    toastText: 'Hi! I am Jo. Once we start, this carpet will guide you closer.',
  },
  [APP_STATES.ONBOARDING_3]: {
    sectionAVariant: 'logo',
    sectionBVisible: true,
    mediaSrc: bubblesMedia,
    toastText: 'Prit... prrrit... keep watching the signs on the grass.',
  },
  [APP_STATES.NAV_IDLE]: {
    sectionAVariant: 'navigation',
    sectionBVisible: true,
    title: 'Cubbon Designs',
    mediaSrc: dogStandingMedia,
    toastText: "Let's go. start walking to calibrate and start the radar navigation.",
  },
  [APP_STATES.NAV_MOVING]: {
    sectionAVariant: 'navigation',
    sectionBVisible: true,
    title: 'Cubbon Designs',
    mediaSrc: dogWalkingMedia,
    toastText: '',
  },
  [APP_STATES.NAV_NEAR]: {
    sectionAVariant: 'navigation',
    sectionBVisible: true,
    title: 'Cubbon Designs',
    mediaSrc: dogWalkingMedia,
    toastText: '',
  },
  [APP_STATES.NAV_WRONG_DIRECTION]: {
    sectionAVariant: 'navigation',
    sectionBVisible: true,
    title: 'Cubbon Designs',
    mediaSrc: dogLookingBackMedia,
    toastText: '',
  },
  [APP_STATES.NAV_STATIONARY]: {
    sectionAVariant: 'navigation',
    sectionBVisible: true,
    title: 'Cubbon Designs',
    mediaSrc: dogStandingMedia,
    toastText: "Let's go. start walking to calibrate and start the radar navigation.",
  },
  [APP_STATES.NAV_OVERSHOOT]: {
    sectionAVariant: 'navigation',
    sectionBVisible: true,
    title: 'Cubbon Designs',
    mediaSrc: dogLookingBackMedia,
    toastText: '',
  },
  [APP_STATES.ARRIVAL]: {
    sectionAVariant: 'navigation',
    sectionBVisible: true,
    title: 'Cubbon Designs',
    mediaSrc: dogLookingBackMedia,
    toastText: 'Do you see the Orange mat?',
    toastLayout: 'stack',
  },
  [APP_STATES.SUCCESS]: {
    sectionAVariant: 'success',
    sectionBVisible: true,
    mediaSrc: dogStandingMedia,
    toastText: 'We have reached. Hope you enjoy the event.',
    successText: 'Hurray!',
  },
  [APP_STATES.HELP]: {
    sectionAVariant: 'navigation',
    sectionBVisible: true,
    title: 'Cubbon Designs',
    mediaSrc: dogStandingMedia,
    toastText: 'Please contact the organizers for more directions.',
    toastLayout: 'stack',
  },
}

function isNavigationShellState(state) {
  return state === APP_STATES.NAV_IDLE || state.startsWith('nav-')
}

function App() {
  const [appState, setAppState] = useState(APP_STATES.SPLASH)
  const [settings, setSettings] = useState(() => loadSettings())
  const [adminButtonVisible, setAdminButtonVisible] = useState(false)
  const [adminPanelOpen, setAdminPanelOpen] = useState(false)
  const [manualNavState, setManualNavState] = useState(null)
  const titleTapsRef = useRef([])
  const manualNavTimerRef = useRef(null)

  const navigationEnabled = isNavigationShellState(appState) || appState === APP_STATES.HELP
  const compass = useCompass(settings)
  const navigation = useNavigation({
    enabled: navigationEnabled,
    heading: compass.heading,
    targetLat: settings.targetLat,
    targetLng: settings.targetLng,
  })
  const liveNavState =
    (navigation.navState === APP_STATES.ARRIVAL && manualNavState) ||
    navigation.navState ||
    APP_STATES.NAV_IDLE
  const displayState = isNavigationShellState(appState) ? liveNavState : appState
  const config = STATE_CONFIG[displayState] || STATE_CONFIG[APP_STATES.NAV_IDLE]
  useEffect(() => {
    if (appState !== APP_STATES.SPLASH) {
      return undefined
    }

    const timer = window.setTimeout(() => {
      setAppState(APP_STATES.ONBOARDING_1)
    }, 2000)

    return () => window.clearTimeout(timer)
  }, [appState])

  useEffect(
    () => () => {
      if (manualNavTimerRef.current) {
        window.clearTimeout(manualNavTimerRef.current)
      }
    },
    [],
  )

  const handleTitleTap = useCallback(() => {
    const now = Date.now()
    const nextTaps = [...titleTapsRef.current.filter((tap) => now - tap <= 600), now]

    if (nextTaps.length >= 3) {
      setAdminButtonVisible((isVisible) => !isVisible)
      titleTapsRef.current = []
      return
    }

    titleTapsRef.current = nextTaps
  }, [])

  const handleRecalibrate = useCallback(() => {
    setManualNavState(null)

    if (manualNavTimerRef.current) {
      window.clearTimeout(manualNavTimerRef.current)
    }

    compass.recalibrate()
  }, [compass])

  const handleSaveSettings = useCallback((nextSettings) => {
    setSettings(saveSettings(nextSettings))
    setAdminPanelOpen(false)
  }, [])

  const handleArrivalNo = useCallback(() => {
    setManualNavState(null)
    setAppState(APP_STATES.HELP)
  }, [])

  const sectionAContent = useMemo(() => {
    if (config.sectionAVariant === 'navigation') {
      return {
        radar: (
          <Radar
            relativeAngle={navigation.relativeAngle}
            navState={displayState}
            shouldCenter={compass.isCalibrating || displayState === APP_STATES.NAV_IDLE}
          />
        ),
        distanceRow: (
          <DistanceRow
            distance={navigation.distanceText}
            actionLabel={compass.isCalibrating ? 'Calibrating...' : 'Recalibrate'}
            onAction={handleRecalibrate}
          />
        ),
      }
    }

    if (config.sectionAVariant === 'success') {
      return {
        confetti: <ConfettiLayer />,
        children: config.successText,
      }
    }

    return {
      logo: config.logo || logo,
      logoAlt: 'Cubbon Designs Navigator',
    }
  }, [
    compass.isCalibrating,
    config,
    displayState,
    handleRecalibrate,
    navigation.distanceText,
    navigation.relativeAngle,
  ])

  const toastActions = useMemo(() => {
    if (appState === APP_STATES.ONBOARDING_1) {
      return <IconButton ariaLabel="Next" onClick={() => setAppState(APP_STATES.ONBOARDING_2)} />
    }

    if (appState === APP_STATES.ONBOARDING_2) {
      return <IconButton ariaLabel="Next" onClick={() => setAppState(APP_STATES.ONBOARDING_3)} />
    }

    if (appState === APP_STATES.ONBOARDING_3) {
      return <IconButton ariaLabel="Start" onClick={() => setAppState(APP_STATES.NAV_IDLE)} />
    }

    if (displayState === APP_STATES.ARRIVAL) {
      return (
        <DualButtonGroup>
          <PrimaryButton onClick={() => setAppState(APP_STATES.SUCCESS)}>Yes</PrimaryButton>
          <SecondaryButton onClick={handleArrivalNo}>No</SecondaryButton>
        </DualButtonGroup>
      )
    }

    if (appState === APP_STATES.HELP) {
      return (
        <PrimaryButton
          onClick={() => window.open('https://maps.google.com', '_blank', 'noopener,noreferrer')}
        >
          WhatsApp link
        </PrimaryButton>
      )
    }

    return null
  }, [appState, displayState, handleArrivalNo])

  const toastText = config.toastText

  return (
    <main className="screen-main">
      <SectionA
        key={displayState}
        className="section-a"
        variant={config.sectionAVariant}
        title={config.title}
        titleProps={{ onPointerDown: handleTitleTap }}
        {...sectionAContent}
      />
      <SectionB className="section-b" hidden={!config.sectionBVisible}>
        {config.mediaSrc && <Media src={config.mediaSrc} alt="" />}
        {toastText && (
          <FloatingToast
            title={config.toastTitle}
            text={toastText}
            actions={toastActions}
            layout={config.toastLayout}
          />
        )}
      </SectionB>

      {adminButtonVisible && !adminPanelOpen && (
        <SecondaryButton className="admin-button" onClick={() => setAdminPanelOpen(true)}>
          Admin
        </SecondaryButton>
      )}

      {adminPanelOpen && (
        <AdminPanel
          settings={settings}
          onClose={() => setAdminPanelOpen(false)}
          onSave={handleSaveSettings}
        />
      )}
    </main>
  )
}

export default App
