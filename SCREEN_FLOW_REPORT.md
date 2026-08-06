# Smart Pet Feeder UI - Screen and Flow Report

Generated: 2026-08-06

## 1. Scope

This report documents every UI screen and state in the 2.9-inch Smart Pet Feeder simulator.

Hardware assumptions:

- Physical display size: 64.14 x 21.28 mm.
- Logical UI canvas: 428 x 142 px.
- Physical controls: SETUP, LEARN, FEED, OPEN, UP, and DOWN.
- The device has RFID access control.
- The device does not have a weighing sensor.
- The UI must not claim how many grams a cat ate.
- Portion values represent feed commands, not confirmed consumption.
- RFID events represent access attempts, not confirmed eating.

## 2. Physical Controls

| Button | Global purpose | Important conditions |
|---|---|---|
| SETUP | Open Settings, select a menu item, edit a value, or confirm an action | Behavior depends on the active screen |
| LEARN | Open RFID learning mode | Ignored while Manual Feed is active |
| FEED | Open Manual Feed and start dispensing | Ignored while RFID learning is active |
| OPEN | Open/close the drawer or go back | During dispensing, OPEN queues the drawer action |
| UP | Move to the previous item or increase a value | On Main, opens INFO at CARE |
| DOWN | Move to the next item or decrease a value | On Main, opens INFO at STATUS |

Global safety rules:

- While the automatic RFID sequence is active on Main, navigation is locked.
- While the drawer is physically open, only OPEN can close it.
- While the drawer is opening or closing, other controls are ignored.
- While Manual Feed is dispensing, OPEN does not interrupt the motor; it queues drawer opening.

## 3. Complete Screen Inventory

| No. | Screen key | Display title | Purpose |
|---:|---|---|---|
| 1 | `main` | Main clock | Clock, next meal, status icons, and entry to INFO/Settings |
| 2 | `setup_menu` | SETTINGS | Main 2 x 2 settings menu |
| 3 | `feeding_list` | SCHEDULE | List four scheduled feed slots |
| 4 | `feeding_edit` | EDIT SLOT | Edit time, portion, enabled state, and save |
| 5 | `time_edit` | DATE & TIME | Edit the simulator date and time |
| 6 | `audio_rec` | AUDIO CONFIG | Volume, beep, record, and playback controls |
| 7 | `device_menu` | DEVICE | Essential technical settings list |
| 8 | `drawer_speed` | DRAWER SPEED | Select slow, normal, or fast movement |
| 9 | `calibration` | CALIBRATION | Run the drawer/sensor zeroing sequence |
| 10 | `network` | NETWORK | View Wi-Fi state and retry connection |
| 11 | `about` | DEVICE INFO | Model, firmware, cycles, and serial information |
| 12 | `info_menu` | INFO | Main 3 x 2 information menu |
| 13 | `info_status` | STATUS | Food estimate, drawer, Wi-Fi, and next meal |
| 14 | `info_cats` | CATS | Registered RFID cat profile and access state |
| 15 | `info_today` | TODAY | Daily summary of machine activity |
| 16 | `info_history` | FEED HISTORY | Scrollable detailed event log |
| 17 | `info_alerts` | ALERTS | Active warnings or all-clear state |
| 18 | `info_care` | CARE | Cleaning, refill, and food-expiry maintenance |
| 19 | `learning` | LEARNING | Scan and save a new RFID card |
| 20 | `manual_feed` | MANUAL FEED | Select a portion and run the dispensing motor |
| 21 | `manual_drawer` | DRAWER | Open and close the physical drawer |

Overlay and sub-states:

| Parent | State | Purpose |
|---|---|---|
| `main` | RFID authorized | Show a valid card result |
| `main` | RFID detected/denied | Show an unknown card result |
| `main` | RFID opening | Show drawer opening progress |
| `main` | RFID feeding | Show that access is currently open |
| `main` | RFID closing | Show drawer closing progress |
| `audio_rec` | recording | Capture an audio message |
| `audio_rec` | confirm_save | Confirm or discard the recording |
| `audio_rec` | playing | Play the saved message |
| `audio_rec` | paused | Pause playback |
| `audio_rec` | no_file | Inform the user that no recording exists |
| `calibration` | ready | Ask the user to empty the drawer |
| `calibration` | running | Lock input while calibration runs |
| `calibration` | complete | Confirm successful calibration |
| `manual_feed` | selection | Select the feed portion |
| `manual_feed` | dispensing | Show 0/33/66/100 percent progress |
| `manual_drawer` | opening | Drawer motor is opening |
| `manual_drawer` | open | Drawer is open and waiting for OPEN |
| `manual_drawer` | closing | Drawer motor is closing |

