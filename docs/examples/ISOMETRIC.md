# Isometric technical drawings

Built-in declarative 30-degree isometric diagrams in Silmaril

## Microservice request topology

Highlight active request paths with `state: on`, warming caches with `state: partial`, and stacked database volumes with `type: cylinder`.

```iso
title: Active request path and replica storage
width: auto
parts:
  - id: gateway
    x: 0
    y: 10
    w: 56
    d: 40
    h: 16
    r: 3
    state: on
    detail:
      panel: true
      light: true
    label:
      name: Gateway
      value: TLS + auth
  - id: api
    x: 96
    y: -14
    w: 58
    d: 36
    h: 20
    r: 3
    state: on
    detail:
      vents: 4
      light: true
    label:
      name: API tier
      value: 12 pods
  - id: cache
    x: 96
    y: 44
    w: 58
    d: 32
    h: 12
    r: 3
    state: partial
    label:
      name: Cache
      value: warming
  - id: ledger
    type: cylinder
    x: 208
    y: 16
    radius: 20
    h: 9
    stack: 3
    gap: 2
    ring: true
    label:
      name: Ledger DB
      value: 3 replicas
cables:
  - from: gateway
    to: api
    state: on
  - from: gateway
    to: cache
    state: partial
  - from: api
    to: ledger
    state: on
  - from: cache
    to: ledger
```

## Hardware cutaway and rising drive bays

Use `type: enclosure` with `wall`, `floor`, and local-coordinate `children` (`rising` blades and recessed `box` modules) to draw clipped cutaways.

```iso
title: Hot-swap NVMe chassis and telemetry controller
width: auto
parts:
  - id: chassis
    type: enclosure
    x: 0
    y: 0
    w: 124
    d: 82
    h: 34
    wall: 4
    floor: 3
    children:
      - id: nvme-0
        type: rising
        x: 8
        y: 8
        w: 26
        d: 48
        h: 48
        r: 2
        groove: true
        state: on
        detail:
          light: true
        label:
          name: NVMe-0
          value: active
      - id: nvme-1
        type: rising
        x: 42
        y: 8
        w: 26
        d: 48
        h: 41
        r: 2
        groove: true
        state: partial
        detail:
          light: true
        label:
          name: NVMe-1
          value: rebuild 68%
      - id: nvme-2
        type: rising
        x: 76
        y: 8
        w: 26
        d: 48
        h: 28
        r: 2
        groove: true
        state: off
        label:
          name: NVMe-2
          value: standby
      - id: backplane
        type: box
        x: 8
        y: 62
        w: 94
        d: 8
        h: 10
  - id: bmc
    x: 168
    y: 24
    w: 48
    d: 36
    h: 16
    r: 3
    state: on
    detail:
      vents: 3
      light: true
    label:
      name: BMC
      value: telemetry
cables:
  - from: chassis
    to: bmc
    state: on
```

## Exploded platform stack

Top-level `layers:` stacks slabs from bottom (`z = 0`) to top with uniform gaps and non-crossing right-side callout leaders.

```iso
title: Layered control and data plane
width: auto
w: 132
d: 92
h: 11
gap: 18
r: 4
layers:
  - id: storage
    name: Durable storage
    value: append log + snapshots
  - id: compute
    name: Compute mesh
    value: stateless workers
  - id: control
    name: Control plane
    value: policy + routing
    state: on
  - id: ingress
    name: Edge ingress
    value: anycast TLS
    state: on
```

## Multi-region failover states

Combine all four semantic states (`on`, `partial`, `normal`, `off`) to communicate live traffic, draining regions, quorum storage, and decommissioned nodes without inventing extra colors.

```iso
title: Regional traffic shift during maintenance
width: auto
parts:
  - id: us-east
    x: 0
    y: 0
    w: 62
    d: 44
    h: 20
    r: 3
    state: on
    detail:
      vents: 4
      light: true
    label:
      name: us-east
      value: 100% live
  - id: eu-west
    x: 102
    y: 0
    w: 62
    d: 44
    h: 20
    r: 3
    state: partial
    detail:
      vents: 4
      light: true
    label:
      name: eu-west
      value: draining
  - id: ap-south
    x: 102
    y: 78
    w: 62
    d: 44
    h: 15
    r: 3
    state: off
    label:
      name: ap-south
      value: offline
  - id: global-log
    type: cylinder
    x: 31
    y: 98
    radius: 21
    h: 9
    stack: 3
    gap: 2
    ring: true
    label:
      name: Global log
      value: quorum 3/3
cables:
  - from: us-east
    to: global-log
    state: on
  - from: eu-west
    to: global-log
    state: partial
  - from: ap-south
    to: global-log
    state: off
  - from: us-east
    to: eu-west
    state: partial
```

