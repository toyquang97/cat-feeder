import React, { useEffect, useRef, useState } from 'react';
import {
  Battery,
  Wifi,
  Settings,
  CreditCard,
  RotateCw,
  PackageOpen,
  ChevronUp,
  ChevronDown,
  Clock,
  Check,
  X,
  Info,
  Trash2,
  Calendar,
  Mic,
  PlayCircle,
  PauseCircle,
  FileWarning,
  Gauge,
} from 'lucide-react';

const STORAGE_KEY = 'smart-pet-feeder-state-v3';
const AMOUNTS = ['1/16', '1/8', '1/4', '1/2', '1'];
const AMOUNT_UNITS = { '1/16': 1, '1/8': 2, '1/4': 4, '1/2': 8, '1': 16 };
const DRAWER_SPEEDS = [
  { label: 'SLOW', openMs: 2500, closeMs: 2800 },
  { label: 'NORMAL', openMs: 1500, closeMs: 1800 },
  { label: 'FAST', openMs: 900, closeMs: 1200 },
];
const INFO_ITEMS = ['STATUS', 'CATS', 'TODAY', 'HISTORY', 'ALERTS', 'CARE'];
const INFO_SCREENS = ['info_status', 'info_cats', 'info_today', 'info_history', 'info_alerts', 'info_care'];
const DEVICE_ITEMS = ['DRAWER SPEED', 'CALIBRATION', 'NETWORK', 'DEVICE INFO'];

const dateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const timeKey = (date) => `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

const shiftedDateKey = (days) => {
  const value = new Date();
  value.setDate(value.getDate() + days);
  return dateKey(value);
};

const createDefaultState = () => ({
  schedules: [
    { id: 1, h: 7, m: 0, amount: '1/2', enabled: true },
    { id: 2, h: 12, m: 0, amount: '1/4', enabled: true },
    { id: 3, h: 18, m: 0, amount: '1/2', enabled: true },
    { id: 4, h: 22, m: 0, amount: '1/4', enabled: false },
  ],
  cats: [
    { id: 'CAT-01', name: 'MILO', accessToday: 1, lastSeen: '07:14' },
  ],
  feedHistory: [
    { id: 'seed-1', date: shiftedDateKey(0), time: '07:14', source: 'RFID', detail: 'MILO ACCESSED', amount: '', status: 'OK' },
    { id: 'seed-2', date: shiftedDateKey(0), time: '07:00', source: 'SCHEDULE', detail: 'DISPENSE', amount: '1/2 CUP', portionUnits: 8, status: 'OK' },
    { id: 'seed-3', date: shiftedDateKey(-1), time: '18:00', source: 'SCHEDULE', detail: 'DISPENSE', amount: '1/2 CUP', portionUnits: 8, status: 'OK' },
    { id: 'seed-4', date: shiftedDateKey(-1), time: '12:25', source: 'MANUAL', detail: 'DISPENSE', amount: '1/4 CUP', portionUnits: 4, status: 'OK' },
    { id: 'seed-5', date: shiftedDateKey(-1), time: '07:12', source: 'RFID', detail: 'MILO ACCESSED', amount: '', status: 'OK' },
  ],
  foodLevel: 68,
  motorCycles: 1248,
  drawerSpeedIndex: 1,
  audioSettings: { volume: 80, beep: true, hasRecording: false },
  network: { status: 'connected', ssid: 'FEEDER-HOME', signal: 86, ip: '192.168.1.42' },
  calibrated: true,
  lastCalibration: shiftedDateKey(-14),
  lastClean: shiftedDateKey(-3),
  lastRefill: shiftedDateKey(-1),
  foodExpiry: shiftedDateKey(25),
  activityDate: shiftedDateKey(0),
});

const loadPersistentState = () => {
  const defaults = createDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const saved = JSON.parse(raw);
    const merged = {
      ...defaults,
      ...saved,
      audioSettings: { ...defaults.audioSettings, ...saved.audioSettings },
      network: { ...defaults.network, ...saved.network, status: 'connected' },
    };
    if (merged.activityDate !== dateKey(new Date())) {
      merged.cats = merged.cats.map((cat) => ({ ...cat, accessToday: 0 }));
      merged.activityDate = dateKey(new Date());
    }
    return merged;
  } catch {
    return defaults;
  }
};

const daysFrom = (fromDate, toDate) => {
  const from = new Date(`${fromDate}T00:00:00`);
  const to = new Date(toDate.getFullYear(), toDate.getMonth(), toDate.getDate());
  return Math.round((to.getTime() - from.getTime()) / 86400000);
};

const getNextMeal = (schedules, now) => {
  const enabled = schedules.filter((item) => item.enabled);
  if (!enabled.length) return null;
  const candidates = enabled.map((item) => {
    const candidate = new Date(now);
    candidate.setHours(item.h, item.m, 0, 0);
    if (candidate <= now) candidate.setDate(candidate.getDate() + 1);
    return { ...item, candidate };
  });
  return candidates.sort((a, b) => a.candidate - b.candidate)[0];
};

const StatusBar = ({ online = true }) => (
  <div className="flex gap-2 text-slate-800 items-center">
    <Wifi size={14} strokeWidth={2} className={online ? '' : 'opacity-50'} />
    <Battery size={14} strokeWidth={2} />
  </div>
);

const ScreenHeader = ({ title, showGuides = true, leftGuide = 'OK (SETUP)', rightGuide = 'BACK (OPEN)' }) => (
  <div className="h-7 bg-slate-900 text-white flex items-center justify-between px-2 shrink-0">
    <div className="flex items-center gap-1 text-[9px] font-bold text-green-400 w-24">
      {showGuides && leftGuide !== '' && (
        <>
          <Settings size={12} strokeWidth={3} />
          <span>{leftGuide}</span>
        </>
      )}
    </div>
    <div className="font-bold text-sm uppercase tracking-wider text-center flex-1 truncate text-slate-200">{title}</div>
    <div className="flex items-center justify-end gap-1 text-[9px] font-bold text-red-400 w-24">
      {showGuides && rightGuide !== '' && (
        <>
          <span>{rightGuide}</span>
          <PackageOpen size={12} strokeWidth={3} />
        </>
      )}
    </div>
  </div>
);

const PhysButton = ({ label, icon, onClick, color = 'gray' }) => {
  const colors = {
    gray: 'bg-gray-100 border-gray-300 hover:bg-gray-200 text-gray-600',
    blue: 'bg-blue-50 border-blue-200 hover:bg-blue-100 text-blue-600',
    purple: 'bg-purple-50 border-purple-200 hover:bg-purple-100 text-purple-600',
    orange: 'bg-orange-50 border-orange-200 hover:bg-orange-100 text-orange-600',
    red: 'bg-red-50 border-red-200 hover:bg-red-100 text-red-600',
  };
  return (
    <button
      onClick={onClick}
      className={`w-12 h-12 rounded-full shadow-md active:shadow-inner active:translate-y-0.5 transition-all flex flex-col items-center justify-center border-2 ${colors[color]}`}
    >
      <div className="mb-0.5 scale-90">{icon}</div>
      <span className="font-bold text-[7px] tracking-tighter">{label}</span>
    </button>
  );
};

const InfoIcon = ({ index }) => {
  if (index === 0) return <Gauge size={25} strokeWidth={2.5} />;
  if (index === 1) return <CreditCard size={25} strokeWidth={2.5} />;
  if (index === 2) return <PackageOpen size={25} strokeWidth={2.5} />;
  if (index === 3) return <Clock size={25} strokeWidth={2.5} />;
  if (index === 4) return <FileWarning size={25} strokeWidth={2.5} />;
  return <Trash2 size={25} strokeWidth={2.5} />;
};

const DeviceIcon = ({ index }) => {
  if (index === 0) return <Gauge size={24} strokeWidth={2.5} />;
  if (index === 1) return <RotateCw size={24} strokeWidth={2.5} />;
  if (index === 2) return <Wifi size={24} strokeWidth={2.5} />;
  return <Info size={24} strokeWidth={2.5} />;
};

const SmartPetFeederLandscape = () => {
  const [initialState] = useState(loadPersistentState);
  const [screen, setScreen] = useState('main');
  const [cursor, setCursor] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [rfidStatus, setRfidStatus] = useState('idle');
  const [detectedCardId, setDetectedCardId] = useState(null);
  const [systemTime, setSystemTime] = useState(new Date());
  const [lastListCursor, setLastListCursor] = useState(0);
  const [audioState, setAudioState] = useState('idle');
  const [queuedDrawer, setQueuedDrawer] = useState(false);
  const [schedules, setSchedules] = useState(initialState.schedules);
  const [cats, setCats] = useState(initialState.cats);
  const [feedHistory, setFeedHistory] = useState(initialState.feedHistory);
  const [foodLevel, setFoodLevel] = useState(initialState.foodLevel);
  const [motorCycles, setMotorCycles] = useState(initialState.motorCycles);
  const [activityDate, setActivityDate] = useState(initialState.activityDate);
  const [lastClean, setLastClean] = useState(initialState.lastClean);
  const [lastRefill, setLastRefill] = useState(initialState.lastRefill);
  const [foodExpiry] = useState(initialState.foodExpiry);
  const [tempSchedule, setTempSchedule] = useState(null);
  const [editorDateTime, setEditorDateTime] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), mon: now.getMonth() + 1, day: now.getDate(), hour: now.getHours(), min: now.getMinutes() };
  });
  const [audioSettings, setAudioSettings] = useState(initialState.audioSettings);
  const [manualFeedStep, setManualFeedStep] = useState(0);
  const [feedProcessStep, setFeedProcessStep] = useState('');
  const [feedProgress, setFeedProgress] = useState(0);
  const [drawerState, setDrawerState] = useState('closed');
  const [drawerSpeedIndex, setDrawerSpeedIndex] = useState(initialState.drawerSpeedIndex);
  const [tempDrawerSpeedIndex, setTempDrawerSpeedIndex] = useState(initialState.drawerSpeedIndex);
  const [network, setNetwork] = useState(initialState.network);
  const [calibrated, setCalibrated] = useState(initialState.calibrated);
  const [lastCalibration, setLastCalibration] = useState(initialState.lastCalibration);
  const [calibrationStep, setCalibrationStep] = useState(0);
  const [infoCatIndex, setInfoCatIndex] = useState(0);

  const learningTimerRef = useRef(null);
  const calibrationTimerRef = useRef(null);
  const networkTimerRef = useRef(null);
  const simulationTimersRef = useRef([]);
  const manualTimersRef = useRef([]);
  const lastScheduleRunRef = useRef('');
  const listRef = useRef(null);
  const deviceListRef = useRef(null);
  const historyListRef = useRef(null);
  const queuedDrawerRef = useRef(false);
  const clockRef = useRef(new Date());
  const manualFeedPortionRef = useRef('1/4');

  const formatTime = (date) => date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const formatYear = (date) => date.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
  const selectedCat = cats[Math.min(infoCatIndex, Math.max(0, cats.length - 1))] || null;
  const nextMeal = getNextMeal(schedules, systemTime);
  const todayEvents = feedHistory.filter((item) => item.date === dateKey(systemTime));
  const todayDispenses = todayEvents.filter((item) => item.detail === 'DISPENSE');
  const todayAccesses = todayEvents.filter((item) => item.detail.endsWith('ACCESSED'));
  const todayDenied = todayEvents.filter((item) => item.status === 'DENIED');
  const latestTodayEvent = todayEvents[0] || null;
  const cleanAge = Math.max(0, daysFrom(lastClean, systemTime));
  const refillAge = Math.max(0, daysFrom(lastRefill, systemTime));
  const expiryDays = -daysFrom(foodExpiry, systemTime);
  const alerts = [
    foodLevel <= 20 ? `LOW FOOD ${foodLevel}%` : null,
    cleanAge >= 7 ? `CLEANING DUE ${cleanAge}D` : null,
    expiryDays <= 3 ? (expiryDays < 0 ? 'FOOD EXPIRED' : `FOOD EXPIRES ${expiryDays}D`) : null,
    network.status !== 'connected' ? 'NETWORK OFFLINE' : null,
    !calibrated ? 'CALIBRATION NEEDED' : null,
  ].filter(Boolean);

  const getThumbStyle = (totalItems, visibleItems, position) => {
    if (totalItems <= visibleItems) return { display: 'none' };
    const height = (visibleItems / totalItems) * 100;
    const top = (position / (totalItems - 1)) * (100 - height);
    return { height: `${height}%`, top: `${top}%` };
  };

  const addHistory = (entry) => {
    const stamp = clockRef.current;
    const item = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      date: dateKey(stamp),
      time: timeKey(stamp),
      status: 'OK',
      amount: '',
      ...entry,
    };
    setFeedHistory((items) => [item, ...items].slice(0, 40));
  };

  const recordDispense = (source, portion) => {
    const portionUnits = AMOUNT_UNITS[portion] || 0;
    const estimatedPercent = (portionUnits / 16 / 12) * 100;
    setFoodLevel((value) => Math.max(0, Math.round(value - estimatedPercent)));
    setMotorCycles((value) => value + 1);
    addHistory({ source, detail: 'DISPENSE', amount: `${portion} CUP`, portionUnits });
  };

  const recordAccess = (cardId) => {
    const stamp = clockRef.current;
    let catName = cardId;
    setCats((items) => items.map((cat) => {
      if (cat.id !== cardId) return cat;
      catName = cat.name;
      return { ...cat, accessToday: (cat.accessToday || 0) + 1, lastSeen: timeKey(stamp) };
    }));
    addHistory({ source: 'RFID', detail: `${catName} ACCESSED`, status: 'OK' });
  };

  useEffect(() => {
    const saved = {
      schedules,
      cats,
      feedHistory,
      foodLevel,
      motorCycles,
      drawerSpeedIndex,
      audioSettings,
      network,
      calibrated,
      lastCalibration,
      lastClean,
      lastRefill,
      foodExpiry,
      activityDate,
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // Some browsers disable storage for directly opened file:// pages.
    }
  }, [schedules, cats, feedHistory, foodLevel, motorCycles, drawerSpeedIndex, audioSettings, network, calibrated, lastCalibration, lastClean, lastRefill, foodExpiry, activityDate]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSystemTime((previous) => {
        const next = new Date(previous.getTime() + 1000);
        clockRef.current = next;
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (screen === 'time_edit' && !isEditing) {
      setEditorDateTime({
        year: systemTime.getFullYear(),
        mon: systemTime.getMonth() + 1,
        day: systemTime.getDate(),
        hour: systemTime.getHours(),
        min: systemTime.getMinutes(),
      });
    }
  }, [screen]);

  useEffect(() => {
    const today = dateKey(systemTime);
    if (today !== activityDate) {
      setCats((items) => items.map((cat) => ({ ...cat, accessToday: 0 })));
      setActivityDate(today);
    }
    const minute = `${today}-${timeKey(systemTime)}`;
    if (lastScheduleRunRef.current === minute) return;
    lastScheduleRunRef.current = minute;
    schedules
      .filter((item) => item.enabled && item.h === systemTime.getHours() && item.m === systemTime.getMinutes())
      .forEach((item) => recordDispense('SCHEDULE', item.amount));
  }, [systemTime, schedules]);

  useEffect(() => {
    simulationTimersRef.current.forEach(clearTimeout);
    simulationTimersRef.current = [];
    if (screen !== 'main') return undefined;

    const later = (callback, delay) => {
      const timer = setTimeout(callback, delay);
      simulationTimersRef.current.push(timer);
    };

    const triggerCycle = () => {
      const isValid = Math.random() > 0.3;
      const speed = DRAWER_SPEEDS[drawerSpeedIndex];
      if (!isValid) {
        setDetectedCardId('UNKNOWN');
        setRfidStatus('detected');
        addHistory({ source: 'RFID', detail: 'UNKNOWN CARD', status: 'DENIED' });
        later(() => {
          setRfidStatus('idle');
          later(triggerCycle, 15000 + Math.random() * 10000);
        }, 2000);
        return;
      }

      setDetectedCardId('CAT-01');
      setRfidStatus('authorized');
      later(() => {
        setRfidStatus('opening');
        later(() => {
          setRfidStatus('feeding');
          later(() => {
            recordAccess('CAT-01');
            setRfidStatus('closing');
            later(() => {
              setRfidStatus('idle');
              later(triggerCycle, 15000 + Math.random() * 10000);
            }, speed.closeMs);
          }, 5000);
        }, speed.openMs);
      }, 800);
    };

    later(triggerCycle, 8000 + Math.random() * 5000);
    return () => {
      simulationTimersRef.current.forEach(clearTimeout);
      simulationTimersRef.current = [];
    };
  }, [screen, drawerSpeedIndex]);

  useEffect(() => {
    const refs = {
      feeding_list: listRef,
      device_menu: deviceListRef,
      info_history: historyListRef,
    };
    const activeRef = refs[screen];
    if (activeRef?.current?.children[cursor]) {
      activeRef.current.children[cursor].scrollIntoView({ block: 'nearest' });
    }
  }, [cursor, screen]);

  useEffect(() => {
    queuedDrawerRef.current = queuedDrawer;
  }, [queuedDrawer]);

  useEffect(() => {
    if (screen === 'manual_drawer' && drawerState === 'opening') {
      const timer = setTimeout(() => setDrawerState('open'), DRAWER_SPEEDS[drawerSpeedIndex].openMs);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [screen, drawerState, drawerSpeedIndex]);

  useEffect(() => () => {
    manualTimersRef.current.forEach(clearTimeout);
    if (learningTimerRef.current) clearTimeout(learningTimerRef.current);
    if (calibrationTimerRef.current) clearTimeout(calibrationTimerRef.current);
    if (networkTimerRef.current) clearTimeout(networkTimerRef.current);
  }, []);

  const returnToInfoMenu = (index) => {
    setScreen('info_menu');
    setCursor(index);
  };

  const handleButton = (button) => {
    if (screen === 'main' && rfidStatus !== 'idle') return;

    if (screen === 'manual_drawer') {
      if (drawerState === 'open' && (button === 'drawer' || button === 'open')) handleManualDrawer(button);
      return;
    }

    if (button === 'dispense') {
      if (screen === 'learning') return;
      if (screen !== 'manual_feed') {
        setScreen('manual_feed');
        setCursor(2);
        setManualFeedStep(0);
        setAudioState('idle');
        setIsEditing(false);
        return;
      }
    }

    if (button === 'learn') {
      if (screen === 'manual_feed') return;
      if (screen !== 'learning') {
        setScreen('learning');
        setRfidStatus('idle');
        setAudioState('idle');
        setIsEditing(false);
        return;
      }
    }

    if (screen === 'manual_feed' && manualFeedStep === 1) {
      if (button === 'drawer') setQueuedDrawer(true);
      return;
    }

    if (screen === 'audio_rec' && audioState !== 'idle') {
      handleAudioRec(button);
      return;
    }

    if (screen === 'learning') {
      handleLearningScreen(button);
      return;
    }

    if (button === 'drawer' && !isEditing) {
      if (screen === 'feeding_edit') {
        setScreen('feeding_list');
        setCursor(lastListCursor);
        return;
      }
      if (screen === 'drawer_speed') {
        setTempDrawerSpeedIndex(drawerSpeedIndex);
        setScreen('device_menu');
        setCursor(0);
        return;
      }
      if (screen === 'calibration') {
        if (calibrationTimerRef.current) clearTimeout(calibrationTimerRef.current);
        setCalibrationStep(0);
        setScreen('device_menu');
        setCursor(1);
        return;
      }
      if (screen === 'network') {
        if (networkTimerRef.current) clearTimeout(networkTimerRef.current);
        setNetwork((value) => ({ ...value, status: 'connected' }));
        setScreen('device_menu');
        setCursor(2);
        return;
      }
      if (screen === 'about') {
        setScreen('device_menu');
        setCursor(3);
        return;
      }
      const infoIndex = INFO_SCREENS.indexOf(screen);
      if (infoIndex !== -1) {
        returnToInfoMenu(infoIndex);
        return;
      }
      if (screen === 'info_menu') {
        setScreen('main');
        return;
      }
      if (['feeding_list', 'time_edit', 'audio_rec', 'device_menu'].includes(screen)) {
        setScreen('setup_menu');
        if (screen === 'feeding_list') setCursor(0);
        if (screen === 'time_edit') setCursor(1);
        if (screen === 'audio_rec') setCursor(2);
        if (screen === 'device_menu') setCursor(3);
        setAudioState('idle');
        return;
      }
      if (screen === 'setup_menu') {
        setScreen('main');
        return;
      }
      if (screen === 'manual_feed' && manualFeedStep === 0) {
        setScreen('main');
        return;
      }
    }

    switch (screen) {
      case 'main': handleMainScreen(button); break;
      case 'setup_menu': handleSetupMenu(button); break;
      case 'info_menu': handleInfoMenu(button); break;
      case 'info_cats': handleCatInfo(button); break;
      case 'info_history': handleHistory(button); break;
      case 'info_care': handleCare(button); break;
      case 'feeding_list': handleFeedingList(button); break;
      case 'feeding_edit': handleFeedingEdit(button); break;
      case 'time_edit': handleTimeEdit(button); break;
      case 'audio_rec': handleAudioRec(button); break;
      case 'device_menu': handleDeviceMenu(button); break;
      case 'drawer_speed': handleDrawerSpeed(button); break;
      case 'calibration': handleCalibration(button); break;
      case 'network': handleNetwork(button); break;
      case 'manual_feed': handleManualFeed(button); break;
      default: break;
    }
  };

  const handleMainScreen = (button) => {
    if (button === 'setup') {
      setScreen('setup_menu');
      setCursor(0);
    }
    if (button === 'drawer') {
      setScreen('manual_drawer');
      setDrawerState('opening');
    }
    if (button === 'down') {
      setScreen('info_menu');
      setCursor(0);
    }
    if (button === 'up') {
      setScreen('info_menu');
      setCursor(INFO_ITEMS.length - 1);
    }
  };

  const handleSetupMenu = (button) => {
    if (button === 'up') setCursor((value) => (value - 1 + 4) % 4);
    if (button === 'down') setCursor((value) => (value + 1) % 4);
    if (button === 'setup') {
      if (cursor === 0) setScreen('feeding_list');
      if (cursor === 1) setScreen('time_edit');
      if (cursor === 2) setScreen('audio_rec');
      if (cursor === 3) setScreen('device_menu');
      setCursor(0);
    }
  };

  const handleInfoMenu = (button) => {
    if (button === 'up') {
      if (cursor === 0) setScreen('main');
      else setCursor((value) => value - 1);
    }
    if (button === 'down') {
      if (cursor === INFO_ITEMS.length - 1) setScreen('main');
      else setCursor((value) => value + 1);
    }
    if (button === 'setup') {
      const target = INFO_SCREENS[cursor];
      setScreen(target);
      if (target === 'info_history' || target === 'info_care') setCursor(0);
    }
  };

  const handleCatInfo = (button) => {
    if (!cats.length) return;
    if (button === 'up') setInfoCatIndex((value) => (value - 1 + cats.length) % cats.length);
    if (button === 'down') setInfoCatIndex((value) => (value + 1) % cats.length);
  };

  const handleHistory = (button) => {
    if (!feedHistory.length) return;
    if (button === 'up') setCursor((value) => (value - 1 + feedHistory.length) % feedHistory.length);
    if (button === 'down') setCursor((value) => (value + 1) % feedHistory.length);
  };

  const handleCare = (button) => {
    if (button === 'up' || button === 'down') setCursor((value) => (value === 0 ? 1 : 0));
    if (button === 'setup' && cursor === 0) {
      setLastClean(dateKey(systemTime));
      addHistory({ source: 'CARE', detail: 'CLEANED', amount: 0 });
    }
    if (button === 'setup' && cursor === 1) {
      setLastRefill(dateKey(systemTime));
      setFoodLevel(100);
      addHistory({ source: 'CARE', detail: 'REFILLED', amount: 0 });
    }
  };

  const handleDeviceMenu = (button) => {
    if (button === 'up') setCursor((value) => (value - 1 + DEVICE_ITEMS.length) % DEVICE_ITEMS.length);
    if (button === 'down') setCursor((value) => (value + 1) % DEVICE_ITEMS.length);
    if (button === 'setup') {
      if (cursor === 0) {
        setTempDrawerSpeedIndex(drawerSpeedIndex);
        setScreen('drawer_speed');
      }
      if (cursor === 1) {
        setCalibrationStep(0);
        setScreen('calibration');
      }
      if (cursor === 2) setScreen('network');
      if (cursor === 3) setScreen('about');
    }
  };

  const handleDrawerSpeed = (button) => {
    if (button === 'up') setTempDrawerSpeedIndex((value) => (value + 1) % DRAWER_SPEEDS.length);
    if (button === 'down') setTempDrawerSpeedIndex((value) => (value - 1 + DRAWER_SPEEDS.length) % DRAWER_SPEEDS.length);
    if (button === 'setup') {
      setDrawerSpeedIndex(tempDrawerSpeedIndex);
      setScreen('device_menu');
      setCursor(0);
    }
  };

  const handleCalibration = (button) => {
    if (button !== 'setup' || calibrationStep === 1) return;
    if (calibrationStep === 0) {
      setCalibrationStep(1);
      setCalibrated(false);
      calibrationTimerRef.current = setTimeout(() => {
        setCalibrated(true);
        setLastCalibration(dateKey(clockRef.current));
        setCalibrationStep(2);
        addHistory({ source: 'DEVICE', detail: 'CALIBRATED', amount: 0 });
      }, 1600);
      return;
    }
    setCalibrationStep(0);
    setScreen('device_menu');
    setCursor(1);
  };

  const handleNetwork = (button) => {
    if (button !== 'setup' || network.status === 'reconnecting') return;
    setNetwork((value) => ({ ...value, status: 'reconnecting' }));
    networkTimerRef.current = setTimeout(() => {
      setNetwork((value) => ({ ...value, status: 'connected', signal: Math.max(72, value.signal) }));
      addHistory({ source: 'DEVICE', detail: 'WIFI CONNECTED', amount: 0 });
    }, 1400);
  };

  const handleFeedingList = (button) => {
    const listLength = schedules.length;
    if (button === 'up') setCursor((value) => (value - 1 + listLength) % listLength);
    if (button === 'down') setCursor((value) => (value + 1) % listLength);
    if (button === 'setup') {
      setLastListCursor(cursor);
      setTempSchedule({ ...schedules[cursor] });
      setScreen('feeding_edit');
      setCursor(0);
      setIsEditing(false);
    }
  };

  const handleFeedingEdit = (button) => {
    const fields = 5;
    if (isEditing) {
      if (button === 'setup') {
        setIsEditing(false);
        return;
      }
      if (cursor === 0 && button === 'up') setTempSchedule((value) => ({ ...value, h: (value.h + 1) % 24 }));
      if (cursor === 0 && button === 'down') setTempSchedule((value) => ({ ...value, h: (value.h - 1 + 24) % 24 }));
      if (cursor === 1 && button === 'up') setTempSchedule((value) => ({ ...value, m: (value.m + 1) % 60 }));
      if (cursor === 1 && button === 'down') setTempSchedule((value) => ({ ...value, m: (value.m - 1 + 60) % 60 }));
      if (cursor === 2 && (button === 'up' || button === 'down')) {
        const index = AMOUNTS.indexOf(tempSchedule.amount);
        const offset = button === 'up' ? 1 : -1;
        setTempSchedule((value) => ({ ...value, amount: AMOUNTS[(index + offset + AMOUNTS.length) % AMOUNTS.length] }));
      }
      if (cursor === 3 && (button === 'up' || button === 'down')) setTempSchedule((value) => ({ ...value, enabled: !value.enabled }));
      return;
    }

    if (button === 'up') setCursor((value) => (value - 1 + fields) % fields);
    if (button === 'down') setCursor((value) => (value + 1) % fields);
    if (button === 'setup') {
      if (cursor === 4) {
        setSchedules((items) => items.map((item) => (item.id === tempSchedule.id ? tempSchedule : item)));
        setScreen('feeding_list');
        setCursor(lastListCursor);
      } else {
        setIsEditing(true);
      }
    }
  };

  const handleTimeEdit = (button) => {
    const fields = 6;
    if (isEditing) {
      if (button === 'setup') {
        setIsEditing(false);
        return;
      }
      const direction = button === 'up' ? 1 : button === 'down' ? -1 : 0;
      if (!direction) return;
      if (cursor === 0) setEditorDateTime((value) => ({ ...value, year: value.year + direction }));
      if (cursor === 1) setEditorDateTime((value) => ({ ...value, mon: ((value.mon - 1 + direction + 12) % 12) + 1 }));
      if (cursor === 2) setEditorDateTime((value) => ({ ...value, day: ((value.day - 1 + direction + 31) % 31) + 1 }));
      if (cursor === 3) setEditorDateTime((value) => ({ ...value, hour: (value.hour + direction + 24) % 24 }));
      if (cursor === 4) setEditorDateTime((value) => ({ ...value, min: (value.min + direction + 60) % 60 }));
      return;
    }
    if (button === 'up') setCursor((value) => (value - 1 + fields) % fields);
    if (button === 'down') setCursor((value) => (value + 1) % fields);
    if (button === 'setup') {
      if (cursor === 5) {
        const next = new Date(editorDateTime.year, editorDateTime.mon - 1, editorDateTime.day, editorDateTime.hour, editorDateTime.min);
        clockRef.current = next;
        setSystemTime(next);
        setScreen('setup_menu');
        setCursor(1);
      } else {
        setIsEditing(true);
      }
    }
  };

  const handleAudioRec = (button) => {
    const fields = 4;
    if (audioState === 'idle') {
      if (isEditing) {
        if (button === 'setup') {
          setIsEditing(false);
          return;
        }
        if (cursor === 0 && button === 'up') setAudioSettings((value) => ({ ...value, volume: Math.min(100, value.volume + 10) }));
        if (cursor === 0 && button === 'down') setAudioSettings((value) => ({ ...value, volume: Math.max(0, value.volume - 10) }));
        if (cursor === 1 && (button === 'up' || button === 'down')) setAudioSettings((value) => ({ ...value, beep: !value.beep }));
        return;
      }
      if (button === 'up') setCursor((value) => (value - 1 + fields) % fields);
      if (button === 'down') setCursor((value) => (value + 1) % fields);
      if (button === 'setup') {
        if (cursor === 0 || cursor === 1) setIsEditing(true);
        if (cursor === 2) setAudioState('recording');
        if (cursor === 3) {
          if (audioSettings.hasRecording) setAudioState('playing');
          else {
            setAudioState('no_file');
            setTimeout(() => setAudioState('idle'), 2000);
          }
        }
      }
      return;
    }
    if (audioState === 'recording') {
      if (button === 'drawer') setAudioState('idle');
      if (button === 'setup') {
        setAudioState('confirm_save');
        setCursor(1);
      }
      return;
    }
    if (audioState === 'confirm_save') {
      if (button === 'up' || button === 'down') setCursor((value) => (value === 0 ? 1 : 0));
      if (button === 'setup') {
        if (cursor === 1) setAudioSettings((value) => ({ ...value, hasRecording: true }));
        setAudioState('idle');
        setCursor(2);
      }
      if (button === 'drawer') {
        setAudioState('idle');
        setCursor(2);
      }
      return;
    }
    if (audioState === 'playing' || audioState === 'paused') {
      if (button === 'setup') setAudioState((value) => (value === 'playing' ? 'paused' : 'playing'));
      if (button === 'drawer') setAudioState('idle');
    }
  };

  const handleLearningScreen = (button) => {
    if (button === 'drawer') {
      if (rfidStatus === 'detecting' || rfidStatus === 'detected') {
        if (learningTimerRef.current) clearTimeout(learningTimerRef.current);
        setRfidStatus('idle');
        setDetectedCardId(null);
      } else {
        setScreen('main');
      }
      return;
    }
    if (rfidStatus === 'idle' && button === 'learn') {
      setRfidStatus('detecting');
      learningTimerRef.current = setTimeout(() => {
        setDetectedCardId(`CAT-${String(cats.length + 1).padStart(2, '0')}`);
        setRfidStatus('detected');
      }, 2000);
      return;
    }
    if (rfidStatus === 'detected' && button === 'learn') {
      const newId = detectedCardId;
      setCats((items) => items.some((cat) => cat.id === newId) ? items : [
        ...items,
        { id: newId, name: `CAT ${items.length + 1}`, accessToday: 0, lastSeen: '--:--' },
      ]);
      addHistory({ source: 'RFID', detail: `${newId} ADDED`, amount: 0 });
      setRfidStatus('authorized');
      setTimeout(() => {
        setScreen('main');
        setRfidStatus('idle');
      }, 1500);
    }
  };

  const handleManualFeed = (button) => {
    if (manualFeedStep !== 0) return;
    if (button === 'drawer') {
      setScreen('main');
      return;
    }
    if (button === 'up') setCursor((value) => (value - 1 + AMOUNTS.length) % AMOUNTS.length);
    if (button === 'down') setCursor((value) => (value + 1) % AMOUNTS.length);
    if (button !== 'dispense') return;

    manualFeedPortionRef.current = AMOUNTS[cursor];
    setManualFeedStep(1);
    setFeedProgress(0);
    setFeedProcessStep('DISPENSING');
    setQueuedDrawer(false);
    const later = (callback, delay) => {
      const timer = setTimeout(callback, delay);
      manualTimersRef.current.push(timer);
    };
    later(() => {
      setFeedProgress(33);
      later(() => {
        setFeedProgress(66);
        later(() => {
          setFeedProgress(100);
          setFeedProcessStep('DONE');
          recordDispense('MANUAL', manualFeedPortionRef.current);
          later(() => {
            setManualFeedStep(0);
            if (queuedDrawerRef.current) {
              setQueuedDrawer(false);
              setScreen('manual_drawer');
              setDrawerState('opening');
            } else {
              setScreen('main');
            }
          }, 1000);
        }, 1000);
      }, 1000);
    }, 1000);
  };

  const handleManualDrawer = () => {
    setDrawerState('closing');
    setTimeout(() => {
      setDrawerState('closed');
      setScreen('main');
    }, DRAWER_SPEEDS[drawerSpeedIndex].closeMs);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-200 p-8 select-none">
      <div className="bg-white p-6 rounded-[1rem] shadow-xl border border-gray-300 flex flex-col items-center gap-6 transition-all duration-300">
        <div className="relative border border-gray-400 shadow-inner bg-black overflow-hidden" style={{ width: '64.14mm', height: '21.28mm' }}>
          <div style={{ zoom: 0.5664, width: '428px', height: '142px' }}>
            <div
              className="w-[428px] h-[142px] bg-white relative flex flex-col font-sans text-slate-900 overflow-hidden antialiased"
              style={{ textRendering: 'geometricPrecision' }}
            >
              {screen === 'main' && rfidStatus !== 'idle' && (
                <div className={`absolute inset-0 z-50 flex flex-col items-center justify-center bg-white border-8 ${rfidStatus === 'authorized' ? 'border-green-500' : (rfidStatus === 'opening' || rfidStatus === 'feeding') ? 'border-orange-500' : 'border-blue-500'}`}>
                  {rfidStatus === 'detected' && <><div className="text-lg font-bold text-slate-500">ID FOUND</div><div className="text-5xl font-mono font-bold text-slate-900 mb-2">{detectedCardId}</div></>}
                  {rfidStatus === 'authorized' && <><div className="text-sm font-bold text-slate-500 mb-1">ID: {detectedCardId}</div><div className="flex items-center gap-2 mb-2"><Check size={48} className="text-green-600" strokeWidth={4} /><div className="text-4xl font-black text-green-600 tracking-tight">AUTHORIZED</div></div></>}
                  {rfidStatus === 'opening' && <><PackageOpen size={52} className="text-orange-500 mb-1" strokeWidth={2} /><div className="text-3xl font-black text-orange-600 tracking-wide">OPENING...</div></>}
                  {rfidStatus === 'feeding' && <><PackageOpen size={56} className="text-orange-500 mb-1" strokeWidth={2} /><div className="text-3xl font-black text-orange-600">DRAWER OPEN</div><div className="text-sm font-bold text-slate-500 animate-pulse">CAT EATING...</div></>}
                  {rfidStatus === 'closing' && <div className="text-3xl font-black text-slate-500 tracking-wider">CLOSING...</div>}
                </div>
              )}

              {screen === 'main' && (
                <div className="flex-1 flex p-2">
                  <div className="flex-1 flex flex-col justify-center border-r-2 border-slate-200 pr-2">
                    <div className="text-[70px] font-mono font-bold tracking-tighter text-slate-900 leading-[0.85] text-center">{formatTime(systemTime)}</div>
                    <div className="text-center text-sm font-bold text-slate-500 uppercase mt-1 tracking-wide">{formatYear(systemTime).toUpperCase()}</div>
                  </div>
                  <div className="flex-1 pl-3 flex flex-col justify-between">
                    <div className="flex justify-end"><StatusBar online={network.status === 'connected'} /></div>
                    <div className="border-2 border-slate-300 rounded p-1 flex flex-col items-center bg-slate-50">
                      <div className="text-[10px] font-bold text-slate-500 uppercase">NEXT MEAL</div>
                      <div className="text-4xl font-black text-slate-800 font-mono my-1">{nextMeal ? `${String(nextMeal.h).padStart(2, '0')}:${String(nextMeal.m).padStart(2, '0')}` : '--:--'}</div>
                      <div className="text-sm font-bold text-slate-600 bg-white border px-2 rounded">{nextMeal ? `${nextMeal.amount} CUP` : 'NO SCHEDULE'}</div>
                    </div>
                    <div className="text-[10px] font-bold text-green-600 text-right uppercase">UP / DOWN: INFO | READY</div>
                  </div>
                </div>
              )}

              {screen === 'setup_menu' && (
                <div className="flex-1 flex flex-col bg-white h-full">
                  <ScreenHeader title="SETTINGS" />
                  <div className="flex-1 grid grid-cols-2 gap-0">
                    {['SCHEDULE', 'TIME', 'AUDIO', 'DEVICE'].map((item, index) => (
                      <div key={item} className={`border flex flex-col items-center justify-center font-bold transition-all ${cursor === index ? 'border-blue-600 bg-blue-50 text-blue-800 border-2 relative z-10 shadow-inner' : 'bg-white text-slate-900 border-slate-200'}`}>
                        {index === 0 && <Clock size={24} strokeWidth={2.5} />}
                        {index === 1 && <Calendar size={24} strokeWidth={2.5} />}
                        {index === 2 && <Mic size={24} strokeWidth={2.5} />}
                        {index === 3 && <Gauge size={24} strokeWidth={2.5} />}
                        <span className="text-[10px] mt-0.5 uppercase font-bold">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {screen === 'info_menu' && (
                <div className="flex-1 flex flex-col bg-white h-full">
                  <ScreenHeader title="INFO" />
                  <div className="flex-1 grid gap-0" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
                    {INFO_ITEMS.map((item, index) => (
                      <div key={item} className={`border flex flex-col items-center justify-center font-bold transition-all ${cursor === index ? 'border-blue-600 bg-blue-50 text-blue-800 border-2 relative z-10 shadow-inner' : 'bg-white text-slate-900 border-slate-200'}`}>
                        <InfoIcon index={index} />
                        <span className="text-[10px] mt-0.5 uppercase font-bold">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {screen === 'info_status' && (
                <div className="flex-1 flex flex-col bg-white h-full">
                  <ScreenHeader title="STATUS" leftGuide="" />
                  <div className="flex-1 grid grid-cols-2 gap-1 p-1">
                    <div className="border rounded bg-slate-50 flex items-center justify-between px-5"><span className="text-xs font-bold text-slate-500">FOOD EST.</span><span className={`text-2xl font-bold ${foodLevel <= 20 ? 'text-red-600' : 'text-green-600'}`}>{foodLevel}%</span></div>
                    <div className="border rounded bg-slate-50 flex items-center justify-between px-5"><span className="text-xs font-bold text-slate-500">DRAWER</span><span className="text-lg font-bold">{drawerState.toUpperCase()}</span></div>
                    <div className="border rounded bg-slate-50 flex items-center justify-between px-5"><span className="text-xs font-bold text-slate-500">WIFI</span><span className="text-lg font-bold text-green-600">{network.status === 'connected' ? 'ONLINE' : 'WAIT'}</span></div>
                    <div className="border rounded bg-slate-50 flex items-center justify-between px-5"><span className="text-xs font-bold text-slate-500">NEXT</span><span className="text-xl font-mono font-bold">{nextMeal ? `${String(nextMeal.h).padStart(2, '0')}:${String(nextMeal.m).padStart(2, '0')}` : '--:--'}</span></div>
                  </div>
                </div>
              )}

              {screen === 'info_cats' && (
                <div className="flex-1 flex flex-col bg-white h-full">
                  <ScreenHeader title="CATS" leftGuide="" />
                  {selectedCat ? (
                    <div className="flex-1 flex p-2 gap-2">
                      <div className="w-36 border-2 border-blue-500 rounded bg-blue-50 flex flex-col items-center justify-center"><CreditCard size={30} className="text-blue-600" /><span className="text-xl font-bold">{selectedCat.name}</span><span className="text-[9px] font-mono font-bold">{selectedCat.id}</span></div>
                      <div className="flex-1 grid grid-cols-2 gap-1">
                        <div className="border rounded flex flex-col items-center justify-center"><span className="text-[9px] font-bold text-slate-500">ACCESS TODAY</span><span className="text-xl font-bold">{selectedCat.accessToday || 0}</span></div>
                        <div className="border rounded flex flex-col items-center justify-center"><span className="text-[9px] font-bold text-slate-500">CARD</span><span className="text-lg font-bold text-green-600">ACTIVE</span></div>
                        <div className="border rounded flex flex-col items-center justify-center"><span className="text-[9px] font-bold text-slate-500">LAST SEEN</span><span className="text-lg font-mono font-bold">{selectedCat.lastSeen}</span></div>
                        <div className="border rounded flex flex-col items-center justify-center"><span className="text-[9px] font-bold text-slate-500">CAT</span><span className="text-lg font-bold">{infoCatIndex + 1}/{cats.length}</span></div>
                      </div>
                    </div>
                  ) : <div className="flex-1 flex items-center justify-center text-xl font-black text-slate-400">NO CAT CARDS</div>}
                </div>
              )}

              {screen === 'info_today' && (
                <div className="flex-1 flex flex-col bg-white h-full">
                  <ScreenHeader title="TODAY" leftGuide="" />
                  <div className="flex-1 grid grid-cols-2 gap-1 p-1">
                    <div className="border-2 border-blue-500 rounded bg-blue-50 flex flex-col items-center justify-center"><span className="text-[9px] font-bold text-slate-500">FEED COMMANDS</span><span className="text-2xl font-bold text-blue-700">{todayDispenses.length}</span></div>
                    <div className="border rounded bg-slate-50 flex flex-col items-center justify-center"><span className="text-[9px] font-bold text-slate-500">RFID ACCESS</span><span className="text-2xl font-bold text-green-600">{todayAccesses.length}</span></div>
                    <div className="border rounded bg-slate-50 flex flex-col items-center justify-center"><span className="text-[9px] font-bold text-slate-500">DENIED CARDS</span><span className={`text-xl font-bold ${todayDenied.length ? 'text-red-600' : 'text-slate-900'}`}>{todayDenied.length}</span></div>
                    <div className="border rounded bg-slate-50 flex flex-col items-center justify-center"><span className="text-[9px] font-bold text-slate-500">LAST EVENT</span><span className="text-xl font-mono font-bold">{latestTodayEvent ? latestTodayEvent.time : '--:--'}</span></div>
                  </div>
                </div>
              )}

              {screen === 'info_history' && (
                <div className="flex-1 flex flex-col bg-white h-full">
                  <ScreenHeader title="FEED HISTORY" leftGuide="" />
                  <div className="h-[21px] flex items-center px-2 bg-slate-100 text-[9px] font-bold border-b border-slate-300 shrink-0"><div style={{ width: '94px' }}>DATE / TIME</div><div className="flex-1">EVENT</div><div className="w-16 text-right">AMOUNT</div></div>
                  <div className="flex-1 flex overflow-hidden">
                    <div className="flex-1 overflow-hidden" ref={historyListRef}>
                      {feedHistory.length ? feedHistory.map((item, index) => (
                        <div key={item.id} className={`h-[31px] flex items-center px-2 border-b border-slate-200 ${cursor === index ? 'bg-blue-600 text-white' : 'bg-white text-slate-900'}`}>
                          <div className="font-mono text-[9px] font-bold" style={{ width: '94px' }}>{item.date.slice(5)} {item.time}</div>
                          <div className="flex-1 truncate"><div className="text-[9px] font-bold">{item.source}</div><div className="text-[8px] font-bold">{item.detail}</div></div>
                          <div className="w-16 text-right text-sm font-bold">{item.amount || item.status}</div>
                        </div>
                      )) : <div className="flex-1 flex items-center justify-center text-xl font-black text-slate-400">NO EVENTS</div>}
                    </div>
                    <div className="w-2 bg-slate-100 border-l border-slate-200 h-full relative"><div className="w-full bg-slate-400 absolute rounded transition-all duration-300" style={getThumbStyle(feedHistory.length, 3, cursor)}></div></div>
                  </div>
                </div>
              )}

              {screen === 'info_alerts' && (
                <div className="flex-1 flex flex-col bg-white h-full">
                  <ScreenHeader title="ALERTS" leftGuide="" />
                  {alerts.length ? <div className="flex-1 flex flex-col p-1 gap-1">{alerts.slice(0, 3).map((alert, index) => <div key={alert} className="flex-1 flex items-center border-2 border-red-200 bg-red-50 px-5"><FileWarning size={22} className="text-red-600 mr-1" /><span className="text-sm font-black text-red-600">{alert}</span>{index === 2 && alerts.length > 3 && <span className="text-xs font-bold text-red-500"> +{alerts.length - 3}</span>}</div>)}</div> : <div className="flex-1 flex flex-col items-center justify-center"><Check size={48} className="text-green-600" strokeWidth={3} /><div className="text-2xl font-black text-green-600">ALL CLEAR</div><div className="text-xs font-bold text-slate-500">NO ACTIVE ALERTS</div></div>}
                </div>
              )}

              {screen === 'info_care' && (
                <div className="flex-1 flex flex-col bg-white h-full">
                  <ScreenHeader title="CARE" leftGuide="MARK (SETUP)" />
                  <div className="flex-1 grid grid-cols-2 gap-1 p-1">
                    <div className={`border-2 rounded flex flex-col items-center justify-center ${cursor === 0 ? 'border-blue-600 bg-blue-50 text-blue-800' : 'border-slate-200'}`}><Trash2 size={22} /><span className="text-xs font-black">CLEANED</span><span className="text-[9px] font-bold">{cleanAge} DAYS AGO</span></div>
                    <div className={`border-2 rounded flex flex-col items-center justify-center ${cursor === 1 ? 'border-blue-600 bg-blue-50 text-blue-800' : 'border-slate-200'}`}><PackageOpen size={22} /><span className="text-xs font-black">REFILLED</span><span className="text-[9px] font-bold">{refillAge} DAYS AGO</span></div>
                    <div className="border rounded bg-slate-50 flex items-center justify-between px-5" style={{ gridColumn: '1 / 3' }}><span className="text-xs font-bold text-slate-500">FOOD EXPIRY</span><span className={`text-lg font-black ${expiryDays <= 3 ? 'text-red-600' : 'text-green-600'}`}>{expiryDays >= 0 ? `${expiryDays} DAYS` : 'EXPIRED'}</span></div>
                  </div>
                </div>
              )}

              {screen === 'device_menu' && (
                <div className="flex-1 flex flex-col bg-white h-full">
                  <ScreenHeader title="DEVICE" />
                  <div className="flex-1 flex overflow-hidden">
                    <div className="flex-1 overflow-hidden" ref={deviceListRef}>
                      {DEVICE_ITEMS.map((item, index) => (
                        <div key={item} className={`flex items-center justify-between px-5 border ${cursor === index ? 'border-blue-600 bg-blue-50 text-blue-800 border-2 relative z-10 shadow-inner' : 'border-slate-200'}`} style={{ height: '38px' }}>
                          <div className="flex items-center gap-3"><DeviceIcon index={index} /><span className="text-sm font-black">{item}</span></div>
                          <span className="font-mono text-sm font-black">{index === 0 ? DRAWER_SPEEDS[drawerSpeedIndex].label : index === 1 ? (calibrated ? 'OK' : 'CHECK') : index === 2 ? (network.status === 'connected' ? 'ONLINE' : 'WAIT') : '>'}</span>
                        </div>
                      ))}
                    </div>
                    <div className="w-2 bg-slate-100 border-l border-slate-200 h-full relative"><div className="w-full bg-slate-400 absolute rounded transition-all duration-300" style={getThumbStyle(DEVICE_ITEMS.length, 3, cursor)}></div></div>
                  </div>
                </div>
              )}

              {screen === 'drawer_speed' && (
                <div className="flex-1 flex flex-col bg-white h-full">
                  <ScreenHeader title="DRAWER SPEED" leftGuide="SAVE (SETUP)" />
                  <div className="flex-1 flex flex-col items-center justify-center text-center"><div className="text-[9px] font-bold text-slate-400 tracking-widest">UP / DOWN TO CHANGE</div><div className="flex items-center gap-5 my-0.5"><ChevronDown size={27} className="text-slate-500" /><div className="w-36 text-3xl font-black tracking-wider text-blue-700">{DRAWER_SPEEDS[tempDrawerSpeedIndex].label}</div><ChevronUp size={27} className="text-slate-500" /></div><div className="text-[10px] font-mono font-bold text-slate-500">OPEN {(DRAWER_SPEEDS[tempDrawerSpeedIndex].openMs / 1000).toFixed(1)}s / CLOSE {(DRAWER_SPEEDS[tempDrawerSpeedIndex].closeMs / 1000).toFixed(1)}s</div></div>
                </div>
              )}

              {screen === 'calibration' && (
                <div className="flex-1 flex flex-col bg-white h-full">
                  <ScreenHeader title="CALIBRATION" leftGuide={calibrationStep === 1 ? '' : calibrationStep === 2 ? 'DONE (SETUP)' : 'START (SETUP)'} />
                  <div className="flex-1 flex flex-col items-center justify-center text-center">
                    {calibrationStep === 0 && <><RotateCw size={38} className="text-blue-600 mb-1" /><div className="text-2xl font-black">EMPTY THE DRAWER</div><div className="text-xs font-bold text-slate-500">THEN PRESS SETUP</div><div className="text-[9px] font-mono font-bold text-slate-400 mt-1">LAST {lastCalibration}</div></>}
                    {calibrationStep === 1 && <><RotateCw size={42} className="text-blue-600 animate-pulse mb-1" /><div className="text-2xl font-black text-blue-600">CALIBRATING...</div><div className="text-xs font-bold text-slate-500">DO NOT TOUCH DRAWER</div></>}
                    {calibrationStep === 2 && <><Check size={48} className="text-green-600" strokeWidth={3} /><div className="text-2xl font-black text-green-600">CALIBRATED</div><div className="text-xs font-bold text-slate-500">SENSOR ZEROED</div></>}
                  </div>
                </div>
              )}

              {screen === 'network' && (
                <div className="flex-1 flex flex-col bg-white h-full">
                  <ScreenHeader title="NETWORK" leftGuide="RETRY (SETUP)" />
                  <div className="flex-1 grid grid-cols-2 gap-1 p-1">
                    <div className="border rounded bg-slate-50 flex flex-col items-center justify-center"><span className="text-[9px] font-bold text-slate-500">STATUS</span><span className={`text-lg font-black ${network.status === 'connected' ? 'text-green-600' : 'text-blue-600 animate-pulse'}`}>{network.status === 'connected' ? 'CONNECTED' : 'CONNECTING'}</span></div>
                    <div className="border rounded bg-slate-50 flex flex-col items-center justify-center"><span className="text-[9px] font-bold text-slate-500">SIGNAL</span><span className="text-xl font-black">{network.signal}%</span></div>
                    <div className="border rounded bg-slate-50 flex flex-col items-center justify-center"><span className="text-[9px] font-bold text-slate-500">SSID</span><span className="text-sm font-black">{network.ssid}</span></div>
                    <div className="border rounded bg-slate-50 flex flex-col items-center justify-center"><span className="text-[9px] font-bold text-slate-500">IP ADDRESS</span><span className="text-sm font-mono font-black">{network.ip}</span></div>
                  </div>
                </div>
              )}

              {screen === 'feeding_list' && (
                <div className="flex-1 flex flex-col bg-white h-full">
                  <ScreenHeader title="SCHEDULE" />
                  <div className="h-[21px] flex items-center px-2 bg-slate-100 text-[9px] font-bold border-b border-slate-300 shrink-0"><div className="w-8 text-center">ON</div><div className="flex-1 text-center">TIME</div><div className="w-16 text-center">AMT</div><div className="w-2"></div></div>
                  <div className="flex-1 flex overflow-hidden"><div className="flex-1 overflow-hidden" ref={listRef}>{schedules.map((item, index) => <div key={item.id} className={`h-[31px] flex items-center px-2 border-b border-slate-200 ${cursor === index ? 'bg-blue-600 text-white' : 'bg-white text-slate-900'}`}><div className="w-8 flex justify-center">{item.enabled ? <Check size={18} strokeWidth={3} /> : <X size={18} strokeWidth={3} />}</div><div className="flex-1 font-mono text-2xl font-bold text-center leading-none mt-0.5">{String(item.h).padStart(2, '0')}:{String(item.m).padStart(2, '0')}</div><div className="w-16 text-center font-bold text-sm">{item.amount}</div></div>)}</div><div className="w-2 bg-slate-100 border-l border-slate-200 h-full relative"><div className="w-full bg-slate-400 absolute rounded transition-all duration-300" style={getThumbStyle(schedules.length, 3, cursor)}></div></div></div>
                </div>
              )}

              {screen === 'feeding_edit' && tempSchedule && (
                <div className="flex-1 flex flex-col bg-white">
                  <ScreenHeader title={`EDIT SLOT ${tempSchedule.id}`} />
                  <div className="flex-1 flex items-center px-2"><div className="flex items-center"><div className={`text-5xl font-mono font-black p-1 ${cursor === 0 ? (isEditing ? 'bg-red-500 text-white animate-pulse' : 'bg-blue-600 text-white') : 'text-slate-900'}`}>{String(tempSchedule.h).padStart(2, '0')}</div><div className="text-3xl mx-1 font-bold">:</div><div className={`text-5xl font-mono font-black p-1 ${cursor === 1 ? (isEditing ? 'bg-red-500 text-white animate-pulse' : 'bg-blue-600 text-white') : 'text-slate-900'}`}>{String(tempSchedule.m).padStart(2, '0')}</div></div><div className="w-0.5 h-16 bg-slate-200 mx-3"></div><div className="flex-1 flex flex-col gap-1"><div className={`flex justify-between items-center border-2 px-1 h-9 ${cursor === 2 ? (isEditing ? 'border-red-500 bg-red-50' : 'border-blue-600 bg-blue-50') : 'border-slate-200'}`}><span className="text-[10px] font-bold">AMT</span><span className={`font-bold text-xl ${isEditing && cursor === 2 ? 'text-red-600' : ''}`}>{tempSchedule.amount}</span></div><div className={`flex justify-between items-center border-2 px-1 h-9 ${cursor === 3 ? (isEditing ? 'border-red-500 bg-red-50' : 'border-blue-600 bg-blue-50') : 'border-slate-200'}`}><span className="text-[10px] font-bold">ACT</span><span className={`font-bold text-xl ${tempSchedule.enabled ? 'text-green-600' : 'text-red-500'}`}>{tempSchedule.enabled ? 'ON' : 'OFF'}</span></div></div></div>
                  <div className={`h-8 flex items-center justify-center font-bold text-sm border-t-2 border-slate-200 ${cursor === 4 ? 'bg-green-600 text-white' : 'bg-slate-50 text-slate-400'}`}>SAVE</div>
                </div>
              )}

              {screen === 'time_edit' && (
                <div className="flex-1 flex flex-col bg-white">
                  <ScreenHeader title="DATE & TIME" />
                  <div className="flex-1 flex flex-col justify-center gap-1 p-1"><div className="flex justify-center gap-1 items-end w-full px-4 mb-1">{[['YYYY', editorDateTime.year], ['MM', String(editorDateTime.mon).padStart(2, '0')], ['DD', String(editorDateTime.day).padStart(2, '0')]].map(([label, value], index) => <div key={label} className={`flex-1 flex flex-col items-center p-0.5 border rounded ${cursor === index ? (isEditing ? 'border-red-500 bg-red-50' : 'border-blue-600 bg-blue-50') : 'border-slate-200'}`}><span className="text-[8px] text-slate-400 font-bold leading-none">{label}</span><span className="text-sm font-mono font-bold leading-none">{value}</span></div>)}</div><div className="flex justify-center gap-2 items-center"><div className={`text-4xl font-mono font-black ${cursor === 3 ? (isEditing ? 'bg-red-500 text-white animate-pulse' : 'bg-blue-600 text-white px-2') : 'text-slate-900'}`}>{String(editorDateTime.hour).padStart(2, '0')}</div><span className="text-2xl font-bold">:</span><div className={`text-4xl font-mono font-black ${cursor === 4 ? (isEditing ? 'bg-red-500 text-white animate-pulse' : 'bg-blue-600 text-white px-2') : 'text-slate-900'}`}>{String(editorDateTime.min).padStart(2, '0')}</div></div></div>
                  <div className={`h-7 flex items-center justify-center font-bold text-xs border-t shrink-0 ${cursor === 5 ? 'bg-green-600 text-white' : 'text-slate-400'}`}>SAVE CHANGE</div>
                </div>
              )}

              {screen === 'audio_rec' && (
                <div className="flex-1 flex flex-col bg-white relative">
                  <ScreenHeader title={audioState === 'idle' ? 'AUDIO CONFIG' : audioState === 'recording' ? 'RECORDING...' : 'PLAYBACK'} />
                  {audioState === 'idle' && <div className="flex-1 grid grid-cols-2 gap-0"><div className={`border flex flex-col justify-center items-center ${cursor === 0 ? (isEditing ? 'border-red-500' : 'border-blue-600 bg-blue-50') : 'border-slate-200'}`}><div className="text-[9px] font-bold text-slate-500">VOLUME</div><span className={`font-bold text-2xl ${isEditing && cursor === 0 ? 'text-red-500' : ''}`}>{audioSettings.volume}</span></div><div className={`border flex flex-col justify-center items-center ${cursor === 1 ? (isEditing ? 'border-red-500' : 'border-blue-600 bg-blue-50') : 'border-slate-200'}`}><div className="text-[9px] font-bold text-slate-500">BEEP</div><span className={`font-bold text-2xl ${audioSettings.beep ? 'text-green-600' : 'text-slate-400'} ${isEditing && cursor === 1 ? 'animate-pulse' : ''}`}>{audioSettings.beep ? 'ON' : 'OFF'}</span></div><div className={`border flex flex-col items-center justify-center ${cursor === 2 ? 'border-blue-600 bg-blue-50' : 'border-slate-200'}`}><Mic size={24} /><span className="text-[10px] font-bold mt-1">RECORD</span></div><div className={`border flex flex-col items-center justify-center ${cursor === 3 ? 'border-blue-600 bg-blue-50' : 'border-slate-200'} ${!audioSettings.hasRecording ? 'opacity-50' : ''}`}><PlayCircle size={24} /><span className="text-[10px] font-bold mt-1">PLAY</span></div></div>}
                  {audioState === 'recording' && <div className="flex-1 flex flex-col items-center justify-center bg-red-50"><Mic size={40} className="text-red-600 animate-pulse mb-2" /><div className="text-xl font-black text-red-600">RECORDING...</div><div className="text-[9px] font-bold mt-2">OK:STOP / BACK:CANCEL</div></div>}
                  {audioState === 'confirm_save' && <div className="flex-1 flex flex-col items-center justify-center bg-white"><div className="text-lg font-bold mb-2">SAVE RECORD?</div><div className="flex gap-4 w-full justify-center px-2"><div className={`flex items-center justify-center w-24 py-1 border-2 rounded ${cursor === 1 ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 text-slate-400'}`}><span className="font-bold text-xs mr-1">YES</span><Check size={14} /></div><div className={`flex items-center justify-center w-24 py-1 border-2 rounded ${cursor === 0 ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 text-slate-400'}`}><span className="font-bold text-xs mr-1">NO</span><X size={14} /></div></div></div>}
                  {(audioState === 'playing' || audioState === 'paused') && <div className={`flex-1 flex flex-col items-center justify-center ${audioState === 'playing' ? 'bg-blue-50' : 'bg-gray-100'}`}>{audioState === 'playing' ? <PlayCircle size={40} className="text-blue-600 mb-2" /> : <PauseCircle size={40} className="text-slate-500 mb-2" />}<div className="text-xl font-black">{audioState === 'playing' ? 'PLAYING...' : 'PAUSED'}</div><div className="text-[9px] font-bold mt-2">OK:{audioState === 'playing' ? 'PAUSE' : 'RESUME'} / BACK:STOP</div></div>}
                  {audioState === 'no_file' && <div className="flex-1 flex flex-col items-center justify-center bg-yellow-50"><FileWarning size={40} className="text-yellow-600 mb-2" /><div className="text-lg font-black text-yellow-700">NO FILE FOUND</div></div>}
                </div>
              )}

              {screen === 'about' && (
                <div className="flex-1 flex flex-col bg-white">
                  <ScreenHeader title="DEVICE INFO" leftGuide="" />
                  <div className="flex-1 p-1"><div className="grid grid-cols-2 gap-1 p-1 h-full"><div className="flex flex-col justify-center items-center border rounded bg-slate-50"><span className="text-xs font-bold text-slate-400">NAME</span><span className="font-black text-sm">FEEDER</span></div><div className="flex flex-col justify-center items-center border rounded bg-slate-50"><span className="text-xs font-bold text-slate-400">MODEL</span><span className="font-black text-sm">SF-2025</span></div><div className="flex flex-col justify-center items-center border rounded bg-slate-50"><span className="text-xs font-bold text-slate-400">FW / CYCLES</span><span className="font-black text-sm">v1.2.0 / {motorCycles}</span></div><div className="flex flex-col justify-center items-center border rounded bg-slate-50"><span className="text-xs font-bold text-slate-400">SERIAL</span><span className="font-black text-sm">X998877</span></div></div></div>
                </div>
              )}

              {screen === 'learning' && (
                <div className="flex-1 flex flex-col bg-white"><ScreenHeader title="LEARNING" leftGuide="" /><div className="flex-1 flex flex-col justify-center items-center p-2 text-center">{rfidStatus === 'idle' && <><CreditCard size={48} className="text-slate-900 mb-1" /><div className="font-black text-xl">ADD CARD</div><div className="text-xs text-slate-500 font-bold bg-slate-100 px-2 rounded">PRESS LEARN</div></>}{rfidStatus === 'detecting' && <div className="text-3xl font-black text-blue-600 animate-pulse">SCANNING...</div>}{rfidStatus === 'detected' && <><div className="text-xl font-bold">FOUND ID</div><div className="font-mono text-2xl font-black bg-slate-100 px-2 my-1">{detectedCardId}</div><div className="text-xs font-bold bg-black text-white px-2 py-1 rounded">PRESS LEARN TO SAVE</div></>}{rfidStatus === 'authorized' && <><Check size={56} className="text-green-600" /><div className="font-black text-2xl text-green-600">SAVED!</div></>}</div></div>
              )}

              {screen === 'manual_feed' && (
                <div className="flex-1 flex flex-col bg-white"><ScreenHeader title="MANUAL FEED" leftGuide="" /><div className="flex-1 flex flex-col justify-center items-center p-2 text-center">{manualFeedStep === 0 ? <><div className="text-xs font-bold text-slate-500 mb-1">AMOUNT</div><div className="flex items-center gap-4"><ChevronDown size={28} /><div className="text-5xl font-black font-mono">{AMOUNTS[cursor]}</div><ChevronUp size={28} /></div><div className="mt-2 text-[9px] font-bold bg-orange-600 text-white px-3 py-1 rounded">PRESS FEED TO START</div></> : <><div className="font-black text-2xl mb-1">{feedProcessStep}</div><div className="w-48 h-5 bg-slate-200 rounded-full overflow-hidden border border-slate-300 relative"><div className="h-full bg-blue-600 transition-all duration-300 ease-linear" style={{ width: `${feedProgress}%` }}></div><div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-slate-700 mix-blend-multiply">{feedProgress}%</div></div></>}</div></div>
              )}

              {screen === 'manual_drawer' && (
                <div className="flex-1 flex flex-col bg-white"><ScreenHeader title={`DRAWER - ${DRAWER_SPEEDS[drawerSpeedIndex].label}`} showGuides={false} /><div className="flex-1 flex flex-col justify-center items-center p-2 text-center">{drawerState === 'opening' && <div className="text-4xl font-black text-slate-500 tracking-wider">OPENING...</div>}{drawerState === 'open' && <><div className="text-5xl font-black text-red-600 mb-1">OPEN</div><div className="text-xs font-bold bg-black text-white px-4 py-1 rounded">PRESS OPEN TO CLOSE</div></>}{drawerState === 'closing' && <div className="text-4xl font-black text-slate-500 tracking-wider">CLOSING...</div>}</div></div>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-between gap-3 w-full max-w-[428px]">
          <PhysButton icon={<Settings size={18} />} label="SETUP" onClick={() => handleButton('setup')} color="blue" />
          <PhysButton icon={<CreditCard size={18} />} label="LEARN" onClick={() => handleButton('learn')} color="purple" />
          <PhysButton icon={<RotateCw size={18} />} label="FEED" onClick={() => handleButton('dispense')} color="orange" />
          <PhysButton icon={<PackageOpen size={18} />} label="OPEN" onClick={() => handleButton('drawer')} color="red" />
          <PhysButton icon={<ChevronUp size={20} />} label="UP" onClick={() => handleButton('up')} />
          <PhysButton icon={<ChevronDown size={20} />} label="DOWN" onClick={() => handleButton('down')} />
        </div>

        <div className="text-center">
          <div className="text-gray-400 font-bold tracking-widest text-xs">SMART FEEDER PRO</div>
          <div className="text-[10px] text-gray-300 font-mono mt-1">Real Size Mode: 64.14 x 21.28 mm</div>
        </div>
      </div>
    </div>
  );
};

export default SmartPetFeederLandscape;