## 4. Master Navigation Flow

```mermaid
flowchart TD
    M["MAIN"]
    S["SETTINGS"]
    I["INFO"]
    L["LEARNING"]
    F["MANUAL FEED"]
    D["MANUAL DRAWER"]

    M -->|"SETUP"| S
    M -->|"DOWN: select STATUS"| I
    M -->|"UP: select CARE"| I
    M -->|"LEARN"| L
    M -->|"FEED"| F
    M -->|"OPEN"| D

    S -->|"OPEN"| M
    I -->|"OPEN"| M
    L -->|"OPEN"| M
    F -->|"OPEN before dispensing"| M
    D -->|"OPEN after close"| M

    S -->|"LEARN"| L
    S -->|"FEED"| F
    I -->|"LEARN"| L
    I -->|"FEED"| F
```

## 5. Main Screen

Screen key: `main`

Displayed information:

- Current simulator time and date.
- Next enabled schedule time and portion.
- Wi-Fi and battery icons.
- `UP / DOWN: INFO | READY` navigation hint.
- RFID overlay when an automatic access cycle is active.

| Button | Result |
|---|---|
| SETUP | Open `setup_menu` with SCHEDULE selected |
| DOWN | Open `info_menu` with STATUS selected |
| UP | Open `info_menu` with CARE selected |
| LEARN | Open `learning` |
| FEED | Open `manual_feed` |
| OPEN | Open `manual_drawer` and begin opening |

```mermaid
flowchart LR
    M["MAIN"]
    M -->|"SETUP"| S["SETTINGS"]
    M -->|"DOWN"| IS["INFO / STATUS"]
    M -->|"UP"| IC["INFO / CARE"]
    M -->|"LEARN"| L["LEARNING"]
    M -->|"FEED"| F["MANUAL FEED"]
    M -->|"OPEN"| D["DRAWER OPENING"]
```

## 6. INFO Menu and Screens

INFO order:

`STATUS -> CATS -> TODAY -> HISTORY -> ALERTS -> CARE`

DOWN from CARE returns to Main. UP from STATUS returns to Main.

```mermaid
flowchart LR
    M1["MAIN"] -->|"DOWN"| S["STATUS"]
    S -->|"DOWN"| C["CATS"]
    C -->|"DOWN"| T["TODAY"]
    T -->|"DOWN"| H["HISTORY"]
    H -->|"DOWN"| A["ALERTS"]
    A -->|"DOWN"| R["CARE"]
    R -->|"DOWN"| M2["MAIN"]

    M2 -->|"UP"| R
    R -->|"UP"| A
    A -->|"UP"| H
    H -->|"UP"| T
    T -->|"UP"| C
    C -->|"UP"| S
    S -->|"UP"| M1
```

### 6.1 INFO Menu

Screen key: `info_menu`

| Button | Result |
|---|---|
| UP | Select the previous item; STATUS returns to Main |
| DOWN | Select the next item; CARE returns to Main |
| SETUP | Open the selected INFO screen |
| OPEN | Return to Main |

### 6.2 STATUS

Screen key: `info_status`

Displayed information:

- Estimated food level based on commanded portions.
- Drawer state: CLOSED, OPENING, OPEN, or CLOSING.
- Wi-Fi state.
- Next enabled feed time.

| Button | Result |
|---|---|
| OPEN | Return to INFO with STATUS selected |

Data limitation: `FOOD EST.` is an estimate, not a weight measurement.

### 6.3 CATS

Screen key: `info_cats`

Displayed information:

- Cat name.
- RFID card ID.
- Card active state.
- Access count today.
- Last access time.
- Current cat index and total registered cats.

| Button | Result |
|---|---|
| UP | Show the previous registered cat |
| DOWN | Show the next registered cat |
| OPEN | Return to INFO with CATS selected |

Data limitation: access means the RFID-controlled drawer opened. It does not confirm eating.

### 6.4 TODAY

Screen key: `info_today`

Displayed information:

- Feed command count today.
- Authorized RFID access count today.
- Denied RFID card count today.
- Time of the latest event today.

| Button | Result |
|---|---|
| OPEN | Return to INFO with TODAY selected |

TODAY is a summary. HISTORY contains the detailed events.

### 6.5 HISTORY

Screen key: `info_history`