## Extruded custom footprint

Use `type: extrude` with clockwise ground-plane `points: [[x, y], ...]` for L-shaped halls, custom boards, or non-rectangular assemblies.

```iso
title: L-shaped operations hall and redundant power feed
width: auto
parts:
  - id: hall
    type: extrude
    h: 18
    points:
      - [0, 0]
      - [118, 0]
      - [118, 36]
      - [52, 36]
      - [52, 86]
      - [0, 86]
    label:
      name: Operations hall
      value: Zones A + B
  - id: ups
    x: 74
    y: 52
    w: 44
    d: 34
    h: 18
    r: 3
    state: on
    detail:
      vents: 3
      light: true
    label:
      name: UPS bank
      value: N+1 feed
  - id: reserve
    type: cylinder
    x: 154
    y: 68
    radius: 17
    h: 20
    ring: true
    state: partial
    label:
      name: Reserve
      value: standby
cables:
  - from: reserve
    to: ups
    state: partial
  - from: ups
    to: hall
    state: on
```

## Camera viewpoints and 4-sided hardware

Set top-level `view:` (`front-right` / `se` / `0`, `front-left` / `sw` / `90`, `back-left` / `nw` / `180`, `back-right` / `ne` / `270`, alias `rotate:`) to inspect the exact same 3D model from any corner. Details and `features:` placed on `back` and `left` faces appear automatically when rotated into view.

:::columns
### Default corner (`view: front-right`)

```iso
title: "Front panel & status LED (view: front-right)"
view: front-right
width: auto
parts:
  - id: unit
    x: 0
    y: 0
    w: 110
    d: 72
    h: 34
    r: 3
    detail:
      panel: front
      vents: front
      light: { side: front, state: on }
    features:
      - type: grid
        face: back
        style: honeycomb
        cols: 6
        rows: 3
        u: 0.08
        v: 0.2
        w: 0.44
        h: 0.6
      - type: rect
        face: back
        u: 0.6
        v: 0.22
        w: 0.3
        h: 0.56
        fill: surface
      - type: ring
        face: left
        u: 0.5
        v: 0.5
        radius: 10
        rings: 2
        spokes: 4
    label:
      name: Front I/O
      value: LED + intake
```

---

### Opposite corner (`view: back-left`)

```iso
title: "Rear exhaust & power bulkhead (view: back-left)"
view: back-left
width: auto
parts:
  - id: unit
    x: 0
    y: 0
    w: 110
    d: 72
    h: 34
    r: 3
    detail:
      panel: front
      vents: front
      light: { side: front, state: on }
    features:
      - type: grid
        face: back
        style: honeycomb
        cols: 6
        rows: 3
        u: 0.08
        v: 0.2
        w: 0.44
        h: 0.6
      - type: rect
        face: back
        u: 0.6
        v: 0.22
        w: 0.3
        h: 0.56
        fill: surface
      - type: ring
        face: left
        u: 0.5
        v: 0.5
        radius: 10
        rings: 2
        spokes: 4
    label:
      name: Rear bulkhead
      value: honeycomb + PSU
```
:::

## GPU cooling assembly

Combine `features:` (`ring` with concentric `rings` and `spokes`, `grid` styles `lines`, `honeycomb`, `slots`, and `rect`) to add realistic mechanical surface detail onto any visible face.

```iso
title: Triple-fan accelerator shroud with heatsink fins and edge connector
width: auto
parts:
  - id: pcie
    x: 24
    y: 66
    z: 0
    w: 94
    d: 10
    h: 6
    state: on
    features:
      - type: grid
        face: front
        style: slots
        cols: 16
        rows: 1
        u: 0.04
        v: 0.18
        w: 0.92
        h: 0.64
    label:
      name: PCIe Gen5 x16
      value: gold fingers
  - id: shroud
    x: 0
    y: 0
    z: 6
    w: 196
    d: 70
    h: 28
    r: 3
    features:
      - type: rect
        face: top
        u: 0.03
        v: 0.08
        w: 0.94
        h: 0.84
        fill: surface
      - type: ring
        face: top
        u: 0.2
        v: 0.5
        radius: 23
        rings: 3
        spokes: 7
      - type: ring
        face: top
        u: 0.5
        v: 0.5
        radius: 23
        rings: 3
        spokes: 7
        state: on
      - type: ring
        face: top
        u: 0.8
        v: 0.5
        radius: 23
        rings: 3
        spokes: 7
      - type: grid
        face: front
        style: lines
        cols: 28
        rows: 1
        u: 0.06
        v: 0.22
        w: 0.72
        h: 0.56
      - type: rect
        face: front
        u: 0.82
        v: 0.28
        w: 0.12
        h: 0.44
        fill: accent
        state: on
      - type: grid
        face: right
        style: honeycomb
        cols: 6
        rows: 3
        u: 0.08
        v: 0.18
        w: 0.84
        h: 0.64
    label:
      name: Triple-axial shroud
      value: 3x 90mm + fin stack
```

