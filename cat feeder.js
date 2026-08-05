import React, { useState, useEffect, useRef } from 'react';
import { Battery, Wifi, Settings, CreditCard, RotateCw, PackageOpen, ChevronUp, ChevronDown, Clock, Check, X, Info, Volume2, Trash2, Calendar, Mic, PlayCircle, PauseCircle, Save, XCircle, FileWarning, Gauge } from 'lucide-react';

// --- SUB COMPONENTS ---

const StatusBar = () => (
  <div className="flex gap-2 text-slate-800 items-center">
      <Wifi size={14} strokeWidth={2} />
      <Battery size={14} strokeWidth={2} />
  </div>
);

const ScreenHeader = ({ title, showGuides = true, leftGuide = "OK (SETUP)", rightGuide = "BACK (OPEN)" }) => (
    <div className="h-7 bg-slate-900 text-white flex items-center justify-between px-2 shrink-0">
        <div className="flex items-center gap-1 text-[9px] font-bold text-green-400 w-24">
            {showGuides && leftGuide !== "" && (
                <>
                    <Settings size={12} strokeWidth={3} />
                    <span>{leftGuide}</span>
                </>
            )}
        </div>
        
        <div className="font-bold text-sm uppercase tracking-wider text-center flex-1 truncate text-slate-200">
            {title}
        </div>
        
        <div className="flex items-center justify-end gap-1 text-[9px] font-bold text-red-400 w-24">
            {showGuides && rightGuide !== "" && (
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
  )
};

// --- MAIN COMPONENT ---

const DRAWER_SPEEDS = [
  { label: 'SLOW', openMs: 2500, closeMs: 2800 },
  { label: 'NORMAL', openMs: 1500, closeMs: 1800 },
  { label: 'FAST', openMs: 900, closeMs: 1200 },
];

const SmartPetFeederLandscape = () => {
  // --- STATE ---
  const [screen, setScreen] = useState('main'); 
  const [cursor, setCursor] = useState(0);
  const [isEditing, setIsEditing] = useState(false); 
  
  // RFID & Feeding States
  const [rfidStatus, setRfidStatus] = useState('idle'); 
  const [detectedCardId, setDetectedCardId] = useState(null);
  
  // TIME MANAGEMENT
  const [systemTime, setSystemTime] = useState(new Date()); 
  
  // Save cursor position
  const [lastListCursor, setLastListCursor] = useState(0);

  // Audio State
  const [audioState, setAudioState] = useState('idle');

  // Queue Logic
  const [queuedDrawer, setQueuedDrawer] = useState(false);
  
  // Refs
  const learningTimerRef = useRef(null);
  const simulationTimerRef = useRef(null);
  const listRef = useRef(null);
  const queuedDrawerRef = useRef(false);

  // DATA
  const [schedules, setSchedules] = useState([
    { id: 1, h: 7, m: 0, amount: '1/2', enabled: true },
    { id: 2, h: 12, m: 0, amount: '1/4', enabled: true },
    { id: 3, h: 18, m: 0, amount: '1/2', enabled: true },
    { id: 4, h: 22, m: 0, amount: '1/4', enabled: false },
  ]);
  
  const [tempSchedule, setTempSchedule] = useState(null);
  const [editorDateTime, setEditorDateTime] = useState({ year: 2025, mon: 1, day: 1, hour: 0, min: 0 });
  const [audioSettings, setAudioSettings] = useState({ volume: 80, beep: true, hasRecording: false });
  
  // Feed Logic
  const [manualFeedStep, setManualFeedStep] = useState(0); 
  const [feedProcessStep, setFeedProcessStep] = useState(''); 
  const [feedProgress, setFeedProgress] = useState(0); 

  // Drawer Logic
  const [drawerState, setDrawerState] = useState('closed');
  const [drawerSpeedIndex, setDrawerSpeedIndex] = useState(1);
  const [tempDrawerSpeedIndex, setTempDrawerSpeedIndex] = useState(1);

  const AMOUNTS = ['1/16', '1/8', '1/4', '1/2', '1'];

  // --- HELPERS ---
  const formatTime = (date) => date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const formatYear = (date) => date.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });

  const getScrollThumbStyle = () => {
      const totalItems = schedules.length;
      const visibleItems = 3;
      if (totalItems <= visibleItems) return { display: 'none' };
      const heightPercent = (visibleItems / totalItems) * 100;
      const maxTop = 100 - heightPercent;
      const topPercent = (cursor / (totalItems - 1)) * maxTop;
      return { height: `${heightPercent}%`, top: `${topPercent}%` };
  };

  // --- EFFECTS ---

  // Internal Clock Tick
  useEffect(() => {
    const timer = setInterval(() => {
        setSystemTime(prevTime => new Date(prevTime.getTime() + 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync Editor
  useEffect(() => {
      if (screen === 'time_edit' && !isEditing) {
          setEditorDateTime({
              year: systemTime.getFullYear(),
              mon: systemTime.getMonth() + 1,
              day: systemTime.getDate(),
              hour: systemTime.getHours(),
              min: systemTime.getMinutes()
          });
      }
  }, [screen]);

  // RFID Simulation
  useEffect(() => {
    if (screen === 'main') {
      if (simulationTimerRef.current) clearTimeout(simulationTimerRef.current);

      const triggerCycle = () => {
          const isValid = Math.random() > 0.3; 
          const activeDrawerSpeed = DRAWER_SPEEDS[drawerSpeedIndex];
          
          if (isValid) {
              setDetectedCardId('CAT-01'); 
              setRfidStatus('authorized');
              setTimeout(() => {
                  setRfidStatus('opening');
                  setTimeout(() => {
                      setRfidStatus('feeding');
                      setTimeout(() => {
                          setRfidStatus('closing');
                          setTimeout(() => {
                              setRfidStatus('idle');
                              simulationTimerRef.current = setTimeout(triggerCycle, 15000 + Math.random() * 10000);
                          }, activeDrawerSpeed.closeMs);
                      }, 5000);
                  }, activeDrawerSpeed.openMs);
              }, 800);
          } else {
              setDetectedCardId('UNKNOWN');
              setRfidStatus('detected');
              setTimeout(() => {
                  setRfidStatus('idle');
                  simulationTimerRef.current = setTimeout(triggerCycle, 15000 + Math.random() * 10000);
              }, 2000);
          }
      };

      simulationTimerRef.current = setTimeout(triggerCycle, 8000 + Math.random() * 5000);

      return () => {
          if (simulationTimerRef.current) clearTimeout(simulationTimerRef.current);
      };
    } else {
        setRfidStatus('idle');
    }
  }, [screen, drawerSpeedIndex]);

  // Scroll Logic
  useEffect(() => {
    if (listRef.current) {
        if (listRef.current.children[cursor]) {
             listRef.current.children[cursor].scrollIntoView({block: 'nearest'});
        }
    }
  }, [cursor, screen]);
  
  // Feed Queue Logic
  useEffect(() => { queuedDrawerRef.current = queuedDrawer; }, [queuedDrawer]);
  
  useEffect(() => {
      if (screen === 'manual_drawer' && drawerState === 'opening') {
          const t = setTimeout(() => setDrawerState('open'), DRAWER_SPEEDS[drawerSpeedIndex].openMs);
          return () => clearTimeout(t);
      }
  }, [screen, drawerState, drawerSpeedIndex]);

  // --- BUTTON HANDLER ---
  const handleButton = (btn) => {
    if (drawerState === 'open') {
        if (btn === 'drawer' || btn === 'open') { handleManualDrawer(btn); }
        return; 
    }

    if (btn === 'dispense') {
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

    if (btn === 'learn') {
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
        if (btn === 'drawer') { setQueuedDrawer(true); }
        return; 
    }

    if (screen === 'audio_rec' && audioState !== 'idle') {
        handleAudioRec(btn);
        return;
    }
    
    if (screen === 'learning') {
        handleLearningScreen(btn);
        return;
    }

    if (btn === 'drawer' && !isEditing) {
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
       if (screen === 'about') {
           setScreen('device_menu');
           setCursor(1);
           return;
       }
       if (screen === 'feeding_list' || screen === 'time_edit' || screen === 'audio_rec' || screen === 'device_menu') {
           setScreen('setup_menu'); 
           if (screen === 'feeding_list') setCursor(0);
           if (screen === 'time_edit') setCursor(1);
           if (screen === 'audio_rec') setCursor(2);
           if (screen === 'device_menu') setCursor(3);
           setAudioState('idle'); 
           return;
       }
       
       if (screen === 'setup_menu') { setScreen('main'); return; }
       if (screen === 'manual_drawer') { setScreen('main'); return; }
       if (screen === 'manual_feed' && manualFeedStep === 0) { setScreen('main'); return; }
    }

    switch (screen) {
      case 'main': handleMainScreen(btn); break;
      case 'setup_menu': handleSetupMenu(btn); break;
      case 'feeding_list': handleFeedingList(btn); break;
      case 'feeding_edit': handleFeedingEdit(btn); break;
      case 'time_edit': handleTimeEdit(btn); break;
      case 'audio_rec': handleAudioRec(btn); break;
      case 'device_menu': handleDeviceMenu(btn); break;
      case 'drawer_speed': handleDrawerSpeed(btn); break;
      case 'manual_feed': handleManualFeed(btn); break;
      case 'manual_drawer': handleManualDrawer(btn); break;
    }
  };

  // --- SUB HANDLERS ---
  const handleMainScreen = (btn) => {
    switch (btn) {
      case 'setup': setScreen('setup_menu'); setCursor(0); break;
      case 'drawer': setScreen('manual_drawer'); setDrawerState('opening'); break;
    }
  };

  const handleSetupMenu = (btn) => {
    switch (btn) {
      case 'up': setCursor(c => (c - 1 + 4) % 4); break;
      case 'down': setCursor(c => (c + 1) % 4); break;
      case 'setup': 
        if (cursor === 0) setScreen('feeding_list');
        if (cursor === 1) setScreen('time_edit');
        if (cursor === 2) setScreen('audio_rec');
        if (cursor === 3) setScreen('device_menu');
        setCursor(0);
        break;
    }
  };

  const handleDeviceMenu = (btn) => {
    switch (btn) {
      case 'up': setCursor(c => (c - 1 + 2) % 2); break;
      case 'down': setCursor(c => (c + 1) % 2); break;
      case 'setup':
        if (cursor === 0) {
            setTempDrawerSpeedIndex(drawerSpeedIndex);
            setScreen('drawer_speed');
        } else {
            setScreen('about');
        }
        break;
    }
  };

  const handleDrawerSpeed = (btn) => {
    if (btn === 'up') setTempDrawerSpeedIndex(i => (i + 1) % DRAWER_SPEEDS.length);
    if (btn === 'down') setTempDrawerSpeedIndex(i => (i - 1 + DRAWER_SPEEDS.length) % DRAWER_SPEEDS.length);
    if (btn === 'setup') {
        setDrawerSpeedIndex(tempDrawerSpeedIndex);
        setScreen('device_menu');
        setCursor(0);
    }
  };

  const handleFeedingList = (btn) => {
    const listLen = schedules.length; 
    switch (btn) {
      case 'up': setCursor(c => (c - 1 + listLen) % listLen); break;
      case 'down': setCursor(c => (c + 1) % listLen); break;
      case 'setup': 
        setLastListCursor(cursor); 
        setTempSchedule({ ...schedules[cursor] });
        setScreen('feeding_edit');
        setCursor(0); 
        setIsEditing(false);
        break;
    }
  };

  const handleFeedingEdit = (btn) => {
    const fields = 5; 
    if (isEditing) {
        if (btn === 'setup') { setIsEditing(false); return; }
        if (cursor === 0) { if (btn === 'up') setTempSchedule(s => ({...s, h: (s.h + 1) % 24})); if (btn === 'down') setTempSchedule(s => ({...s, h: (s.h - 1 + 24) % 24})); }
        else if (cursor === 1) { if (btn === 'up') setTempSchedule(s => ({...s, m: (s.m + 1) % 60})); if (btn === 'down') setTempSchedule(s => ({...s, m: (s.m - 1 + 60) % 60})); }
        else if (cursor === 2) { const idx = AMOUNTS.indexOf(tempSchedule.amount); if (btn === 'up') setTempSchedule(s => ({...s, amount: AMOUNTS[(idx + 1) % AMOUNTS.length]})); if (btn === 'down') setTempSchedule(s => ({...s, amount: AMOUNTS[(idx - 1 + AMOUNTS.length) % AMOUNTS.length]})); }
        else if (cursor === 3) { if (btn === 'up' || btn === 'down') setTempSchedule(s => ({...s, enabled: !s.enabled})); }
    } else {
        if (btn === 'up') setCursor(c => (c - 1 + fields) % fields);
        if (btn === 'down') setCursor(c => (c + 1) % fields);
        if (btn === 'setup') {
            if (cursor === 4) { // SAVE ACTION
                setSchedules(prev => {
                    const newArr = [...prev];
                    const idx = newArr.findIndex(s => s.id === tempSchedule.id);
                    if (idx !== -1) newArr[idx] = tempSchedule;
                    return newArr;
                });
                setScreen('feeding_list');
                setCursor(lastListCursor); 
            } else {
                setIsEditing(true);
            }
        }
    }
  };

  const handleTimeEdit = (btn) => {
      const fields = 6; 
      if (isEditing) {
          if (btn === 'setup') { setIsEditing(false); return; }
          if (btn === 'up') {
              if (cursor === 0) setEditorDateTime(d => ({...d, year: d.year + 1}));
              if (cursor === 1) setEditorDateTime(d => ({...d, mon: (d.mon % 12) + 1}));
              if (cursor === 2) setEditorDateTime(d => ({...d, day: (d.day % 31) + 1}));
              if (cursor === 3) setEditorDateTime(d => ({...d, hour: (d.hour + 1) % 24}));
              if (cursor === 4) setEditorDateTime(d => ({...d, min: (d.min + 1) % 60}));
          }
          if (btn === 'down') {
              if (cursor === 0) setEditorDateTime(d => ({...d, year: d.year - 1}));
              if (cursor === 1) setEditorDateTime(d => ({...d, mon: d.mon - 1 === 0 ? 12 : d.mon - 1}));
              if (cursor === 2) setEditorDateTime(d => ({...d, day: d.day - 1 === 0 ? 31 : d.day - 1}));
              if (cursor === 3) setEditorDateTime(d => ({...d, hour: (d.hour - 1 + 24) % 24}));
              if (cursor === 4) setEditorDateTime(d => ({...d, min: (d.min - 1 + 60) % 60}));
          }
      } else {
          if (btn === 'up') setCursor(c => (c - 1 + fields) % fields);
          if (btn === 'down') setCursor(c => (c + 1) % fields);
          if (btn === 'setup') {
              if (cursor === 5) { 
                  // Commit changes to System Time
                  const newTime = new Date(editorDateTime.year, editorDateTime.mon - 1, editorDateTime.day, editorDateTime.hour, editorDateTime.min);
                  setSystemTime(newTime);
                  setScreen('setup_menu'); 
                  setCursor(1);
              } else { 
                  setIsEditing(true); 
              }
          }
      }
  };

  const handleAudioRec = (btn) => {
      const fields = 4;
      if (audioState === 'idle') {
          if (isEditing) {
              if (btn === 'setup') { setIsEditing(false); return; }
              if (cursor === 0) {
                  if (btn === 'up') setAudioSettings(s => ({...s, volume: Math.min(100, s.volume + 10)}));
                  if (btn === 'down') setAudioSettings(s => ({...s, volume: Math.max(0, s.volume - 10)}));
              }
              if (cursor === 1) {
                  if (btn === 'up' || btn === 'down') setAudioSettings(s => ({...s, beep: !s.beep}));
              }
          } else {
              if (btn === 'up') setCursor(c => (c - 1 + fields) % fields);
              if (btn === 'down') setCursor(c => (c + 1) % fields);
              
              if (btn === 'setup') {
                  if (cursor === 0 || cursor === 1) { setIsEditing(true); }
                  if (cursor === 2) { setAudioState('recording'); }
                  if (cursor === 3) {
                      if (audioSettings.hasRecording) { setAudioState('playing'); } 
                      else { setAudioState('no_file'); setTimeout(() => setAudioState('idle'), 2000); }
                  }
              }
          }
      } 
      else if (audioState === 'recording') {
          if (btn === 'drawer') { setAudioState('idle'); }
          if (btn === 'setup') { setAudioState('confirm_save'); setCursor(1); }
      }
      else if (audioState === 'confirm_save') {
          if (btn === 'up' || btn === 'down') { setCursor(c => c === 0 ? 1 : 0); }
          if (btn === 'setup') { 
              if (cursor === 1) { setAudioSettings(s => ({...s, hasRecording: true})); } 
              setAudioState('idle');
              setCursor(2);
          }
          if (btn === 'drawer') { setAudioState('idle'); setCursor(2); }
      }
      else if (audioState === 'playing' || audioState === 'paused') {
          if (btn === 'setup') { setAudioState(s => s === 'playing' ? 'paused' : 'playing'); }
          if (btn === 'drawer') { setAudioState('idle'); }
      }
  };

  const handleLearningScreen = (btn) => {
    if (btn === 'drawer') { 
        if (rfidStatus === 'detecting' || rfidStatus === 'detected') {
             if (learningTimerRef.current) {
                 clearTimeout(learningTimerRef.current);
                 learningTimerRef.current = null;
             }
             setRfidStatus('idle');
             setDetectedCardId(null);
        } else {
             setScreen('main');
        }
        return;
    }

    if (rfidStatus === 'idle' && btn === 'learn') { 
        setRfidStatus('detecting');
        learningTimerRef.current = setTimeout(() => { 
            setDetectedCardId('NEW-CAT'); 
            setRfidStatus('detected'); 
        }, 2000);
    } else if (rfidStatus === 'detected' && btn === 'learn') { 
        setRfidStatus('authorized'); 
        setTimeout(() => { setScreen('main'); setRfidStatus('idle'); }, 1500);
    }
  };

  const handleManualFeed = (btn) => {
    if (manualFeedStep === 0) { 
        if (btn === 'drawer') { setScreen('main'); return; }
        if (btn === 'up') setCursor(c => (c - 1 + AMOUNTS.length) % AMOUNTS.length);
        if (btn === 'down') setCursor(c => (c + 1) % AMOUNTS.length);
        if (btn === 'dispense') { 
            setManualFeedStep(1);
            setFeedProgress(0); 
            setFeedProcessStep('DISPENSING'); 
            setQueuedDrawer(false); 
            
            setTimeout(() => {
                setFeedProgress(33);
                setTimeout(() => {
                    setFeedProgress(66);
                    setTimeout(() => {
                        setFeedProgress(100);
                        setFeedProcessStep('DONE');
                        setTimeout(() => {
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
        }
    }
  };

  const handleManualDrawer = (btn) => {
      if (drawerState === 'open') {
          if (btn === 'drawer' || btn === 'open') { 
              setDrawerState('closing');
              setTimeout(() => {
                  setDrawerState('closed');
                  setScreen('main');
              }, DRAWER_SPEEDS[drawerSpeedIndex].closeMs);
          }
      }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-200 p-8 select-none">

      {/* DEVICE BODY */}
      <div className="bg-white p-6 rounded-[1rem] shadow-xl border border-gray-300 flex flex-col items-center gap-6 transition-all duration-300">

        {/* SCREEN CONTAINER */}
        <div className="relative border border-gray-400 shadow-inner bg-black overflow-hidden" style={{ width: '64.14mm', height: '21.28mm' }}>
            <div style={{ zoom: 0.5664, width: '428px', height: '142px' }}>
                <div
                    className="w-[428px] h-[142px] bg-white relative flex flex-col font-sans text-slate-900 overflow-hidden antialiased"
                    style={{ textRendering: 'geometricPrecision' }}
                >

                    {/* RFID OVERLAY */}
                    {screen === 'main' && rfidStatus !== 'idle' && (
                        <div className={`absolute inset-0 z-50 flex flex-col items-center justify-center bg-white border-8 ${rfidStatus === 'authorized' ? 'border-green-500' : (rfidStatus === 'opening' || rfidStatus === 'feeding') ? 'border-orange-500' : 'border-blue-500'}`}>
                            {rfidStatus === 'detected' && <><div className="text-lg font-bold text-slate-500">ID FOUND</div><div className="text-5xl font-mono font-bold text-slate-900 mb-2">{detectedCardId}</div></>}
                            {rfidStatus === 'authorized' && (
                                <div className="flex flex-col items-center justify-center">
                                    <div className="text-sm font-bold text-slate-500 mb-1">ID: {detectedCardId}</div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <Check size={48} className="text-green-600" strokeWidth={4} />
                                        <div className="text-4xl font-black text-green-600 tracking-tight">AUTHORIZED</div>
                                    </div>
                                </div>
                            )}
                            {rfidStatus === 'opening' && <>
                                <PackageOpen size={52} className="text-orange-500 mb-1" strokeWidth={2}/>
                                <div className="text-3xl font-black text-orange-600 tracking-wide">OPENING...</div>
                            </>}
                            {rfidStatus === 'feeding' && <>
                                <PackageOpen size={56} className="text-orange-500 mb-1" strokeWidth={2}/>
                                <div className="text-3xl font-black text-orange-600">DRAWER OPEN</div>
                                <div className="text-sm font-bold text-slate-500 animate-pulse">CAT EATING...</div>
                            </>}
                            {rfidStatus === 'closing' && <><div className="text-3xl font-black text-slate-500 tracking-wider">CLOSING...</div></>}
                        </div>
                    )}

                    {/* MAIN */}
                    {screen === 'main' && (
                    <div className="flex-1 flex p-2">
                        <div className="flex-1 flex flex-col justify-center border-r-2 border-slate-200 pr-2">
                            <div className="text-[70px] font-mono font-bold tracking-tighter text-slate-900 leading-[0.85] text-center">{formatTime(systemTime)}</div>
                            <div className="text-center text-sm font-bold text-slate-500 uppercase mt-1 tracking-wide">{formatYear(systemTime).toUpperCase()}</div>
                        </div>
                        <div className="flex-1 pl-3 flex flex-col justify-between">
                            <div className="flex justify-end"><StatusBar /></div>
                            <div className="border-2 border-slate-300 rounded p-1 flex flex-col items-center bg-slate-50">
                                <div className="text-[10px] font-bold text-slate-500 uppercase">NEXT MEAL</div>
                                <div className="text-4xl font-black text-slate-800 font-mono my-1">12:00</div>
                                <div className="text-sm font-bold text-slate-600 bg-white border px-2 rounded">1/4 CUP</div>
                            </div>
                            <div className="text-[10px] font-bold text-green-600 text-right uppercase">● SYSTEM READY</div>
                        </div>
                    </div>
                    )}

                    {/* SETTINGS */}
                    {screen === 'setup_menu' && (
                    <div className="flex-1 flex flex-col bg-white h-full">
                        <ScreenHeader title="SETTINGS" />
                        <div className="flex-1 grid grid-cols-2 gap-0">
                            {['SCHEDULE', 'TIME', 'AUDIO', 'DEVICE'].map((item, idx) => (
                                <div key={idx} className={`border flex flex-col items-center justify-center font-bold transition-all ${cursor === idx ? 'border-blue-600 bg-blue-50 text-blue-800 border-2 relative z-10 shadow-inner' : 'bg-white text-slate-900 border-slate-200'}`}>
                                    {idx === 0 && <Clock size={24} strokeWidth={2.5}/>}
                                    {idx === 1 && <Calendar size={24} strokeWidth={2.5}/>}
                                    {idx === 2 && <Mic size={24} strokeWidth={2.5}/>}
                                    {idx === 3 && <Gauge size={24} strokeWidth={2.5}/>}
                                    <span className="text-[10px] mt-0.5 uppercase font-bold">{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    )}

                    {/* DEVICE MENU */}
                    {screen === 'device_menu' && (
                    <div className="flex-1 flex flex-col bg-white h-full">
                        <ScreenHeader title="DEVICE" />
                        <div className="flex-1 flex flex-col">
                            <div className={`flex-1 flex items-center justify-between px-5 border ${cursor === 0 ? 'border-blue-600 bg-blue-50 text-blue-800 border-2 relative z-10 shadow-inner' : 'border-slate-200'}`}>
                                <div className="flex items-center gap-3">
                                    <Gauge size={25} strokeWidth={2.5}/>
                                    <span className="text-sm font-black">DRAWER SPEED</span>
                                </div>
                                <span className="font-mono text-lg font-black">{DRAWER_SPEEDS[drawerSpeedIndex].label}</span>
                            </div>
                            <div className={`flex-1 flex items-center justify-between px-5 border ${cursor === 1 ? 'border-blue-600 bg-blue-50 text-blue-800 border-2 relative z-10 shadow-inner' : 'border-slate-200'}`}>
                                <div className="flex items-center gap-3">
                                    <Info size={25} strokeWidth={2.5}/>
                                    <span className="text-sm font-black">DEVICE INFO</span>
                                </div>
                                <ChevronUp size={18} className="rotate-90" />
                            </div>
                        </div>
                    </div>
                    )}

                    {/* DRAWER SPEED */}
                    {screen === 'drawer_speed' && (
                    <div className="flex-1 flex flex-col bg-white h-full">
                        <ScreenHeader title="DRAWER SPEED" leftGuide="SAVE (SETUP)" rightGuide="BACK (OPEN)" />
                        <div className="flex-1 flex flex-col items-center justify-center text-center">
                            <div className="text-[9px] font-bold text-slate-400 tracking-widest">UP / DOWN TO CHANGE</div>
                            <div className="flex items-center gap-5 my-0.5">
                                <ChevronDown size={27} className="text-slate-500"/>
                                <div className="w-36 text-3xl font-black tracking-wider text-blue-700">{DRAWER_SPEEDS[tempDrawerSpeedIndex].label}</div>
                                <ChevronUp size={27} className="text-slate-500"/>
                            </div>
                            <div className="text-[10px] font-mono font-bold text-slate-500">
                                OPEN {(DRAWER_SPEEDS[tempDrawerSpeedIndex].openMs / 1000).toFixed(1)}s&nbsp;&nbsp;/&nbsp;&nbsp;CLOSE {(DRAWER_SPEEDS[tempDrawerSpeedIndex].closeMs / 1000).toFixed(1)}s
                            </div>
                        </div>
                    </div>
                    )}

                    {/* FEEDING LIST */}
                    {screen === 'feeding_list' && (
                    <div className="flex-1 flex flex-col bg-white h-full">
                        <ScreenHeader title="SCHEDULE" />
                        <div className="h-[21px] flex items-center px-2 bg-slate-100 text-[9px] font-bold border-b border-slate-300 shrink-0">
                            <div className="w-8 text-center">ON</div>
                            <div className="flex-1 text-center">TIME</div>
                            <div className="w-16 text-center">AMT</div>
                            <div className="w-2"></div>
                        </div>
                        <div className="flex-1 flex overflow-hidden">
                            <div className="flex-1 overflow-hidden" ref={listRef}>
                                {schedules.map((s, idx) => (
                                    <div key={s.id} className={`h-[31px] flex items-center px-2 border-b border-slate-200 ${cursor === idx ? 'bg-blue-600 text-white' : 'bg-white text-slate-900'}`}>
                                        <div className="w-8 flex justify-center">{s.enabled ? <Check size={18} strokeWidth={3} /> : <X size={18} strokeWidth={3} />}</div>
                                        <div className="flex-1 font-mono text-2xl font-bold text-center leading-none mt-0.5">{String(s.h).padStart(2,'0')}:{String(s.m).padStart(2,'0')}</div>
                                        <div className="w-16 text-center font-bold text-sm">{s.amount}</div>
                                    </div>
                                ))}
                            </div>
                            <div className="w-2 bg-slate-100 border-l border-slate-200 h-full relative">
                                <div className="w-full bg-slate-400 absolute rounded transition-all duration-300" style={getScrollThumbStyle()}></div>
                            </div>
                        </div>
                    </div>
                    )}

                    {/* FEEDING EDIT */}
                    {screen === 'feeding_edit' && tempSchedule && (
                    <div className="flex-1 flex flex-col bg-white">
                        <ScreenHeader title={`EDIT SLOT ${tempSchedule.id}`} />
                        <div className="flex-1 flex items-center px-2">
                            <div className="flex items-center">
                                <div className={`text-5xl font-mono font-black p-1 ${cursor === 0 ? (isEditing ? 'bg-red-500 text-white animate-pulse' : 'bg-blue-600 text-white') : 'text-slate-900'}`}>{String(tempSchedule.h).padStart(2,'0')}</div>
                                <div className="text-3xl mx-1 font-bold">:</div>
                                <div className={`text-5xl font-mono font-black p-1 ${cursor === 1 ? (isEditing ? 'bg-red-500 text-white animate-pulse' : 'bg-blue-600 text-white') : 'text-slate-900'}`}>{String(tempSchedule.m).padStart(2,'0')}</div>
                            </div>
                            <div className="w-0.5 h-16 bg-slate-200 mx-3"></div>
                            <div className="flex-1 flex flex-col gap-1">
                                <div className={`flex justify-between items-center border-2 px-1 h-9 ${cursor === 2 ? (isEditing ? 'border-red-500 bg-red-50' : 'border-blue-600 bg-blue-50') : 'border-slate-200'}`}>
                                    <span className="text-[10px] font-bold">AMT</span>
                                    <span className={`font-bold text-xl ${isEditing && cursor === 2 ? 'text-red-600' : ''}`}>{tempSchedule.amount}</span>
                                </div>
                                <div className={`flex justify-between items-center border-2 px-1 h-9 ${cursor === 3 ? (isEditing ? 'border-red-500 bg-red-50' : 'border-blue-600 bg-blue-50') : 'border-slate-200'}`}>
                                    <span className="text-[10px] font-bold">ACT</span>
                                    <span className={`font-bold text-xl ${tempSchedule.enabled ? 'text-green-600' : 'text-red-500'}`}>{tempSchedule.enabled ? 'ON' : 'OFF'}</span>
                                </div>
                            </div>
                        </div>
                        <div className={`h-8 flex items-center justify-center font-bold text-sm border-t-2 border-slate-200 ${cursor === 4 ? 'bg-green-600 text-white' : 'bg-slate-50 text-slate-400'}`}>SAVE</div>
                    </div>
                    )}

                    {/* TIME EDIT */}
                    {screen === 'time_edit' && (
                    <div className="flex-1 flex flex-col bg-white">
                        <ScreenHeader title="DATE & TIME" />
                        <div className="flex-1 flex flex-col justify-center gap-1 p-1">
                            <div className="flex justify-center gap-1 items-end w-full px-4 mb-1">
                                <div className={`flex-1 flex flex-col items-center p-0.5 border rounded ${cursor === 0 ? (isEditing ? 'border-red-500 bg-red-50' : 'border-blue-600 bg-blue-50') : 'border-slate-200'}`}>
                                    <span className="text-[8px] text-slate-400 font-bold leading-none">YYYY</span><span className="text-sm font-mono font-bold leading-none">{editorDateTime.year}</span>
                                </div>
                                <div className={`flex-1 flex flex-col items-center p-0.5 border rounded ${cursor === 1 ? (isEditing ? 'border-red-500 bg-red-50' : 'border-blue-600 bg-blue-50') : 'border-slate-200'}`}>
                                    <span className="text-[8px] text-slate-400 font-bold leading-none">MM</span><span className="text-sm font-mono font-bold leading-none">{String(editorDateTime.mon).padStart(2,'0')}</span>
                                </div>
                                <div className={`flex-1 flex flex-col items-center p-0.5 border rounded ${cursor === 2 ? (isEditing ? 'border-red-500 bg-red-50' : 'border-blue-600 bg-blue-50') : 'border-slate-200'}`}>
                                    <span className="text-[8px] text-slate-400 font-bold leading-none">DD</span><span className="text-sm font-mono font-bold leading-none">{String(editorDateTime.day).padStart(2,'0')}</span>
                                </div>
                            </div>
                            <div className="flex justify-center gap-2 items-center">
                                <div className={`text-4xl font-mono font-black ${cursor === 3 ? (isEditing ? 'bg-red-500 text-white animate-pulse' : 'bg-blue-600 text-white px-2') : 'text-slate-900'}`}>{String(editorDateTime.hour).padStart(2,'0')}</div>
                                <span className="text-2xl font-bold">:</span>
                                <div className={`text-4xl font-mono font-black ${cursor === 4 ? (isEditing ? 'bg-red-500 text-white animate-pulse' : 'bg-blue-600 text-white px-2') : 'text-slate-900'}`}>{String(editorDateTime.min).padStart(2,'0')}</div>
                            </div>
                        </div>
                        <div className={`h-7 flex items-center justify-center font-bold text-xs border-t shrink-0 ${cursor === 5 ? 'bg-green-600 text-white' : 'text-slate-400'}`}>SAVE CHANGE</div>
                    </div>
                    )}

                    {/* AUDIO & REC */}
                    {screen === 'audio_rec' && (
                    <div className="flex-1 flex flex-col bg-white relative">
                        <ScreenHeader title={audioState === 'idle' ? "AUDIO CONFIG" : (audioState === 'recording' ? "RECORDING..." : "PLAYBACK")} />

                        {audioState === 'idle' && (
                        <div className="flex-1 grid grid-cols-2 gap-0">
                            <div className={`border flex flex-col justify-center items-center ${cursor === 0 ? (isEditing ? 'border-red-500' : 'border-blue-600 bg-blue-50') : 'border-slate-200'}`}>
                                <div className="text-[9px] font-bold text-slate-500">VOLUME</div>
                                <span className={`font-bold text-2xl ${isEditing && cursor === 0 ? 'text-red-500' : ''}`}>{audioSettings.volume}</span>
                            </div>
                            <div className={`border flex flex-col justify-center items-center ${cursor === 1 ? (isEditing ? 'border-red-500' : 'border-blue-600 bg-blue-50') : 'border-slate-200'}`}>
                                <div className="text-[9px] font-bold text-slate-500">BEEP</div>
                                <span className={`font-bold text-2xl ${audioSettings.beep ? 'text-green-600' : 'text-slate-400'} ${isEditing && cursor === 1 ? 'animate-pulse' : ''}`}>{audioSettings.beep ? 'ON' : 'OFF'}</span>
                            </div>
                            <div className={`border flex flex-col items-center justify-center ${cursor === 2 ? 'border-blue-600 bg-blue-50' : 'border-slate-200'}`}>
                                <div className="flex flex-col items-center"><Mic size={24}/><span className="text-[10px] font-bold mt-1">RECORD</span></div>
                            </div>
                            <div className={`border flex flex-col items-center justify-center ${cursor === 3 ? 'border-blue-600 bg-blue-50' : 'border-slate-200'} ${!audioSettings.hasRecording ? 'opacity-50' : ''}`}>
                                <div className="flex flex-col items-center"><PlayCircle size={24}/><span className="text-[10px] font-bold mt-1">PLAY</span></div>
                            </div>
                        </div>
                        )}

                        {audioState === 'recording' && (
                            <div className="flex-1 flex flex-col items-center justify-center bg-red-50">
                                <Mic size={40} className="text-red-600 animate-pulse mb-2"/>
                                <div className="text-xl font-black text-red-600">RECORDING...</div>
                                <div className="text-[9px] font-bold mt-2">OK:STOP / BACK:CANCEL</div>
                            </div>
                        )}

                        {audioState === 'confirm_save' && (
                            <div className="flex-1 flex flex-col items-center justify-center bg-white">
                                <div className="text-lg font-bold mb-2">SAVE RECORD?</div>
                                <div className="flex gap-4 w-full justify-center px-2">
                                    <div className={`flex items-center justify-center w-24 py-1 border-2 rounded ${cursor === 1 ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 text-slate-400'}`}>
                                        <span className="font-bold text-xs mr-1">YES</span> <Check size={14}/>
                                    </div>
                                    <div className={`flex items-center justify-center w-24 py-1 border-2 rounded ${cursor === 0 ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 text-slate-400'}`}>
                                        <span className="font-bold text-xs mr-1">NO</span> <X size={14}/>
                                    </div>
                                </div>
                            </div>
                        )}

                        {(audioState === 'playing' || audioState === 'paused') && (
                            <div className={`flex-1 flex flex-col items-center justify-center ${audioState === 'playing' ? 'bg-blue-50' : 'bg-gray-100'}`}>
                                {audioState === 'playing' ? <PlayCircle size={40} className="text-blue-600 mb-2"/> : <PauseCircle size={40} className="text-slate-500 mb-2"/>}
                                <div className="text-xl font-black">{audioState === 'playing' ? 'PLAYING...' : 'PAUSED'}</div>
                                <div className="text-[9px] font-bold mt-2">OK:{audioState === 'playing' ? 'PAUSE' : 'RESUME'} / BACK:STOP</div>
                            </div>
                        )}

                        {audioState === 'no_file' && (
                            <div className="flex-1 flex flex-col items-center justify-center bg-yellow-50">
                                <FileWarning size={40} className="text-yellow-600 mb-2"/>
                                <div className="text-lg font-black text-yellow-700">NO FILE FOUND</div>
                            </div>
                        )}
                    </div>
                    )}

                    {/* INFO */}
                    {screen === 'about' && (
                    <div className="flex-1 flex flex-col bg-white">
                        <ScreenHeader title="DEVICE INFO" />
                        <div className="flex-1 p-1">
                            <div className="grid grid-cols-2 gap-1 p-1 h-full">
                                <div className="flex flex-col justify-center items-center border rounded bg-slate-50">
                                    <span className="text-xs font-bold text-slate-400">NAME</span>
                                    <span className="font-black text-sm">FEEDER</span>
                                </div>
                                <div className="flex flex-col justify-center items-center border rounded bg-slate-50">
                                    <span className="text-xs font-bold text-slate-400">MODEL</span>
                                    <span className="font-black text-sm">SF-2025</span>
                                </div>
                                <div className="flex flex-col justify-center items-center border rounded bg-slate-50">
                                    <span className="text-xs font-bold text-slate-400">FW VER</span>
                                    <span className="font-black text-sm">v1.2.0</span>
                                </div>
                                <div className="flex flex-col justify-center items-center border rounded bg-slate-50">
                                    <span className="text-xs font-bold text-slate-400">SERIAL</span>
                                    <span className="font-black text-sm">X998877</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    )}

                    {/* LEARNING MODE */}
                    {screen === 'learning' && (
                        <div className="flex-1 flex flex-col bg-white">
                            <ScreenHeader title="LEARNING" leftGuide="" rightGuide="BACK (OPEN)" />
                            <div className="flex-1 flex flex-col justify-center items-center p-2 text-center">
                                {rfidStatus === 'idle' && <><CreditCard size={48} className="text-slate-900 mb-1"/><div className="font-black text-xl">ADD CARD</div><div className="text-xs text-slate-500 font-bold bg-slate-100 px-2 rounded">PRESS LEARN</div></>}
                                {rfidStatus === 'detecting' && <><div className="text-3xl font-black text-blue-600 animate-pulse">SCANNING...</div></>}
                                {rfidStatus === 'detected' && <><div className="text-xl font-bold">FOUND ID</div><div className="font-mono text-2xl font-black bg-slate-100 px-2 my-1">{detectedCardId}</div><div className="text-xs font-bold bg-black text-white px-2 py-1 rounded">PRESS LEARN TO SAVE</div></>}
                                {rfidStatus === 'authorized' && <><Check size={56} className="text-green-600"/><div className="font-black text-2xl text-green-600">SAVED!</div></>}
                            </div>
                        </div>
                    )}

                    {/* MANUAL FEED */}
                    {screen === 'manual_feed' && (
                        <div className="flex-1 flex flex-col bg-white">
                            <ScreenHeader title="MANUAL FEED" leftGuide="" rightGuide="BACK (OPEN)" />
                            <div className="flex-1 flex flex-col justify-center items-center p-2 text-center">
                                {manualFeedStep === 0 ? (
                                    <>
                                        <div className="text-xs font-bold text-slate-500 mb-1">AMOUNT</div>
                                        <div className="flex items-center gap-4">
                                            <ChevronDown size={28}/>
                                            <div className="text-5xl font-black font-mono">{AMOUNTS[cursor]}</div>
                                            <ChevronUp size={28}/>
                                        </div>
                                        <div className="mt-2 text-[9px] font-bold bg-orange-600 text-white px-3 py-1 rounded">PRESS FEED TO START</div>
                                    </>
                                ) : (
                                    <>
                                        <div className="font-black text-2xl mb-1">{feedProcessStep}</div>
                                        {/* PROGRESS BAR 33% STEPS */}
                                        <div className="w-48 h-5 bg-slate-200 rounded-full overflow-hidden border border-slate-300 relative">
                                            <div
                                                className="h-full bg-blue-600 transition-all duration-300 ease-linear"
                                                style={{width: `${feedProgress}%`}}
                                            ></div>
                                            <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-slate-700 mix-blend-multiply">
                                                {feedProgress}%
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    )}

                    {/* MANUAL DRAWER */}
                    {screen === 'manual_drawer' && (
                        <div className="flex-1 flex flex-col bg-white">
                            <ScreenHeader title={`DRAWER • ${DRAWER_SPEEDS[drawerSpeedIndex].label}`} showGuides={false} />
                            <div className="flex-1 flex flex-col justify-center items-center p-2 text-center">
                                {drawerState === 'opening' && <div className="text-4xl font-black text-slate-500 tracking-wider">OPENING...</div>}
                                {drawerState === 'open' && <><div className="text-5xl font-black text-red-600 mb-1">OPEN</div><div className="text-xs font-bold bg-black text-white px-4 py-1 rounded">PRESS OPEN TO CLOSE</div></>}
                                {drawerState === 'closing' && <div className="text-4xl font-black text-slate-500 tracking-wider">CLOSING...</div>}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>

        {/* BUTTONS */}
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
            <div className="text-[10px] text-gray-300 font-mono mt-1">
                Real Size Mode: 64.14 x 21.28 mm
            </div>
        </div>

      </div>

    </div>
  );
};

export default SmartPetFeederLandscape;