Displayed information:

- Event date and time.
- Source: SCHEDULE, MANUAL, RFID, CARE, or DEVICE.
- Event description.
- Commanded portion or result state.
- Scroll thumb when more than three events exist.

| Button | Result |
|---|---|
| UP | Select and scroll to the previous event |
| DOWN | Select and scroll to the next event |
| OPEN | Return to INFO with HISTORY selected |

Example valid records:

- `SCHEDULE / DISPENSE / 1/2 CUP`
- `MANUAL / DISPENSE / 1/4 CUP`
- `RFID / MILO ACCESSED / OK`
- `RFID / UNKNOWN CARD / DENIED`

### 6.6 ALERTS

Screen key: `info_alerts`

Possible alerts:

- Low estimated food level.
- Cleaning overdue.
- Food close to expiry or expired.
- Network offline.
- Calibration required.

| Button | Result |
|---|---|
| OPEN | Return to INFO with ALERTS selected |

When no alerts exist, the screen shows `ALL CLEAR`.

### 6.7 CARE

Screen key: `info_care`

Displayed information:

- Days since cleaning.
- Days since refill.
- Days until food expiry.

| Button | Result |
|---|---|
| UP or DOWN | Toggle between CLEANED and REFILLED |
| SETUP on CLEANED | Set the cleaning date to today and add a history event |
| SETUP on REFILLED | Set the refill date to today, reset food estimate, and add a history event |
| OPEN | Return to INFO with CARE selected |

## 7. SETTINGS Menu and Screens

Settings order:

`SCHEDULE -> TIME -> AUDIO -> DEVICE -> SCHEDULE`

```mermaid
flowchart TD
    M["MAIN"] -->|"SETUP"| SM["SETTINGS"]
    SM -->|"SCHEDULE + SETUP"| SL["SCHEDULE LIST"]
    SM -->|"TIME + SETUP"| TE["DATE & TIME"]
    SM -->|"AUDIO + SETUP"| AU["AUDIO CONFIG"]
    SM -->|"DEVICE + SETUP"| DM["DEVICE"]

    SL -->|"OPEN"| SM
    TE -->|"OPEN"| SM
    AU -->|"OPEN"| SM
    DM -->|"OPEN"| SM
    SM -->|"OPEN"| M
```

### 7.1 SETTINGS Menu

Screen key: `setup_menu`

| Button | Result |
|---|---|
| UP | Select the previous item and wrap around |
| DOWN | Select the next item and wrap around |
| SETUP | Open the selected settings screen |
| OPEN | Return to Main |

### 7.2 SCHEDULE List

Screen key: `feeding_list`

Displayed information:

- Four schedule slots.
- Enabled or disabled state.
- Feed time.
- Commanded cup portion.
- Scroll thumb when required.

| Button | Result |
|---|---|
| UP | Select the previous slot |
| DOWN | Select the next slot |
| SETUP | Open `feeding_edit` for the selected slot |
| OPEN | Return to SETTINGS with SCHEDULE selected |

### 7.3 SCHEDULE Edit

Screen key: `feeding_edit`

Editable fields:

- Hour.
- Minute.
- Portion: 1/16, 1/8, 1/4, 1/2, or 1 cup.
- Active state: ON or OFF.
- SAVE action.

```mermaid
flowchart LR
    L["SCHEDULE LIST"] -->|"SETUP"| E["EDIT SLOT"]
    E -->|"UP/DOWN"| F["SELECT FIELD"]
    F -->|"SETUP"| V["EDIT VALUE"]
    V -->|"UP/DOWN"| V
    V -->|"SETUP"| F
    F -->|"SAVE + SETUP"| L
    E -->|"OPEN"| L
```

### 7.4 DATE & TIME

Screen key: `time_edit`

Editable fields:

- Year.
- Month.
- Day.
- Hour.
- Minute.
- SAVE CHANGE action.

| Button | Result |
|---|---|
| UP or DOWN while selecting | Move between fields |
| SETUP on a field | Enter editing mode |
| UP or DOWN while editing | Increase or decrease the value |
| SETUP while editing | Exit editing mode |
| SETUP on SAVE CHANGE | Apply time and return to SETTINGS |
| OPEN | Return to SETTINGS without applying the unsaved edit |

### 7.5 AUDIO CONFIG