## Hard drive cutaway

Enclosures accept `cylinder` and `extrude` children alongside `box` and `rising` items, clipped inside the chassis rim with proper depth sorting.

```iso
title: 3.5-inch HDD cutaway with stacked platters and actuator arm
width: auto
parts:
  - id: hdd
    type: enclosure
    x: 0
    y: 0
    w: 150
    d: 104
    h: 28
    wall: 5
    floor: 4
    detail:
      panel: right
      light: { side: right, state: on }
    children:
      - id: platters
        type: cylinder
        x: 50
        y: 47
        z: 1
        radius: 38
        h: 4
        stack: 3
        gap: 2
        rings: 4
        label:
          name: Platter stack
          value: 7200 RPM
      - id: spindle
        type: cylinder
        x: 50
        y: 47
        z: 16
        radius: 10
        h: 5
        spokes: 6
        state: on
      - id: voice-coil
        type: cylinder
        x: 114
        y: 26
        z: 1
        radius: 14
        h: 12
        ring: true
      - id: arm
        type: extrude
        z: 13
        h: 4
        state: on
        points:
          - [122, 18]
          - [128, 28]
          - [78, 52]
          - [74, 48]
          - [106, 20]
        holes:
          - type: circle
            x: 114
            y: 26
            radius: 4.5
        label:
          name: Read/write arm
          value: voice-coil pivot
      - id: pcb-header
        type: box
        x: 106
        y: 70
        z: 0
        w: 28
        d: 18
        h: 10
        detail:
          vents: front
```

## Punched PCB and optical housing

Use `holes:` (`circle`, rounded `rect` / pill slot, or `polygon`) on boxes, extrudes, and stacked layers to punch true `evenodd` cutouts with visible inner far walls.

```iso
title: Exploded camera sensor housing with circular aperture and PCB cutouts
width: auto
parts:
  - id: pcb
    x: 0
    y: 0
    z: 0
    w: 132
    d: 92
    h: 10
    r: 4
    holes:
      - type: circle
        x: 14
        y: 14
        radius: 5
      - type: circle
        x: 118
        y: 14
        radius: 5
      - type: circle
        x: 14
        y: 78
        radius: 5
      - type: circle
        x: 118
        y: 78
        radius: 5
      - type: rect
        x: 92
        y: 34
        w: 24
        d: 12
        r: 5
    features:
      - type: grid
        face: top
        style: dots
        cols: 6
        rows: 4
        u: 0.22
        v: 0.24
        w: 0.4
        h: 0.52
    label:
      name: Main PCB
      value: 4x M3 + ribbon slot
      placement: side
  - id: housing
    x: 10
    y: 8
    z: 36
    w: 112
    d: 76
    h: 16
    r: 6
    state: on
    holes:
      - type: circle
        x: 56
        y: 38
        radius: 22
    label:
      name: Optical shroud
      value: Ø44mm aperture
      placement: side
  - id: lens
    type: ring
    plane: z
    x: 66
    y: 46
    z: 66
    radius: 22
    rings: 3
    dashed: true
    state: on
    label:
      name: Lens assembly
      value: focal axis
      placement: side
  - type: line
    points: [[66, 46, 10], [66, 46, 66]]
    dashed: true
```

## Open laptop workstation

Tilt any `box` around a 3D `pivot:` with right-handed Euler angles (`rx`, `ry`, `rz`). Face `features:` map cleanly onto the tilted surface with automatic back-face culling.

