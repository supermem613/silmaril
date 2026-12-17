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

## Quick reference

:::columns
### Primitives and states

| Key | Purpose |
| --- | --- |
| `width:` | `auto` (default) or pixel width `120`–`1600` |
| `box` / `slab` | Solid prism (`x, y, z, w, d, h, r, detail`) |
| `cylinder` / `disk` | Circular solid (`radius, h, stack, gap, ring`) |
| `enclosure` / `tray` | Hollow shell (`wall, floor, children`) |
| `extrude` / `polygon` | Custom footprint (`points, h`) |
| `layers:` | Exploded bottom-to-top slab stack |
| `cables:` | Ground paths (`from`/`to` or `points`) |
| `state:` | `normal`, `on`, `partial`, `off` |

---

### Minimal copy-paste block

````markdown
```iso
title: Request path
width: auto
parts:
  - id: api
    x: 0
    y: 0
    w: 54
    d: 38
    h: 16
    r: 3
    state: on
    label:
      name: API
      value: healthy
  - id: db
    type: cylinder
    x: 100
    y: 19
    radius: 18
    h: 9
    stack: 3
    ring: true
    label:
      name: DB
      value: primary
cables:
  - from: api
    to: db
    state: on
```
````
:::