Screen key: `audio_rec`

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> EditingVolume: SETUP on VOLUME
    Idle --> EditingBeep: SETUP on BEEP
    EditingVolume --> Idle: SETUP
    EditingBeep --> Idle: SETUP
    Idle --> Recording: SETUP on RECORD
    Recording --> ConfirmSave: SETUP
    Recording --> Idle: OPEN
    ConfirmSave --> Idle: SETUP on YES or NO
    ConfirmSave --> Idle: OPEN
    Idle --> Playing: SETUP on PLAY with file
    Idle --> NoFile: SETUP on PLAY without file
    NoFile --> Idle: timeout
    Playing --> Paused: SETUP
    Paused --> Playing: SETUP
    Playing --> Idle: OPEN
    Paused --> Idle: OPEN
```

| State | UP/DOWN | SETUP | OPEN |
|---|---|---|---|
| Idle selection | Move between four items | Edit or activate item | Return to SETTINGS |
| Volume edit | Change by 10 percent | Finish editing | No action until editing finishes |
| Beep edit | Toggle ON/OFF | Finish editing | No action until editing finishes |
| Recording | No action | Stop and confirm | Cancel recording |
| Confirm save | Toggle YES/NO | Apply choice | Cancel |
| Playing/paused | No action | Pause/resume | Stop playback |

## 8. DEVICE Menu and Screens

Device order:

`DRAWER SPEED -> CALIBRATION -> NETWORK -> DEVICE INFO`

The list displays three rows at a time and scrolls to the fourth row.

```mermaid
flowchart TD
    DM["DEVICE MENU"]
    DM -->|"DRAWER SPEED + SETUP"| DS["DRAWER SPEED"]
    DM -->|"CALIBRATION + SETUP"| CA["CALIBRATION"]
    DM -->|"NETWORK + SETUP"| NW["NETWORK"]
    DM -->|"DEVICE INFO + SETUP"| DI["DEVICE INFO"]
    DS -->|"SAVE or OPEN"| DM
    CA -->|"DONE or OPEN"| DM
    NW -->|"OPEN"| DM
    DI -->|"OPEN"| DM
```

### 8.1 DEVICE Menu

Screen key: `device_menu`

| Button | Result |
|---|---|
| UP | Select the previous item and wrap around |
| DOWN | Select the next item and wrap around |
| SETUP | Open the selected Device screen |
| OPEN | Return to SETTINGS with DEVICE selected |

### 8.2 DRAWER SPEED

Screen key: `drawer_speed`

Options:

- SLOW: 2.5 s open, 2.8 s close.
- NORMAL: 1.5 s open, 1.8 s close.
- FAST: 0.9 s open, 1.2 s close.

| Button | Result |
|---|---|
| UP | Select the next speed |
| DOWN | Select the previous speed |
| SETUP | Save and return to DEVICE |
| OPEN | Discard temporary selection and return to DEVICE |

### 8.3 CALIBRATION

Screen key: `calibration`

```mermaid
stateDiagram-v2
    [*] --> Ready
    Ready --> Running: SETUP
    Running --> Complete: automatic timeout
    Complete --> [*]: SETUP returns to DEVICE
    Ready --> [*]: OPEN
    Running --> [*]: OPEN cancels
    Complete --> [*]: OPEN
```

### 8.4 NETWORK

Screen key: `network`

Displayed information:

- Connection state.
- Signal percentage.
- SSID.
- IP address.

| Button | Result |
|---|---|
| SETUP | Retry Wi-Fi connection |
| OPEN | Cancel retry if needed and return to DEVICE |

### 8.5 DEVICE INFO

Screen key: `about`

Displayed information:

- Device name.
- Model.
- Firmware version.
- Motor-cycle counter.
- Serial number.

| Button | Result |
|---|---|
| OPEN | Return to DEVICE with DEVICE INFO selected |

## 9. RFID Learning Flow

Screen key: `learning`

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Detecting: LEARN
    Detecting --> Detected: card scan timeout
    Detecting --> Idle: OPEN cancels
    Detected --> Saved: LEARN
    Detected --> Idle: OPEN cancels
    Saved --> Main: automatic timeout
    Idle --> Main: OPEN
```

| State | Display | Valid action |
|---|---|---|
| Idle | ADD CARD | LEARN starts scanning; OPEN returns Main |
| Detecting | SCANNING | OPEN cancels |
| Detected | New card ID | LEARN saves; OPEN cancels |
| Saved | SAVED | Automatic return to Main |

Saving a card creates a new cat profile with:

- A generated card ID.
- A generated display name.
- Zero access count for today.
- No last-access time yet.

## 10. Automatic RFID Access Flow