```iso
title: Clamshell workstation with tilted display and telemetry UI
width: auto
parts:
  - id: base
    x: 0
    y: 0
    z: 0
    w: 148
    d: 102
    h: 9
    r: 4
    detail:
      panel: right
    features:
      - type: rect
        face: top
        u: 0.34
        v: 0.68
        w: 0.32
        h: 0.24
        fill: surface
    label:
      name: Chassis deck
      value: CNC aluminum
      placement: side
  - id: keys
    x: 12
    y: 12
    z: 9
    w: 10
    d: 9
    h: 2.5
    r: 1.5
    repeat:
      cols: 10
      rows: 4
      dx: 12.5
      dy: 12
      active: [[2, 1], [1, 2], [2, 2], [3, 2]]
  - id: lid
    x: 0
    y: -4
    z: 9
    w: 148
    d: 5
    h: 94
    rx: 18
    pivot: [74, 0, 9]
    features:
      - type: rect
        face: front
        u: 0.05
        v: 0.07
        w: 0.9
        h: 0.86
        fill: surface
      - type: grid
        face: front
        style: lines
        cols: 8
        rows: 5
        u: 0.09
        v: 0.16
        w: 0.56
        h: 0.66
      - type: polyline
        face: front
        state: on
        points:
          - [0.11, 0.68]
          - [0.22, 0.48]
          - [0.34, 0.56]
          - [0.46, 0.28]
          - [0.58, 0.36]
          - [0.63, 0.22]
      - type: grid
        face: front
        style: cells
        cols: 2
        rows: 4
        u: 0.7
        v: 0.16
        w: 0.21
        h: 0.66
        active: [[0, 1], [1, 2]]
    label:
      name: 108-deg display
      value: live telemetry
```

## Oscilloscope and ghost reference stack

Combine horizontal cylinders (`axis: x` / `axis: y`), face waveforms (`type: polyline`), dashed 3D probe lines (`type: line`), and translucent reference envelopes (`ghost: true`).

```iso
title: Benchtop oscilloscope with horizontal knobs, waveform trace, and ghost expansion unit
width: auto
parts:
  - id: scope
    x: 0
    y: 0
    z: 0
    w: 124
    d: 72
    h: 64
    r: 3
    features:
      - type: rect
        face: front
        u: 0.06
        v: 0.12
        w: 0.56
        h: 0.74
        fill: surface
      - type: grid
        face: front
        style: lines
        cols: 8
        rows: 6
        u: 0.08
        v: 0.16
        w: 0.52
        h: 0.66
      - type: polyline
        face: front
        state: on
        points:
          - [0.09, 0.49]
          - [0.16, 0.24]
          - [0.23, 0.49]
          - [0.3, 0.74]
          - [0.37, 0.49]
          - [0.44, 0.24]
          - [0.51, 0.49]
          - [0.58, 0.72]
      - type: grid
        face: right
        style: slots
        cols: 5
        rows: 4
        u: 0.14
        v: 0.2
        w: 0.72
        h: 0.56
    label:
      name: Oscilloscope
      value: 200 MHz live trace
  - id: dial-a
    type: cylinder
    axis: y
    x: 96
    y: 72
    z: 44
    radius: 8
    h: 8
    rings: 2
    state: on
  - id: dial-b
    type: cylinder
    axis: y
    x: 96
    y: 72
    z: 22
    radius: 8
    h: 8
    ring: true
  - id: bnc
    type: cylinder
    axis: x
    x: 124
    y: 54
    z: 24
    radius: 5
    h: 12
    ring: true
  - id: probe
    type: line
    dashed: true
    state: on
    points: [[136, 54, 24], [156, 54, 24], [156, 36, 24], [174, 36, 24]]
  - id: expansion
    x: 174
    y: 0
    z: 0
    w: 74
    d: 72
    h: 64
    r: 3
    ghost: true
    dashed: true
    label:
      name: Logic analyzer
      value: optional expansion
```

## Quadcopter and dashed rotor envelopes

Build angled assemblies by rotating arms (`rz: 45` / `rz: -45`) and hovering `type: ring` dashed sweep discs above the motors.