This sequence appears as an overlay on Main.

```mermaid
flowchart TD
    W["WAIT FOR RFID"] -->|"Known card"| A["AUTHORIZED"]
    W -->|"Unknown card"| X["DENIED"]
    A --> O["DRAWER OPENING"]
    O --> F["ACCESS OPEN"]
    F --> C["DRAWER CLOSING"]
    C --> I["MAIN IDLE"]
    X --> I

    F -->|"Record"| CH["Cat last access and access count"]
    F -->|"Record"| HH["History: CAT ACCESSED"]
    X -->|"Record"| DH["History: UNKNOWN CARD / DENIED"]
```

The RFID flow records access only. It never records grams eaten.

## 11. Manual Feed Flow

Screen key: `manual_feed`

```mermaid
stateDiagram-v2
    [*] --> SelectPortion
    SelectPortion --> SelectPortion: UP or DOWN
    SelectPortion --> Dispensing: FEED
    SelectPortion --> Main: OPEN
    Dispensing --> Progress33: timeout
    Progress33 --> Progress66: timeout
    Progress66 --> Complete: timeout
    Complete --> Main: no queued drawer
    Complete --> DrawerOpening: OPEN was queued
```

| State | Button behavior |
|---|---|
| Portion selection | UP/DOWN changes portion; FEED starts; OPEN returns Main |
| Dispensing | Other navigation is locked; OPEN queues drawer opening |
| Complete | Records MANUAL / DISPENSE / selected cup portion |

The event represents a motor command, not confirmed cat consumption.

## 12. Manual Drawer Flow

Screen key: `manual_drawer`

```mermaid
stateDiagram-v2
    [*] --> Opening
    Opening --> Open: speed-based timeout
    Open --> Closing: OPEN
    Closing --> Main: speed-based timeout
```

| State | Display | Controls |
|---|---|---|
| Opening | OPENING | Controls locked |
| Open | OPEN | OPEN starts closing |
| Closing | CLOSING | Controls locked |

## 13. Activity Data Flow

```mermaid
flowchart LR
    SC["Scheduled feed command"] --> FD["DISPENSE event"]
    MF["Manual feed command"] --> FD
    FD --> HI["HISTORY"]
    FD --> TO["TODAY feed count"]
    FD --> MC["Motor cycle count"]
    FD --> FE["Food estimate"]

    RV["Valid RFID"] --> AC["ACCESS event"]
    AC --> CP["Cat profile last access"]
    AC --> HI
    AC --> TO

    RX["Unknown RFID"] --> DE["DENIED event"]
    DE --> HI
    DE --> TO
```

## 14. Persistent and Transient State

Persistent browser data:

- Schedules.
- Registered cat profiles.
- Access counters and last-access time.
- History events.
- Estimated food level.
- Motor-cycle count.
- Drawer speed.
- Audio settings.
- Network display state.
- Calibration state and date.
- Cleaning and refill dates.
- Food-expiry date.

Transient runtime data:

- Active screen.
- Cursor position.
- Edit mode.
- Current RFID overlay state.
- Current drawer movement state.
- Manual feed progress.
- Audio recording/playback sub-state.
- Temporary form values.

Storage key: `smart-pet-feeder-state-v3`.

If a browser blocks storage for a directly opened `file://` page, the UI continues to run without persistence.

## 15. Hardware-Truth Rules

The following UI claims are allowed:

- A feed command was sent.
- A configured cup portion was requested.
- A known RFID card accessed the drawer.
- An unknown RFID card was denied.
- The drawer opened or closed.
- A schedule is enabled or disabled.

The following UI claims are not allowed without new sensors:

- The cat ate a specific number of grams.
- Food remains in the bowl at a measured weight.
- The cat finished the dispensed portion.
- Daily nutritional intake was achieved.

## 16. Recommended Review Checklist

| Area | Check |
|---|---|
| Physical shell | Screen remains 64.14 x 21.28 mm |
| Controls | All six physical buttons remain unchanged |
| Main | UP and DOWN both enter INFO correctly |
| INFO loop | STATUS UP returns Main; CARE DOWN returns Main |
| Back behavior | OPEN always returns to the correct parent screen |
| History | More than three events scroll correctly |
| RFID | Access and denied events never claim food consumption |
| Manual feed | History stores commanded cup portion only |
| Busy state | Motor and drawer operations block unsafe navigation |
| Typography | INFO and SETTINGS use consistent label weights |
| Standalone build | HTML contains one valid inline module script |