```iso
title: Quadcopter airframe with angled carbon arms and rotor sweep envelopes
width: auto
parts:
  - id: arm-a
    x: -10
    y: 36
    z: 10
    w: 108
    d: 8
    h: 5
    rz: 45
    pivot: [44, 40, 10]
  - id: arm-b
    x: -10
    y: 36
    z: 10
    w: 108
    d: 8
    h: 5
    rz: -45
    pivot: [44, 40, 10]
  - id: hub
    x: 24
    y: 22
    z: 6
    w: 40
    d: 36
    h: 16
    r: 4
    state: on
    detail:
      light: { side: front, state: on }
    label:
      name: Flight controller
      value: IMU + ESC
  - id: m1
    type: cylinder
    x: 8
    y: 4
    z: 10
    radius: 6
    h: 11
  - id: m2
    type: cylinder
    x: 80
    y: 4
    z: 10
    radius: 6
    h: 11
  - id: m3
    type: cylinder
    x: 8
    y: 76
    z: 10
    radius: 6
    h: 11
  - id: m4
    type: cylinder
    x: 80
    y: 76
    z: 10
    radius: 6
    h: 11
  - type: ring
    plane: z
    x: 8
    y: 4
    z: 24
    radius: 26
    spokes: 2
    dashed: true
    state: on
  - type: ring
    plane: z
    x: 80
    y: 4
    z: 24
    radius: 26
    spokes: 2
    dashed: true
  - type: ring
    plane: z
    x: 8
    y: 76
    z: 24
    radius: 26
    spokes: 2
    dashed: true
  - type: ring
    plane: z
    x: 80
    y: 76
    z: 24
    radius: 26
    spokes: 2
    dashed: true
    state: on
```

## Repeated hardware arrays

Use `repeat: { cols, rows, layers, dx, dy, dz, active, skip }` on any solid to generate dense key matrices, battery modules, or rack aisles from one blueprint.

:::columns
### Key matrix (`active` + `skip`)

```iso
title: Macro keypad via repeat grid
width: auto
parts:
  - id: plate
    x: 0
    y: 0
    z: 0
    w: 92
    d: 68
    h: 10
    r: 4
  - id: key
    x: 8
    y: 8
    z: 10
    w: 14
    d: 14
    h: 7
    r: 2
    repeat:
      cols: 4
      rows: 3
      dx: 20
      dy: 18
      active: [[1, 0], [0, 1], [1, 1], [2, 1]]
      skip: [[3, 2]]
    label:
      name: Hot-swap keys
      value: 11 switches
```

---

### Cylindrical cell pack (`repeat` cylinders)

```iso
title: 4x3 lithium cell module
width: auto
parts:
  - id: tray
    type: enclosure
    x: 0
    y: 0
    w: 108
    d: 84
    h: 22
    wall: 4
    floor: 3
    children:
      - id: cell
        type: cylinder
        x: 15
        y: 14
        z: 0
        radius: 9
        h: 30
        ring: true
        repeat:
          cols: 4
          rows: 3
          dx: 23
          dy: 24
          active: [[2, 1], [3, 1]]
    label:
      name: 21700 pack
      value: 2 balancing
```
:::

## Quick reference

:::columns
### Primitives, camera, and modifiers

| Key | Purpose |
| --- | --- |
| `view:` / `rotate:` | `front-right` (`0`), `front-left` (`90`), `back-left` (`180`), `back-right` (`270`) |
| `width:` | `auto` (default) or pixel width `120`–`1600` |
| `box` / `slab` | Solid prism (`x, y, z, w, d, h, r, rx, ry, rz, pivot, detail, features, holes`) |
| `cylinder` / `disk` | Circular solid (`axis: x\|y\|z`, `radius, h, stack, gap, ring, rings, spokes`) |
| `enclosure` / `tray` | Hollow shell (`wall, floor, children: rising\|box\|cylinder\|extrude`) |
| `extrude` / `polygon` | Custom footprint (`points, z, h, holes, features`) |
| `ring` / `line` | 3D concentric/spoked ring (`plane: x\|y\|z`) or 3D polyline (`points, close`) |
| `repeat:` | Array clones (`cols, rows, layers, dx, dy, dz, active, skip`) |
| `layers:` / `cables:` | Exploded slab stack / ground paths (`from`/`to`/`points`, `dashed: true`) |
| `state:` / style | `normal`, `on`, `partial`, `off`, plus `dashed: true` and `ghost: true` |

---

### Minimal copy-paste block

````markdown
```iso
title: Tilted display & active node
view: front-right
width: auto
parts:
  - id: base
    x: 0
    y: 0
    w: 72
    d: 48
    h: 12
    r: 3
    holes:
      - { type: circle, x: 54, y: 24, radius: 8 }
    label:
      name: Base
      value: punched deck
  - id: screen
    x: 0
    y: -3
    z: 12
    w: 72
    d: 4
    h: 44
    rx: 18
    pivot: [36, 0, 12]
    state: on
    features:
      - type: polyline
        face: front
        state: on
        points: [[0.15, 0.7], [0.45, 0.3], [0.85, 0.45]]
```
````
:::
