# Isometric 20-Model Parity Suite

All 20 hardware and architectural reference models verified by deterministic SVG parity tests.

## 01-rack-server

```iso
title: 01 Rack server
style: technical
width: auto
parts:
  - id: chassis
    type: box
    x: 0
    y: 0
    z: 0
    w: 220
    d: 240
    h: 44
    features:
      - face: top
        type: polyline
        points:
          - - 0
            - 0.42
          - - 1
            - 0.42
        stroke: "#9e9e9e"
      - face: top
        type: grid
        style: slits
        u: 0.06
        v: 0.08
        w: 0.41
        h: 0.28
        cols: 13
        rows: 1
        stroke: "#c6c6c6"
      - face: top
        type: grid
        style: slits
        u: 0.53
        v: 0.08
        w: 0.41
        h: 0.28
        cols: 13
        rows: 1
        stroke: "#c6c6c6"
      - face: top
        type: rect
        u: 0.68
        v: 0.7
        w: 0.21
        h: 0.14
        fill: none
        stroke: "#c6c6c6"
      - face: right
        type: rect
        u: 0.08
        v: 0.24
        w: 0.44
        h: 0.52
        fill: none
        stroke: "#c6c6c6"
      - face: right
        type: grid
        style: cells
        u: 0.14
        v: 0.36
        w: 0.32
        h: 0.28
        cols: 3
        rows: 1
        gap: 0.65
      - face: right
        type: grid
        style: slits
        u: 0.58
        v: 0.22
        w: 0.35
        h: 0.56
        cols: 9
        rows: 1
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.06
        v: 0.07
        w: 0.88
        h: 0.86
        fill: none
        stroke: "#c6c6c6"
  - id: handle-l-bot
    x: 2
    y: 240
    z: 5
    w: 7
    d: 8
    h: 6
  - id: handle-l-top
    x: 2
    y: 240
    z: 33
    w: 7
    d: 8
    h: 6
  - id: handle-l-bar
    x: 2
    y: 248
    z: 4
    w: 7
    d: 4.5
    h: 36
  - id: handle-r-bot
    x: 211
    y: 240
    z: 5
    w: 7
    d: 8
    h: 6
  - id: handle-r-top
    x: 211
    y: 240
    z: 33
    w: 7
    d: 8
    h: 6
  - id: handle-r-bar
    x: 211
    y: 248
    z: 4
    w: 7
    d: 4.5
    h: 36
  - id: tray-r0-c0
    x: 16
    y: 240
    z: 5
    w: 44.5
    d: 1.8
    h: 10
    features:
      - face: front
        type: rect
        u: 0.07
        v: 0.3
        w: 0.68
        h: 0.4
        fill: none
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.82
        v: 0.28
        w: 0.09
        h: 0.42
        fill: "#c6c6c6"
        stroke: "#c6c6c6"
  - id: tray-r0-c1
    x: 63.5
    y: 240
    z: 5
    w: 44.5
    d: 1.8
    h: 10
    features:
      - face: front
        type: rect
        u: 0.07
        v: 0.3
        w: 0.68
        h: 0.4
        fill: none
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.82
        v: 0.28
        w: 0.09
        h: 0.42
        fill: "#c6c6c6"
        stroke: "#c6c6c6"
  - id: tray-r0-c2
    x: 111
    y: 240
    z: 5
    w: 44.5
    d: 1.8
    h: 10
    features:
      - face: front
        type: rect
        u: 0.07
        v: 0.3
        w: 0.68
        h: 0.4
        fill: none
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.82
        v: 0.28
        w: 0.09
        h: 0.42
        fill: "#c6c6c6"
        stroke: "#c6c6c6"
  - id: tray-r0-c3
    x: 158.5
    y: 240
    z: 5
    w: 44.5
    d: 1.8
    h: 10
    features:
      - face: front
        type: rect
        u: 0.07
        v: 0.3
        w: 0.68
        h: 0.4
        fill: none
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.82
        v: 0.28
        w: 0.09
        h: 0.42
        fill: "#c6c6c6"
        stroke: "#c6c6c6"
  - id: tray-r1-c0
    x: 16
    y: 240
    z: 17.5
    w: 44.5
    d: 1.8
    h: 10
    state: on
    features:
      - face: front
        type: rect
        u: 0.07
        v: 0.3
        w: 0.68
        h: 0.4
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.82
        v: 0.28
        w: 0.09
        h: 0.42
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: tray-r1-c1
    x: 63.5
    y: 240
    z: 17.5
    w: 44.5
    d: 1.8
    h: 10
    state: on
    features:
      - face: front
        type: rect
        u: 0.07
        v: 0.3
        w: 0.68
        h: 0.4
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.82
        v: 0.28
        w: 0.09
        h: 0.42
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: tray-r1-c2
    x: 111
    y: 240
    z: 17.5
    w: 44.5
    d: 1.8
    h: 10
    state: on
    features:
      - face: front
        type: rect
        u: 0.07
        v: 0.3
        w: 0.68
        h: 0.4
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.82
        v: 0.28
        w: 0.09
        h: 0.42
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: tray-r1-c3
    x: 158.5
    y: 240
    z: 17.5
    w: 44.5
    d: 1.8
    h: 10
    features:
      - face: front
        type: rect
        u: 0.07
        v: 0.3
        w: 0.68
        h: 0.4
        fill: none
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.82
        v: 0.28
        w: 0.09
        h: 0.42
        fill: "#c6c6c6"
        stroke: "#c6c6c6"
  - id: tray-r2-c0
    x: 16
    y: 240
    z: 30
    w: 44.5
    d: 1.8
    h: 10
    state: on
    features:
      - face: front
        type: rect
        u: 0.07
        v: 0.3
        w: 0.68
        h: 0.4
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.82
        v: 0.28
        w: 0.09
        h: 0.42
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: tray-r2-c1
    x: 63.5
    y: 240
    z: 30
    w: 44.5
    d: 1.8
    h: 10
    state: on
    features:
      - face: front
        type: rect
        u: 0.07
        v: 0.3
        w: 0.68
        h: 0.4
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.82
        v: 0.28
        w: 0.09
        h: 0.42
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: tray-r2-c2
    x: 111
    y: 240
    z: 30
    w: 44.5
    d: 1.8
    h: 10
    state: on
    features:
      - face: front
        type: rect
        u: 0.07
        v: 0.3
        w: 0.68
        h: 0.4
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.82
        v: 0.28
        w: 0.09
        h: 0.42
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: tray-r2-c3
    x: 158.5
    y: 240
    z: 30
    w: 44.5
    d: 1.8
    h: 10
    state: on
    features:
      - face: front
        type: rect
        u: 0.07
        v: 0.3
        w: 0.68
        h: 0.4
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.82
        v: 0.28
        w: 0.09
        h: 0.42
        fill: "#bd1710"
        stroke: "#bd1710"
```

## 02-network-switch

```iso
title: 02 Rack network switch
style: technical
width: 542
parts:
  - id: chassis
    x: 0
    y: 0
    z: 0
    w: 238
    d: 112
    h: 26
    features:
      - face: top
        type: polyline
        points:
          - - 0
            - 0.08
          - - 1
            - 0.08
        stroke: "#9e9e9e"
      - face: top
        type: ring
        u: 0.022
        v: 0.22
        radius: 1.6
        segments: 4
        stroke: "#c6c6c6"
      - face: top
        type: ring
        u: 0.022
        v: 0.5
        radius: 1.6
        segments: 4
        stroke: "#c6c6c6"
      - face: top
        type: ring
        u: 0.022
        v: 0.78
        radius: 1.6
        segments: 4
        stroke: "#c6c6c6"
      - face: top
        type: ring
        u: 0.978
        v: 0.22
        radius: 1.6
        segments: 4
        stroke: "#c6c6c6"
      - face: top
        type: ring
        u: 0.978
        v: 0.5
        radius: 1.6
        segments: 4
        stroke: "#c6c6c6"
      - face: top
        type: ring
        u: 0.978
        v: 0.78
        radius: 1.6
        segments: 4
        stroke: "#c6c6c6"
      - face: top
        type: rect
        u: 0.58
        v: 0.46
        w: 0.28
        h: 0.3
        fill: none
        stroke: "#c6c6c6"
      - face: top
        type: polyline
        points:
          - - 0.62
            - 0.57
          - - 0.81
            - 0.57
        stroke: "#c6c6c6"
      - face: top
        type: polyline
        points:
          - - 0.62
            - 0.67
          - - 0.76
            - 0.67
        stroke: "#c6c6c6"
      - face: right
        type: grid
        style: slits
        u: 0.12
        v: 0.22
        w: 0.34
        h: 0.56
        cols: 11
        rows: 1
        stroke: "#c6c6c6"
      - face: right
        type: rect
        u: 0.52
        v: 0.18
        w: 0.38
        h: 0.64
        fill: none
        stroke: "#c6c6c6"
      - face: right
        type: grid
        style: slits
        u: 0.55
        v: 0.24
        w: 0.32
        h: 0.52
        cols: 11
        rows: 1
        stroke: "#c6c6c6"
  - id: front-panel
    x: 0
    y: 112
    z: 0
    w: 238
    d: 2
    h: 26
    features:
      - face: front
        type: polyline
        points:
          - - 0.012
            - 0.055
          - - 0.012
            - 0.945
          - - 0.988
            - 0.945
          - - 0.988
            - 0.055
        stroke: "#d0d0d0"
      - face: front
        type: polyline
        points:
          - - 0.12
            - 0.055
          - - 0.12
            - 0.945
        stroke: "#cdcdcd"
      - face: front
        type: polyline
        points:
          - - 0.36
            - 0.055
          - - 0.36
            - 0.945
        stroke: "#cdcdcd"
      - face: front
        type: polyline
        points:
          - - 0.376
            - 0.055
          - - 0.376
            - 0.945
        stroke: "#cdcdcd"
      - face: front
        type: polyline
        points:
          - - 0.611
            - 0.055
          - - 0.611
            - 0.945
        stroke: "#cdcdcd"
      - face: front
        type: grid
        style: filled
        u: 0.022
        v: 0.18
        w: 0.015
        h: 0.48
        cols: 1
        rows: 3
        gap: 0.3
        fill: "#b9b9b9"
      - face: front
        type: polyline
        points:
          - - 0.042
            - 0.26
          - - 0.077
            - 0.26
        stroke: "#c6c6c6"
      - face: front
        type: polyline
        points:
          - - 0.042
            - 0.42
          - - 0.077
            - 0.42
        stroke: "#c6c6c6"
      - face: front
        type: polyline
        points:
          - - 0.042
            - 0.58
          - - 0.077
            - 0.58
        stroke: "#c6c6c6"
      - face: front
        type: ring
        u: 0.097
        v: 0.74
        radius: 1.65
        stroke: "#b9b9b9"
      - face: front
        type: grid
        style: filled
        cols: 6
        rows: 1
        u: 0.126
        v: 0.208387
        w: 0.234
        h: 0.308226
        gap: 0.205128
        fill: "#fbe0db"
      - face: front
        type: grid
        style: filled
        cols: 12
        rows: 1
        u: 0.13575
        v: 0.16325
        w: 0.234
        h: 0.0975
        gap: 0.384615
        fill: "#fbe0db"
        color: transparent
        active:
          - - 1
            - 0
          - - 3
            - 0
          - - 5
            - 0
          - - 7
            - 0
          - - 9
            - 0
          - - 11
            - 0
      - face: front
        type: grid
        style: filled
        cols: 18
        rows: 1
        u: 0.1275
        v: 0.06425
        w: 0.234
        h: 0.0975
        gap: 0.384615
        fill: "#bd1710"
        color: transparent
        active:
          - - 1
            - 0
          - - 2
            - 0
          - - 4
            - 0
          - - 5
            - 0
          - - 7
            - 0
          - - 8
            - 0
          - - 10
            - 0
          - - 11
            - 0
          - - 13
            - 0
          - - 14
            - 0
          - - 16
            - 0
          - - 17
            - 0
      - face: front
        type: grid
        style: filled
        cols: 12
        rows: 1
        u: 0.13575
        v: 0.430711
        w: 0.234
        h: 0.022579
        gap: 0.025641
        fill: "#dc8a82"
        color: transparent
        active:
          - - 1
            - 0
          - - 3
            - 0
          - - 5
            - 0
          - - 7
            - 0
          - - 9
            - 0
          - - 11
            - 0
      - face: front
        type: polyline
        points:
          - - 0.13
            - 0.24
          - - 0.1395
            - 0.24
          - - 0.1395
            - 0.182
          - - 0.1515
            - 0.182
          - - 0.1515
            - 0.24
          - - 0.161
            - 0.24
          - - 0.161
            - 0.485
          - - 0.13
            - 0.485
        stroke: "#c51e17"
        close: true
      - face: front
        type: polyline
        points:
          - - 0.169
            - 0.24
          - - 0.1785
            - 0.24
          - - 0.1785
            - 0.182
          - - 0.1905
            - 0.182
          - - 0.1905
            - 0.24
          - - 0.2
            - 0.24
          - - 0.2
            - 0.485
          - - 0.169
            - 0.485
        stroke: "#c51e17"
        close: true
      - face: front
        type: polyline
        points:
          - - 0.208
            - 0.24
          - - 0.2175
            - 0.24
          - - 0.2175
            - 0.182
          - - 0.2295
            - 0.182
          - - 0.2295
            - 0.24
          - - 0.239
            - 0.24
          - - 0.239
            - 0.485
          - - 0.208
            - 0.485
        stroke: "#c51e17"
        close: true
      - face: front
        type: polyline
        points:
          - - 0.247
            - 0.24
          - - 0.2565
            - 0.24
          - - 0.2565
            - 0.182
          - - 0.2685
            - 0.182
          - - 0.2685
            - 0.24
          - - 0.278
            - 0.24
          - - 0.278
            - 0.485
          - - 0.247
            - 0.485
        stroke: "#c51e17"
        close: true
      - face: front
        type: polyline
        points:
          - - 0.286
            - 0.24
          - - 0.2955
            - 0.24
          - - 0.2955
            - 0.182
          - - 0.3075
            - 0.182
          - - 0.3075
            - 0.24
          - - 0.317
            - 0.24
          - - 0.317
            - 0.485
          - - 0.286
            - 0.485
        stroke: "#c51e17"
        close: true
      - face: front
        type: polyline
        points:
          - - 0.325
            - 0.24
          - - 0.3345
            - 0.24
          - - 0.3345
            - 0.182
          - - 0.3465
            - 0.182
          - - 0.3465
            - 0.24
          - - 0.356
            - 0.24
          - - 0.356
            - 0.485
          - - 0.325
            - 0.485
        stroke: "#c51e17"
        close: true
      - face: front
        type: grid
        style: filled
        cols: 3
        rows: 1
        u: 0.126
        v: 0.483387
        w: 0.117
        h: 0.308226
        gap: 0.205128
        fill: "#fbe0db"
      - face: front
        type: grid
        style: filled
        cols: 6
        rows: 1
        u: 0.13575
        v: 0.73925
        w: 0.117
        h: 0.0975
        gap: 0.384615
        fill: "#fbe0db"
        color: transparent
        active:
          - - 1
            - 0
          - - 3
            - 0
          - - 5
            - 0
      - face: front
        type: grid
        style: filled
        cols: 9
        rows: 1
        u: 0.1275
        v: 0.83725
        w: 0.117
        h: 0.0975
        gap: 0.384615
        fill: "#bd1710"
        color: transparent
        active:
          - - 1
            - 0
          - - 2
            - 0
          - - 4
            - 0
          - - 5
            - 0
          - - 7
            - 0
          - - 8
            - 0
      - face: front
        type: grid
        style: filled
        cols: 6
        rows: 1
        u: 0.13575
        v: 0.551711
        w: 0.117
        h: 0.022579
        gap: 0.025641
        fill: "#dc8a82"
        color: transparent
        active:
          - - 1
            - 0
          - - 3
            - 0
          - - 5
            - 0
      - face: front
        type: polyline
        points:
          - - 0.13
            - 0.515
          - - 0.161
            - 0.515
          - - 0.161
            - 0.76
          - - 0.1515
            - 0.76
          - - 0.1515
            - 0.818
          - - 0.1395
            - 0.818
          - - 0.1395
            - 0.76
          - - 0.13
            - 0.76
        stroke: "#c51e17"
        close: true
      - face: front
        type: polyline
        points:
          - - 0.169
            - 0.515
          - - 0.2
            - 0.515
          - - 0.2
            - 0.76
          - - 0.1905
            - 0.76
          - - 0.1905
            - 0.818
          - - 0.1785
            - 0.818
          - - 0.1785
            - 0.76
          - - 0.169
            - 0.76
        stroke: "#c51e17"
        close: true
      - face: front
        type: polyline
        points:
          - - 0.208
            - 0.515
          - - 0.239
            - 0.515
          - - 0.239
            - 0.76
          - - 0.2295
            - 0.76
          - - 0.2295
            - 0.818
          - - 0.2175
            - 0.818
          - - 0.2175
            - 0.76
          - - 0.208
            - 0.76
        stroke: "#c51e17"
        close: true
      - face: front
        type: grid
        style: filled
        cols: 9
        rows: 1
        u: 0.2445
        v: 0.83725
        w: 0.117
        h: 0.0975
        gap: 0.384615
        fill: "#b9b9b9"
        color: transparent
        active:
          - - 1
            - 0
          - - 2
            - 0
          - - 4
            - 0
          - - 5
            - 0
          - - 7
            - 0
          - - 8
            - 0
      - face: front
        type: grid
        style: filled
        cols: 6
        rows: 1
        u: 0.25275
        v: 0.551711
        w: 0.117
        h: 0.022579
        gap: 0.025641
        fill: "#c4c4c4"
        color: transparent
        active:
          - - 1
            - 0
          - - 3
            - 0
          - - 5
            - 0
      - face: front
        type: polyline
        points:
          - - 0.247
            - 0.515
          - - 0.278
            - 0.515
          - - 0.278
            - 0.76
          - - 0.2685
            - 0.76
          - - 0.2685
            - 0.818
          - - 0.2565
            - 0.818
          - - 0.2565
            - 0.76
          - - 0.247
            - 0.76
        stroke: "#ababab"
        close: true
      - face: front
        type: polyline
        points:
          - - 0.286
            - 0.515
          - - 0.317
            - 0.515
          - - 0.317
            - 0.76
          - - 0.3075
            - 0.76
          - - 0.3075
            - 0.818
          - - 0.2955
            - 0.818
          - - 0.2955
            - 0.76
          - - 0.286
            - 0.76
        stroke: "#ababab"
        close: true
      - face: front
        type: polyline
        points:
          - - 0.325
            - 0.515
          - - 0.356
            - 0.515
          - - 0.356
            - 0.76
          - - 0.3465
            - 0.76
          - - 0.3465
            - 0.818
          - - 0.3345
            - 0.818
          - - 0.3345
            - 0.76
          - - 0.325
            - 0.76
        stroke: "#ababab"
        close: true
      - face: front
        type: grid
        style: filled
        cols: 6
        rows: 1
        u: 0.378
        v: 0.208387
        w: 0.234
        h: 0.308226
        gap: 0.205128
        fill: "#fbe0db"
      - face: front
        type: grid
        style: filled
        cols: 12
        rows: 1
        u: 0.38775
        v: 0.16325
        w: 0.234
        h: 0.0975
        gap: 0.384615
        fill: "#fbe0db"
        color: transparent
        active:
          - - 1
            - 0
          - - 3
            - 0
          - - 5
            - 0
          - - 7
            - 0
          - - 9
            - 0
          - - 11
            - 0
      - face: front
        type: grid
        style: filled
        cols: 18
        rows: 1
        u: 0.3795
        v: 0.06425
        w: 0.234
        h: 0.0975
        gap: 0.384615
        fill: "#bd1710"
        color: transparent
        active:
          - - 1
            - 0
          - - 2
            - 0
          - - 4
            - 0
          - - 5
            - 0
          - - 7
            - 0
          - - 8
            - 0
          - - 10
            - 0
          - - 11
            - 0
          - - 13
            - 0
          - - 14
            - 0
          - - 16
            - 0
          - - 17
            - 0
      - face: front
        type: grid
        style: filled
        cols: 12
        rows: 1
        u: 0.38775
        v: 0.430711
        w: 0.234
        h: 0.022579
        gap: 0.025641
        fill: "#dc8a82"
        color: transparent
        active:
          - - 1
            - 0
          - - 3
            - 0
          - - 5
            - 0
          - - 7
            - 0
          - - 9
            - 0
          - - 11
            - 0
      - face: front
        type: polyline
        points:
          - - 0.382
            - 0.24
          - - 0.3915
            - 0.24
          - - 0.3915
            - 0.182
          - - 0.4035
            - 0.182
          - - 0.4035
            - 0.24
          - - 0.413
            - 0.24
          - - 0.413
            - 0.485
          - - 0.382
            - 0.485
        stroke: "#c51e17"
        close: true
      - face: front
        type: polyline
        points:
          - - 0.421
            - 0.24
          - - 0.4305
            - 0.24
          - - 0.4305
            - 0.182
          - - 0.4425
            - 0.182
          - - 0.4425
            - 0.24
          - - 0.452
            - 0.24
          - - 0.452
            - 0.485
          - - 0.421
            - 0.485
        stroke: "#c51e17"
        close: true
      - face: front
        type: polyline
        points:
          - - 0.46
            - 0.24
          - - 0.4695
            - 0.24
          - - 0.4695
            - 0.182
          - - 0.4815
            - 0.182
          - - 0.4815
            - 0.24
          - - 0.491
            - 0.24
          - - 0.491
            - 0.485
          - - 0.46
            - 0.485
        stroke: "#c51e17"
        close: true
      - face: front
        type: polyline
        points:
          - - 0.499
            - 0.24
          - - 0.5085
            - 0.24
          - - 0.5085
            - 0.182
          - - 0.5205
            - 0.182
          - - 0.5205
            - 0.24
          - - 0.53
            - 0.24
          - - 0.53
            - 0.485
          - - 0.499
            - 0.485
        stroke: "#c51e17"
        close: true
      - face: front
        type: polyline
        points:
          - - 0.538
            - 0.24
          - - 0.5475
            - 0.24
          - - 0.5475
            - 0.182
          - - 0.5595
            - 0.182
          - - 0.5595
            - 0.24
          - - 0.569
            - 0.24
          - - 0.569
            - 0.485
          - - 0.538
            - 0.485
        stroke: "#c51e17"
        close: true
      - face: front
        type: polyline
        points:
          - - 0.577
            - 0.24
          - - 0.5865
            - 0.24
          - - 0.5865
            - 0.182
          - - 0.5985
            - 0.182
          - - 0.5985
            - 0.24
          - - 0.608
            - 0.24
          - - 0.608
            - 0.485
          - - 0.577
            - 0.485
        stroke: "#c51e17"
        close: true
      - face: front
        type: grid
        style: filled
        cols: 18
        rows: 1
        u: 0.3795
        v: 0.83725
        w: 0.234
        h: 0.0975
        gap: 0.384615
        fill: "#b9b9b9"
        color: transparent
        active:
          - - 1
            - 0
          - - 2
            - 0
          - - 4
            - 0
          - - 5
            - 0
          - - 7
            - 0
          - - 8
            - 0
          - - 10
            - 0
          - - 11
            - 0
          - - 13
            - 0
          - - 14
            - 0
          - - 16
            - 0
          - - 17
            - 0
      - face: front
        type: grid
        style: filled
        cols: 12
        rows: 1
        u: 0.38775
        v: 0.551711
        w: 0.234
        h: 0.022579
        gap: 0.025641
        fill: "#c4c4c4"
        color: transparent
        active:
          - - 1
            - 0
          - - 3
            - 0
          - - 5
            - 0
          - - 7
            - 0
          - - 9
            - 0
          - - 11
            - 0
      - face: front
        type: polyline
        points:
          - - 0.382
            - 0.515
          - - 0.413
            - 0.515
          - - 0.413
            - 0.76
          - - 0.4035
            - 0.76
          - - 0.4035
            - 0.818
          - - 0.3915
            - 0.818
          - - 0.3915
            - 0.76
          - - 0.382
            - 0.76
        stroke: "#ababab"
        close: true
      - face: front
        type: polyline
        points:
          - - 0.421
            - 0.515
          - - 0.452
            - 0.515
          - - 0.452
            - 0.76
          - - 0.4425
            - 0.76
          - - 0.4425
            - 0.818
          - - 0.4305
            - 0.818
          - - 0.4305
            - 0.76
          - - 0.421
            - 0.76
        stroke: "#ababab"
        close: true
      - face: front
        type: polyline
        points:
          - - 0.46
            - 0.515
          - - 0.491
            - 0.515
          - - 0.491
            - 0.76
          - - 0.4815
            - 0.76
          - - 0.4815
            - 0.818
          - - 0.4695
            - 0.818
          - - 0.4695
            - 0.76
          - - 0.46
            - 0.76
        stroke: "#ababab"
        close: true
      - face: front
        type: polyline
        points:
          - - 0.499
            - 0.515
          - - 0.53
            - 0.515
          - - 0.53
            - 0.76
          - - 0.5205
            - 0.76
          - - 0.5205
            - 0.818
          - - 0.5085
            - 0.818
          - - 0.5085
            - 0.76
          - - 0.499
            - 0.76
        stroke: "#ababab"
        close: true
      - face: front
        type: polyline
        points:
          - - 0.538
            - 0.515
          - - 0.569
            - 0.515
          - - 0.569
            - 0.76
          - - 0.5595
            - 0.76
          - - 0.5595
            - 0.818
          - - 0.5475
            - 0.818
          - - 0.5475
            - 0.76
          - - 0.538
            - 0.76
        stroke: "#ababab"
        close: true
      - face: front
        type: polyline
        points:
          - - 0.577
            - 0.515
          - - 0.608
            - 0.515
          - - 0.608
            - 0.76
          - - 0.5985
            - 0.76
          - - 0.5985
            - 0.818
          - - 0.5865
            - 0.818
          - - 0.5865
            - 0.76
          - - 0.577
            - 0.76
        stroke: "#ababab"
        close: true
      - face: front
        type: grid
        style: cells
        u: 0.634
        v: 0.18
        w: 0.096
        h: 0.64
        cols: 2
        rows: 2
        gap: 0.25
        stroke: "#b9b9b9"
      - face: front
        type: grid
        style: cells
        u: 0.634
        v: 0.18
        w: 0.096
        h: 0.64
        cols: 2
        rows: 2
        gap: 0.44
        stroke: "#d0d0d0"
      - face: front
        type: rect
        u: 0.64
        v: 0.083
        w: 0.008
        h: 0.06
        fill: "#b9b9b9"
      - face: front
        type: rect
        u: 0.64
        v: 0.856
        w: 0.008
        h: 0.06
        fill: "#b9b9b9"
      - face: front
        type: rect
        u: 0.688
        v: 0.083
        w: 0.008
        h: 0.06
        fill: "#b9b9b9"
      - face: front
        type: rect
        u: 0.688
        v: 0.856
        w: 0.008
        h: 0.06
        fill: "#b9b9b9"
      - face: front
        type: rect
        u: 0.769
        v: 0.255
        w: 0.045
        h: 0.17
        fill: none
        stroke: "#b9b9b9"
      - face: front
        type: rect
        u: 0.775
        v: 0.292
        w: 0.033
        h: 0.096
        fill: none
        stroke: "#d0d0d0"
      - face: front
        type: polyline
        points:
          - - 0.774
            - 0.54
          - - 0.809
            - 0.54
          - - 0.809
            - 0.755
          - - 0.798
            - 0.755
          - - 0.798
            - 0.81
          - - 0.785
            - 0.81
          - - 0.785
            - 0.755
          - - 0.774
            - 0.755
        stroke: "#b9b9b9"
        close: true
      - face: front
        type: grid
        style: slits
        u: 0.847
        v: 0.16
        w: 0.108
        h: 0.68
        cols: 9
        rows: 1
        stroke: "#c6c6c6"
  - id: ear-left
    x: -12
    y: 110
    z: 0
    w: 12
    d: 4
    h: 26
    features:
      - face: front
        type: ring
        u: 0.46
        v: 0.28
        radius: 2.2
        stroke: "#9e9e9e"
      - face: front
        type: ring
        u: 0.46
        v: 0.72
        radius: 2.2
        stroke: "#9e9e9e"
  - id: ear-right
    x: 238
    y: 110
    z: 0
    w: 12
    d: 4
    h: 26
    features:
      - face: front
        type: ring
        u: 0.54
        v: 0.28
        radius: 2.2
        stroke: "#9e9e9e"
      - face: front
        type: ring
        u: 0.54
        v: 0.72
        radius: 2.2
        stroke: "#9e9e9e"
  - id: ear-right-flange
    x: 238
    y: 94
    z: 0
    w: 3
    d: 16
    h: 26
    features:
      - face: right
        type: ring
        u: 0.5
        v: 0.28
        radius: 2.1
        stroke: "#9e9e9e"
      - face: right
        type: ring
        u: 0.5
        v: 0.72
        radius: 2.1
        stroke: "#9e9e9e"
```

## 03-storage-tower

```iso
title: 03 Open-front equipment rack
style: technical
width: auto
parts:
  - id: plinth
    x: 0
    y: 0
    z: 0
    w: 110
    d: 147
    h: 12
    features:
      - face: front
        type: grid
        style: slots
        u: 0.12
        v: 0.28
        w: 0.76
        h: 0.44
        cols: 16
        rows: 1
        gap: 0.38
  - id: cab-back
    x: 10
    y: 0
    z: 12
    w: 90
    d: 122
    h: 199
  - id: wall-left
    x: 0
    y: 0
    z: 12
    w: 10
    d: 147
    h: 199
  - id: rail-l
    x: 10
    y: 136
    z: 12
    w: 3
    d: 4
    h: 199
  - id: rail-r
    x: 97
    y: 136
    z: 12
    w: 3
    d: 4
    h: 199
  - id: unit-bottom
    x: 13
    y: 122
    z: 14
    w: 84
    d: 18
    h: 28
    features:
      - face: front
        type: rect
        u: 0.07
        v: 0.22
        w: 0.27
        h: 0.56
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: grid
        style: dots
        u: 0.38
        v: 0.3
        w: 0.07
        h: 0.4
        cols: 1
        rows: 2
        gap: 0.25
      - face: front
        type: grid
        style: slits
        u: 0.49
        v: 0.18
        w: 0.44
        h: 0.64
        cols: 10
        rows: 1
        stroke: "#c6c6c6"
  - id: blank-1
    x: 13
    y: 122
    z: 68
    w: 84
    d: 20
    h: 24.5
  - id: blank-2
    x: 13
    y: 122
    z: 93.5
    w: 84
    d: 20
    h: 24.5
  - id: unit-red-0
    x: 13
    y: 122
    z: 119
    w: 84
    d: 21
    h: 7.3
    state: on
    features:
      - face: front
        type: grid
        style: cells
        u: 0.04
        v: 0.14
        w: 0.64
        h: 0.72
        cols: 4
        rows: 1
        gap: 0.14
        stroke: "#eaa89d"
      - face: front
        type: grid
        style: slits
        u: 0.72
        v: 0.16
        w: 0.16
        h: 0.68
        cols: 4
        rows: 1
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.91
        v: 0.34
        w: 0.055
        h: 0.32
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: unit-red-1
    x: 13
    y: 122
    z: 127.1
    w: 84
    d: 21
    h: 15.4
    state: on
    features:
      - face: front
        type: grid
        style: cells
        u: 0.04
        v: 0.14
        w: 0.64
        h: 0.72
        cols: 4
        rows: 2
        gap: 0.14
        stroke: "#eaa89d"
      - face: front
        type: grid
        style: slits
        u: 0.72
        v: 0.16
        w: 0.16
        h: 0.68
        cols: 4
        rows: 1
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.91
        v: 0.34
        w: 0.055
        h: 0.32
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: unit-red-2
    x: 13
    y: 122
    z: 143.3
    w: 84
    d: 21
    h: 15.4
    state: on
    features:
      - face: front
        type: grid
        style: cells
        u: 0.04
        v: 0.14
        w: 0.64
        h: 0.72
        cols: 4
        rows: 2
        gap: 0.14
        stroke: "#eaa89d"
      - face: front
        type: grid
        style: slits
        u: 0.72
        v: 0.16
        w: 0.16
        h: 0.68
        cols: 4
        rows: 1
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.91
        v: 0.34
        w: 0.055
        h: 0.32
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: unit-red-3
    x: 13
    y: 122
    z: 159.5
    w: 84
    d: 21
    h: 7.3
    state: on
    features:
      - face: front
        type: grid
        style: cells
        u: 0.04
        v: 0.14
        w: 0.64
        h: 0.72
        cols: 4
        rows: 1
        gap: 0.14
        stroke: "#eaa89d"
      - face: front
        type: grid
        style: slits
        u: 0.72
        v: 0.16
        w: 0.16
        h: 0.68
        cols: 4
        rows: 1
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.91
        v: 0.34
        w: 0.055
        h: 0.32
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: unit-red-4
    x: 13
    y: 122
    z: 167.6
    w: 84
    d: 21
    h: 7.3
    state: on
    features:
      - face: front
        type: grid
        style: cells
        u: 0.04
        v: 0.14
        w: 0.64
        h: 0.72
        cols: 4
        rows: 1
        gap: 0.14
        stroke: "#eaa89d"
      - face: front
        type: grid
        style: slits
        u: 0.72
        v: 0.16
        w: 0.16
        h: 0.68
        cols: 4
        rows: 1
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.91
        v: 0.34
        w: 0.055
        h: 0.32
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: unit-red-5
    x: 13
    y: 122
    z: 175.7
    w: 84
    d: 21
    h: 15.4
    state: on
    features:
      - face: front
        type: grid
        style: cells
        u: 0.04
        v: 0.14
        w: 0.64
        h: 0.72
        cols: 4
        rows: 2
        gap: 0.14
        stroke: "#eaa89d"
      - face: front
        type: grid
        style: slits
        u: 0.72
        v: 0.16
        w: 0.16
        h: 0.68
        cols: 4
        rows: 1
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.91
        v: 0.34
        w: 0.055
        h: 0.32
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: unit-top-1
    x: 13
    y: 122
    z: 193
    w: 84
    d: 21
    h: 7.5
  - id: unit-top-2
    x: 13
    y: 122
    z: 201.5
    w: 84
    d: 21
    h: 7.5
  - id: wall-right
    x: 100
    y: 0
    z: 12
    w: 10
    d: 147
    h: 199
    features:
      - face: right
        type: rect
        u: 0.08
        v: 0.05
        w: 0.84
        h: 0.9
        fill: none
        stroke: "#c6c6c6"
      - face: right
        type: grid
        style: slits
        u: 0.18
        v: 0.07
        w: 0.64
        h: 0.09
        cols: 14
        rows: 1
        stroke: "#c6c6c6"
      - face: right
        type: ring
        u: 0.22
        v: 0.46
        radius: 3.2
        stroke: "#9e9e9e"
      - face: right
        type: rect
        u: 0.19
        v: 0.51
        w: 0.06
        h: 0.14
        fill: none
        stroke: "#9e9e9e"
  - id: roof
    x: 0
    y: 0
    z: 211
    w: 110
    d: 147
    h: 10
    features:
      - face: top
        type: rect
        u: 0.08
        v: 0.06
        w: 0.84
        h: 0.88
        fill: none
        stroke: "#c6c6c6"
      - face: top
        type: rect
        u: 0.2
        v: 0.12
        w: 0.22
        h: 0.06
        r: 3
        fill: none
        stroke: "#c6c6c6"
      - face: top
        type: rect
        u: 0.58
        v: 0.12
        w: 0.22
        h: 0.06
        r: 3
        fill: none
        stroke: "#c6c6c6"
      - face: top
        type: ring
        u: 0.5
        v: 0.42
        radius: 17
        rings:
          - 17
          - 6
        spokes: 4
        stroke: "#c6c6c6"
      - face: top
        type: ring
        u: 0.5
        v: 0.74
        radius: 17
        rings:
          - 17
          - 6
        spokes: 4
        stroke: "#c6c6c6"
```

## 04-datacenter-aisle

```iso
title: 04 Two rack rows and CRAC
style: technical
width: auto
parts:
  - id: floor
    x: 0
    y: 0
    z: 0
    w: 320
    d: 210
    h: 13
    features:
      - face: top
        type: grid
        style: lines
        u: 0
        v: 0
        w: 1
        h: 1
        cols: 16
        rows: 10
        stroke: "#c6c6c6"
      - face: top
        type: grid
        style: lines
        u: 0.27
        v: 0.41
        w: 0.6
        h: 0.18
        cols: 24
        rows: 4
        stroke: "#9e9e9e"
      - face: front
        type: grid
        style: lines
        u: 0
        v: 0
        w: 1
        h: 1
        cols: 16
        rows: 1
        stroke: "#c6c6c6"
      - face: right
        type: grid
        style: lines
        u: 0
        v: 0
        w: 1
        h: 1
        cols: 10
        rows: 1
        stroke: "#c6c6c6"
  - id: crac
    x: 12
    y: 24
    z: 13
    w: 36
    d: 158
    h: 82
    features:
      - face: top
        type: grid
        style: slits
        u: 0.14
        v: 0.08
        w: 0.72
        h: 0.84
        cols: 1
        rows: 16
        stroke: "#c6c6c6"
      - face: right
        type: rect
        u: 0.04
        v: 0.05
        w: 0.28
        h: 0.9
        fill: none
        stroke: "#9e9e9e"
      - face: right
        type: rect
        u: 0.36
        v: 0.05
        w: 0.28
        h: 0.9
        fill: none
        stroke: "#9e9e9e"
      - face: right
        type: rect
        u: 0.68
        v: 0.05
        w: 0.28
        h: 0.9
        fill: none
        stroke: "#9e9e9e"
      - face: right
        type: grid
        style: slits
        u: 0.08
        v: 0.62
        w: 0.2
        h: 0.26
        cols: 1
        rows: 6
        stroke: "#c6c6c6"
      - face: right
        type: grid
        style: slits
        u: 0.4
        v: 0.62
        w: 0.2
        h: 0.26
        cols: 1
        rows: 6
        stroke: "#c6c6c6"
      - face: right
        type: grid
        style: slits
        u: 0.72
        v: 0.62
        w: 0.2
        h: 0.26
        cols: 1
        rows: 6
        stroke: "#c6c6c6"
      - face: right
        type: polyline
        points:
          - - 0.28
            - 0.38
          - - 0.28
            - 0.5
        stroke: "#9e9e9e"
      - face: right
        type: polyline
        points:
          - - 0.6
            - 0.38
          - - 0.6
            - 0.5
        stroke: "#9e9e9e"
      - face: right
        type: polyline
        points:
          - - 0.92
            - 0.38
          - - 0.92
            - 0.5
        stroke: "#9e9e9e"
      - face: right
        type: rect
        u: 0.74
        v: 0.14
        w: 0.16
        h: 0.12
        fill: none
        stroke: "#9e9e9e"
  - id: far-0
    x: 86
    y: 26
    z: 13
    w: 22.6
    d: 36
    h: 82
    state: on
    features:
      - face: top
        type: rect
        u: 0.1
        v: 0.1
        w: 0.8
        h: 0.8
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.12
        v: 0.14
        w: 0.76
        h: 0.78
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: grid
        style: lines
        u: 0.16
        v: 0.18
        w: 0.68
        h: 0.7
        cols: 1
        rows: 9
        stroke: "#eaa89d"
      - face: front
        type: polyline
        points:
          - - 0.82
            - 0.4
          - - 0.82
            - 0.56
        stroke: "#c51e17"
      - face: front
        type: rect
        u: 0.72
        v: 0.05
        w: 0.16
        h: 0.05
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: far-1
    x: 110
    y: 26
    z: 13
    w: 22.6
    d: 36
    h: 82
    state: on
    features:
      - face: top
        type: rect
        u: 0.1
        v: 0.1
        w: 0.8
        h: 0.8
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.12
        v: 0.14
        w: 0.76
        h: 0.78
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: grid
        style: lines
        u: 0.16
        v: 0.18
        w: 0.68
        h: 0.7
        cols: 1
        rows: 9
        stroke: "#eaa89d"
      - face: front
        type: polyline
        points:
          - - 0.82
            - 0.4
          - - 0.82
            - 0.56
        stroke: "#c51e17"
      - face: front
        type: rect
        u: 0.72
        v: 0.05
        w: 0.16
        h: 0.05
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: far-2
    x: 134
    y: 26
    z: 13
    w: 22.6
    d: 36
    h: 82
    state: on
    features:
      - face: top
        type: rect
        u: 0.1
        v: 0.1
        w: 0.8
        h: 0.8
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.12
        v: 0.14
        w: 0.76
        h: 0.78
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: grid
        style: lines
        u: 0.16
        v: 0.18
        w: 0.68
        h: 0.7
        cols: 1
        rows: 9
        stroke: "#eaa89d"
      - face: front
        type: polyline
        points:
          - - 0.82
            - 0.4
          - - 0.82
            - 0.56
        stroke: "#c51e17"
      - face: front
        type: rect
        u: 0.72
        v: 0.05
        w: 0.16
        h: 0.05
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: far-3
    x: 158
    y: 26
    z: 13
    w: 22.6
    d: 36
    h: 82
    state: on
    features:
      - face: top
        type: rect
        u: 0.1
        v: 0.1
        w: 0.8
        h: 0.8
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.12
        v: 0.14
        w: 0.76
        h: 0.78
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: grid
        style: lines
        u: 0.16
        v: 0.18
        w: 0.68
        h: 0.7
        cols: 1
        rows: 9
        stroke: "#eaa89d"
      - face: front
        type: polyline
        points:
          - - 0.82
            - 0.4
          - - 0.82
            - 0.56
        stroke: "#c51e17"
      - face: front
        type: rect
        u: 0.72
        v: 0.05
        w: 0.16
        h: 0.05
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: far-4
    x: 182
    y: 26
    z: 13
    w: 22.6
    d: 36
    h: 82
    state: on
    features:
      - face: top
        type: rect
        u: 0.1
        v: 0.1
        w: 0.8
        h: 0.8
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.12
        v: 0.14
        w: 0.76
        h: 0.78
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: grid
        style: lines
        u: 0.16
        v: 0.18
        w: 0.68
        h: 0.7
        cols: 1
        rows: 9
        stroke: "#eaa89d"
      - face: front
        type: polyline
        points:
          - - 0.82
            - 0.4
          - - 0.82
            - 0.56
        stroke: "#c51e17"
      - face: front
        type: rect
        u: 0.72
        v: 0.05
        w: 0.16
        h: 0.05
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: far-5
    x: 206
    y: 26
    z: 13
    w: 22.6
    d: 36
    h: 82
    state: on
    features:
      - face: top
        type: rect
        u: 0.1
        v: 0.1
        w: 0.8
        h: 0.8
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.12
        v: 0.14
        w: 0.76
        h: 0.78
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: grid
        style: lines
        u: 0.16
        v: 0.18
        w: 0.68
        h: 0.7
        cols: 1
        rows: 9
        stroke: "#eaa89d"
      - face: front
        type: polyline
        points:
          - - 0.82
            - 0.4
          - - 0.82
            - 0.56
        stroke: "#c51e17"
      - face: front
        type: rect
        u: 0.72
        v: 0.05
        w: 0.16
        h: 0.05
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: far-6
    x: 230
    y: 26
    z: 13
    w: 22.6
    d: 36
    h: 82
    state: on
    features:
      - face: top
        type: rect
        u: 0.1
        v: 0.1
        w: 0.8
        h: 0.8
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.12
        v: 0.14
        w: 0.76
        h: 0.78
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: grid
        style: lines
        u: 0.16
        v: 0.18
        w: 0.68
        h: 0.7
        cols: 1
        rows: 9
        stroke: "#eaa89d"
      - face: front
        type: polyline
        points:
          - - 0.82
            - 0.4
          - - 0.82
            - 0.56
        stroke: "#c51e17"
      - face: front
        type: rect
        u: 0.72
        v: 0.05
        w: 0.16
        h: 0.05
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: far-7
    x: 254
    y: 26
    z: 13
    w: 22.6
    d: 36
    h: 82
    state: on
    features:
      - face: top
        type: rect
        u: 0.1
        v: 0.1
        w: 0.8
        h: 0.8
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.12
        v: 0.14
        w: 0.76
        h: 0.78
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: grid
        style: lines
        u: 0.16
        v: 0.18
        w: 0.68
        h: 0.7
        cols: 1
        rows: 9
        stroke: "#eaa89d"
      - face: front
        type: polyline
        points:
          - - 0.82
            - 0.4
          - - 0.82
            - 0.56
        stroke: "#c51e17"
      - face: front
        type: rect
        u: 0.72
        v: 0.05
        w: 0.16
        h: 0.05
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: near-0
    x: 86
    y: 146
    z: 13
    w: 22.2
    d: 36
    h: 82
    state: on
    features:
      - face: top
        type: rect
        u: 0.1
        v: 0.1
        w: 0.8
        h: 0.8
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.04
        v: 0.04
        w: 0.92
        h: 0.92
        fill: none
        stroke: "#c51e17"
      - face: front
        type: polyline
        points:
          - - 0.5
            - 0.12
          - - 0.5
            - 0.92
        stroke: "#eaa89d"
      - face: front
        type: grid
        style: slits
        u: 0.16
        v: 0.18
        w: 0.24
        h: 0.68
        cols: 1
        rows: 6
        stroke: "#eaa89d"
      - face: front
        type: grid
        style: slits
        u: 0.6
        v: 0.18
        w: 0.24
        h: 0.68
        cols: 1
        rows: 6
        stroke: "#eaa89d"
      - face: front
        type: polyline
        points:
          - - 0.44
            - 0.42
          - - 0.44
            - 0.54
        stroke: "#c51e17"
      - face: front
        type: polyline
        points:
          - - 0.56
            - 0.42
          - - 0.56
            - 0.54
        stroke: "#c51e17"
      - face: front
        type: rect
        u: 0.72
        v: 0.05
        w: 0.16
        h: 0.05
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: near-1
    x: 110
    y: 146
    z: 13
    w: 22.2
    d: 36
    h: 82
    state: on
    features:
      - face: top
        type: rect
        u: 0.1
        v: 0.1
        w: 0.8
        h: 0.8
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.04
        v: 0.04
        w: 0.92
        h: 0.92
        fill: none
        stroke: "#c51e17"
      - face: front
        type: polyline
        points:
          - - 0.5
            - 0.12
          - - 0.5
            - 0.92
        stroke: "#eaa89d"
      - face: front
        type: grid
        style: slits
        u: 0.16
        v: 0.18
        w: 0.24
        h: 0.68
        cols: 1
        rows: 6
        stroke: "#eaa89d"
      - face: front
        type: grid
        style: slits
        u: 0.6
        v: 0.18
        w: 0.24
        h: 0.68
        cols: 1
        rows: 6
        stroke: "#eaa89d"
      - face: front
        type: polyline
        points:
          - - 0.44
            - 0.42
          - - 0.44
            - 0.54
        stroke: "#c51e17"
      - face: front
        type: polyline
        points:
          - - 0.56
            - 0.42
          - - 0.56
            - 0.54
        stroke: "#c51e17"
      - face: front
        type: rect
        u: 0.72
        v: 0.05
        w: 0.16
        h: 0.05
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: near-2
    x: 134
    y: 146
    z: 13
    w: 22.2
    d: 36
    h: 82
    state: on
    features:
      - face: top
        type: rect
        u: 0.1
        v: 0.1
        w: 0.8
        h: 0.8
        fill: none
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.04
        v: 0.04
        w: 0.92
        h: 0.92
        fill: none
        stroke: "#c51e17"
      - face: front
        type: polyline
        points:
          - - 0.5
            - 0.12
          - - 0.5
            - 0.92
        stroke: "#eaa89d"
      - face: front
        type: grid
        style: slits
        u: 0.16
        v: 0.18
        w: 0.24
        h: 0.68
        cols: 1
        rows: 6
        stroke: "#eaa89d"
      - face: front
        type: grid
        style: slits
        u: 0.6
        v: 0.18
        w: 0.24
        h: 0.68
        cols: 1
        rows: 6
        stroke: "#eaa89d"
      - face: front
        type: polyline
        points:
          - - 0.44
            - 0.42
          - - 0.44
            - 0.54
        stroke: "#c51e17"
      - face: front
        type: polyline
        points:
          - - 0.56
            - 0.42
          - - 0.56
            - 0.54
        stroke: "#c51e17"
      - face: front
        type: rect
        u: 0.72
        v: 0.05
        w: 0.16
        h: 0.05
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: near-3
    x: 158
    y: 146
    z: 13
    w: 22.2
    d: 36
    h: 82
    features:
      - face: top
        type: rect
        u: 0.1
        v: 0.1
        w: 0.8
        h: 0.8
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: rect
        u: 0.04
        v: 0.04
        w: 0.92
        h: 0.92
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: polyline
        points:
          - - 0.5
            - 0.12
          - - 0.5
            - 0.92
        stroke: "#9e9e9e"
      - face: front
        type: grid
        style: slits
        u: 0.16
        v: 0.18
        w: 0.24
        h: 0.68
        cols: 1
        rows: 6
        stroke: "#c6c6c6"
      - face: front
        type: grid
        style: slits
        u: 0.6
        v: 0.18
        w: 0.24
        h: 0.68
        cols: 1
        rows: 6
        stroke: "#c6c6c6"
      - face: front
        type: polyline
        points:
          - - 0.44
            - 0.42
          - - 0.44
            - 0.54
        stroke: "#9e9e9e"
      - face: front
        type: polyline
        points:
          - - 0.56
            - 0.42
          - - 0.56
            - 0.54
        stroke: "#9e9e9e"
      - face: front
        type: rect
        u: 0.72
        v: 0.05
        w: 0.16
        h: 0.05
        fill: "#c6c6c6"
        stroke: "#c6c6c6"
  - id: near-4
    x: 182
    y: 146
    z: 13
    w: 22.2
    d: 36
    h: 82
    features:
      - face: top
        type: rect
        u: 0.1
        v: 0.1
        w: 0.8
        h: 0.8
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: rect
        u: 0.04
        v: 0.04
        w: 0.92
        h: 0.92
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: polyline
        points:
          - - 0.5
            - 0.12
          - - 0.5
            - 0.92
        stroke: "#9e9e9e"
      - face: front
        type: grid
        style: slits
        u: 0.16
        v: 0.18
        w: 0.24
        h: 0.68
        cols: 1
        rows: 6
        stroke: "#c6c6c6"
      - face: front
        type: grid
        style: slits
        u: 0.6
        v: 0.18
        w: 0.24
        h: 0.68
        cols: 1
        rows: 6
        stroke: "#c6c6c6"
      - face: front
        type: polyline
        points:
          - - 0.44
            - 0.42
          - - 0.44
            - 0.54
        stroke: "#9e9e9e"
      - face: front
        type: polyline
        points:
          - - 0.56
            - 0.42
          - - 0.56
            - 0.54
        stroke: "#9e9e9e"
      - face: front
        type: rect
        u: 0.72
        v: 0.05
        w: 0.16
        h: 0.05
        fill: "#c6c6c6"
        stroke: "#c6c6c6"
  - id: near-5
    x: 206
    y: 146
    z: 13
    w: 22.2
    d: 36
    h: 82
    features:
      - face: top
        type: rect
        u: 0.1
        v: 0.1
        w: 0.8
        h: 0.8
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: rect
        u: 0.04
        v: 0.04
        w: 0.92
        h: 0.92
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: polyline
        points:
          - - 0.5
            - 0.12
          - - 0.5
            - 0.92
        stroke: "#9e9e9e"
      - face: front
        type: grid
        style: slits
        u: 0.16
        v: 0.18
        w: 0.24
        h: 0.68
        cols: 1
        rows: 6
        stroke: "#c6c6c6"
      - face: front
        type: grid
        style: slits
        u: 0.6
        v: 0.18
        w: 0.24
        h: 0.68
        cols: 1
        rows: 6
        stroke: "#c6c6c6"
      - face: front
        type: polyline
        points:
          - - 0.44
            - 0.42
          - - 0.44
            - 0.54
        stroke: "#9e9e9e"
      - face: front
        type: polyline
        points:
          - - 0.56
            - 0.42
          - - 0.56
            - 0.54
        stroke: "#9e9e9e"
      - face: front
        type: rect
        u: 0.72
        v: 0.05
        w: 0.16
        h: 0.05
        fill: "#c6c6c6"
        stroke: "#c6c6c6"
  - id: near-6
    x: 230
    y: 146
    z: 13
    w: 22.2
    d: 36
    h: 82
    features:
      - face: top
        type: rect
        u: 0.1
        v: 0.1
        w: 0.8
        h: 0.8
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: rect
        u: 0.04
        v: 0.04
        w: 0.92
        h: 0.92
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: polyline
        points:
          - - 0.5
            - 0.12
          - - 0.5
            - 0.92
        stroke: "#9e9e9e"
      - face: front
        type: grid
        style: slits
        u: 0.16
        v: 0.18
        w: 0.24
        h: 0.68
        cols: 1
        rows: 6
        stroke: "#c6c6c6"
      - face: front
        type: grid
        style: slits
        u: 0.6
        v: 0.18
        w: 0.24
        h: 0.68
        cols: 1
        rows: 6
        stroke: "#c6c6c6"
      - face: front
        type: polyline
        points:
          - - 0.44
            - 0.42
          - - 0.44
            - 0.54
        stroke: "#9e9e9e"
      - face: front
        type: polyline
        points:
          - - 0.56
            - 0.42
          - - 0.56
            - 0.54
        stroke: "#9e9e9e"
      - face: front
        type: rect
        u: 0.72
        v: 0.05
        w: 0.16
        h: 0.05
        fill: "#c6c6c6"
        stroke: "#c6c6c6"
  - id: near-7
    x: 254
    y: 146
    z: 13
    w: 22.2
    d: 36
    h: 82
    features:
      - face: top
        type: rect
        u: 0.1
        v: 0.1
        w: 0.8
        h: 0.8
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: rect
        u: 0.04
        v: 0.04
        w: 0.92
        h: 0.92
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: polyline
        points:
          - - 0.5
            - 0.12
          - - 0.5
            - 0.92
        stroke: "#9e9e9e"
      - face: front
        type: grid
        style: slits
        u: 0.16
        v: 0.18
        w: 0.24
        h: 0.68
        cols: 1
        rows: 6
        stroke: "#c6c6c6"
      - face: front
        type: grid
        style: slits
        u: 0.6
        v: 0.18
        w: 0.24
        h: 0.68
        cols: 1
        rows: 6
        stroke: "#c6c6c6"
      - face: front
        type: polyline
        points:
          - - 0.44
            - 0.42
          - - 0.44
            - 0.54
        stroke: "#9e9e9e"
      - face: front
        type: polyline
        points:
          - - 0.56
            - 0.42
          - - 0.56
            - 0.54
        stroke: "#9e9e9e"
      - face: front
        type: rect
        u: 0.72
        v: 0.05
        w: 0.16
        h: 0.05
        fill: "#c6c6c6"
        stroke: "#c6c6c6"
  - id: tray-far-post-92
    x: 92
    y: 41
    z: 95
    w: 5
    d: 5
    h: 13
    fill: "#e2e2e2"
    stroke: "#a4a4a4"
  - id: tray-far-post-150
    x: 150
    y: 41
    z: 95
    w: 5
    d: 5
    h: 13
    fill: "#e2e2e2"
    stroke: "#a4a4a4"
  - id: tray-far-post-208
    x: 208
    y: 41
    z: 95
    w: 5
    d: 5
    h: 13
    fill: "#e2e2e2"
    stroke: "#a4a4a4"
  - id: tray-far-post-268
    x: 268
    y: 41
    z: 95
    w: 5
    d: 5
    h: 13
    fill: "#e2e2e2"
    stroke: "#a4a4a4"
  - id: tray-far
    x: 86
    y: 38
    z: 108
    w: 192
    d: 13
    h: 7
    fill: "#e7e7e7"
    stroke: "#a4a4a4"
    features:
      - face: top
        type: grid
        style: lines
        u: 0
        v: 0.14
        w: 1
        h: 0.72
        cols: 24
        rows: 1
        stroke: "#b8b8b8"
      - face: front
        type: polyline
        points:
          - - 0
            - 0.5
          - - 1
            - 0.5
        stroke: "#b8b8b8"
  - id: tray-near-post-92
    x: 92
    y: 161
    z: 95
    w: 5
    d: 5
    h: 13
    fill: "#e2e2e2"
    stroke: "#a4a4a4"
  - id: tray-near-post-150
    x: 150
    y: 161
    z: 95
    w: 5
    d: 5
    h: 13
    fill: "#e2e2e2"
    stroke: "#a4a4a4"
  - id: tray-near-post-208
    x: 208
    y: 161
    z: 95
    w: 5
    d: 5
    h: 13
    fill: "#e2e2e2"
    stroke: "#a4a4a4"
  - id: tray-near-post-268
    x: 268
    y: 161
    z: 95
    w: 5
    d: 5
    h: 13
    fill: "#e2e2e2"
    stroke: "#a4a4a4"
  - id: tray-near
    x: 86
    y: 158
    z: 108
    w: 192
    d: 13
    h: 7
    fill: "#e7e7e7"
    stroke: "#a4a4a4"
    features:
      - face: top
        type: grid
        style: lines
        u: 0
        v: 0.14
        w: 1
        h: 0.72
        cols: 24
        rows: 1
        stroke: "#b8b8b8"
      - face: front
        type: polyline
        points:
          - - 0
            - 0.5
          - - 1
            - 0.5
        stroke: "#b8b8b8"
labels:
  - anchor:
      - 12
      - 108
      - 56
    name: Cooling
    value: CRAC
    placement: side
    side: end
  - anchor:
      - 294
      - 106
      - 13
    name: Cold aisle
    value: 1.8 m wide
    placement: side
    side: start
```

## 05-storage-array

```iso
title: 05 Four storage nodes and switch
style: technical
width: auto
parts:
  - id: node-0-ped
    x: 0
    y: 8
    z: 0
    w: 62
    d: 62
    h: 12
    r: 10
    state: on
    features:
      - face: front
        type: grid
        style: slits
        u: 0.14
        v: 0.3
        w: 0.54
        h: 0.4
        cols: 8
        rows: 1
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.76
        v: 0.3
        w: 0.14
        h: 0.38
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: node-0-disks
    type: cylinder
    x: 31
    y: 39
    z: 15
    radius: 27
    h: 14
    stack: 3
    gap: 6.5
    rings: 2
    state: on
  - id: node-1-ped
    x: 82
    y: 8
    z: 0
    w: 62
    d: 62
    h: 12
    r: 10
    state: on
    features:
      - face: front
        type: grid
        style: slits
        u: 0.14
        v: 0.3
        w: 0.54
        h: 0.4
        cols: 8
        rows: 1
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.76
        v: 0.3
        w: 0.14
        h: 0.38
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: node-1-disks
    type: cylinder
    x: 113
    y: 39
    z: 15
    radius: 27
    h: 14
    stack: 3
    gap: 6.5
    rings: 2
    state: on
  - id: node-2-ped
    x: 164
    y: 8
    z: 0
    w: 62
    d: 62
    h: 12
    r: 10
    state: on
    features:
      - face: front
        type: grid
        style: slits
        u: 0.14
        v: 0.3
        w: 0.54
        h: 0.4
        cols: 8
        rows: 1
        stroke: "#eaa89d"
      - face: front
        type: rect
        u: 0.76
        v: 0.3
        w: 0.14
        h: 0.38
        fill: "#bd1710"
        stroke: "#bd1710"
  - id: node-2-disks
    type: cylinder
    x: 195
    y: 39
    z: 15
    radius: 27
    h: 14
    stack: 3
    gap: 6.5
    rings: 2
    state: on
  - id: node-3-ped
    x: 246
    y: 8
    z: 0
    w: 62
    d: 62
    h: 12
    r: 10
    features:
      - face: front
        type: grid
        style: slits
        u: 0.14
        v: 0.3
        w: 0.54
        h: 0.4
        cols: 8
        rows: 1
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.76
        v: 0.3
        w: 0.14
        h: 0.38
        fill: "#c6c6c6"
        stroke: "#c6c6c6"
  - id: node-3-disks
    type: cylinder
    x: 277
    y: 39
    z: 15
    radius: 27
    h: 14
    stack: 3
    gap: 6.5
    rings: 2
    dashed: true
  - id: switch
    x: 72
    y: 118
    z: 0
    w: 132
    d: 44
    h: 24
    r: 4
    features:
      - face: top
        type: rect
        u: 0.08
        v: 0.24
        w: 0.28
        h: 0.5
        fill: none
        stroke: "#c6c6c6"
      - face: top
        type: grid
        style: slits
        u: 0.48
        v: 0.2
        w: 0.42
        h: 0.6
        cols: 10
        rows: 1
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.04
        v: 0.2
        w: 0.16
        h: 0.6
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: rect
        u: 0.24
        v: 0.16
        w: 0.54
        h: 0.12
        fill: none
        stroke: "#c6c6c6"
      - face: front
        type: grid
        style: cells
        u: 0.24
        v: 0.36
        w: 0.54
        h: 0.46
        cols: 8
        rows: 1
        gap: 0.18
      - face: front
        type: grid
        style: slits
        u: 0.82
        v: 0.2
        w: 0.14
        h: 0.6
        cols: 5
        rows: 1
        stroke: "#c6c6c6"
      - face: right
        type: rect
        u: 0.14
        v: 0.28
        w: 0.24
        h: 0.44
        fill: none
        stroke: "#9e9e9e"
      - face: right
        type: grid
        style: slits
        u: 0.48
        v: 0.22
        w: 0.4
        h: 0.56
        cols: 6
        rows: 1
        stroke: "#c6c6c6"
cables:
  - points:
      - - 31
        - 70
        - 2
      - - 31
        - 94
        - 2
      - - 92
        - 94
        - 2
      - - 92
        - 118
        - 2
    state: on
    color: "#c51e17"
  - points:
      - - 113
        - 70
        - 2
      - - 113
        - 118
        - 2
    state: on
    color: "#c51e17"
  - points:
      - - 195
        - 70
        - 2
      - - 195
        - 90
        - 2
      - - 154
        - 90
        - 2
      - - 154
        - 118
        - 2
    state: on
    color: "#c51e17"
  - points:
      - - 277
        - 70
        - 2
      - - 277
        - 102
        - 2
      - - 186
        - 102
        - 2
      - - 186
        - 118
        - 2
    dashed: true
    color: "#9e9e9e"
```

## 06-hdd-cutaway

```iso
title: 06 Open hard disk
style: technical
width: auto
parts:
  - id: floor
    x: 8
    y: 8
    z: 0
    w: 254
    d: 171
    h: 8
  - id: wall-back
    x: 0
    y: 0
    z: 0
    w: 270
    d: 8
    h: 46
  - id: wall-left
    x: 0
    y: 8
    z: 0
    w: 8
    d: 171
    h: 46
  - id: boss-bl
    x: 8
    y: 8
    z: 8
    w: 14
    d: 14
    h: 24
    features:
      - face: top
        type: ring
        u: 0.5
        v: 0.5
        radius: 3.2
        stroke: "#9e9e9e"
  - id: boss-fl
    x: 8
    y: 165
    z: 8
    w: 14
    d: 14
    h: 24
    features:
      - face: top
        type: ring
        u: 0.5
        v: 0.5
        radius: 3.2
        stroke: "#9e9e9e"
  - id: boss-br
    x: 248
    y: 8
    z: 8
    w: 14
    d: 14
    h: 24
    features:
      - face: top
        type: ring
        u: 0.5
        v: 0.5
        radius: 3.2
        stroke: "#9e9e9e"
  - id: boss-fr
    x: 248
    y: 165
    z: 8
    w: 14
    d: 14
    h: 24
    features:
      - face: top
        type: ring
        u: 0.5
        v: 0.5
        radius: 3.2
        stroke: "#9e9e9e"
  - id: platter
    type: extrude
    points:
      - - 178
        - 88
      - - 177.61
        - 95.84
      - - 176.46
        - 103.61
      - - 174.56
        - 111.22
      - - 171.91
        - 118.61
      - - 168.55
        - 125.71
      - - 164.52
        - 132.45
      - - 159.84
        - 138.75
      - - 154.57
        - 144.57
      - - 148.75
        - 149.84
      - - 142.45
        - 154.52
      - - 135.71
        - 158.55
      - - 128.61
        - 161.91
      - - 121.22
        - 164.56
      - - 113.61
        - 166.46
      - - 105.84
        - 167.61
      - - 98
        - 168
      - - 90.16
        - 167.61
      - - 82.39
        - 166.46
      - - 74.78
        - 164.56
      - - 67.39
        - 161.91
      - - 60.29
        - 158.55
      - - 53.55
        - 154.52
      - - 47.25
        - 149.84
      - - 41.43
        - 144.57
      - - 36.16
        - 138.75
      - - 31.48
        - 132.45
      - - 27.45
        - 125.71
      - - 24.09
        - 118.61
      - - 21.44
        - 111.22
      - - 19.54
        - 103.61
      - - 18.39
        - 95.84
      - - 18
        - 88
      - - 18.39
        - 80.16
      - - 19.54
        - 72.39
      - - 21.44
        - 64.78
      - - 24.09
        - 57.39
      - - 27.45
        - 50.29
      - - 31.48
        - 43.55
      - - 36.16
        - 37.25
      - - 41.43
        - 31.43
      - - 47.25
        - 26.16
      - - 53.55
        - 21.48
      - - 60.29
        - 17.45
      - - 67.39
        - 14.09
      - - 74.78
        - 11.44
      - - 82.39
        - 9.54
      - - 90.16
        - 8.39
      - - 98
        - 8
      - - 105.84
        - 8.39
      - - 113.61
        - 9.54
      - - 121.22
        - 11.44
      - - 128.61
        - 14.09
      - - 135.71
        - 17.45
      - - 142.45
        - 21.48
      - - 148.75
        - 26.16
      - - 154.57
        - 31.43
      - - 159.84
        - 37.25
      - - 164.52
        - 43.55
      - - 168.55
        - 50.29
      - - 171.91
        - 57.39
      - - 174.56
        - 64.78
      - - 176.46
        - 72.39
      - - 177.61
        - 80.16
    z: 12
    h: 6
  - id: tracks-inner
    type: ring
    plane: z
    x: 98
    y: 88
    z: 18.4
    radius: 46
    rings:
      - 46
      - 39
      - 32
    segments: 64
    stroke: "#c6c6c6"
  - id: tracks-red
    type: ring
    plane: z
    x: 98
    y: 88
    z: 18.6
    radius: 75
    rings:
      - 75
      - 69
      - 63
      - 57
      - 51
    segments: 64
    state: on
    color: "#c51e17"
  - id: hub
    type: cylinder
    x: 98
    y: 88
    z: 18.8
    radius: 22
    h: 8
    rings: 1
  - id: hub-cap
    type: cylinder
    x: 98
    y: 88
    z: 26.8
    radius: 9.5
    h: 3
  - id: rim-tab
    x: 170
    y: 120
    z: 18
    w: 18
    d: 10
    h: 8
  - id: vcm-anchor
    type: extrude
    points:
      - - 204
        - 14
      - - 252
        - 14
      - - 252
        - 72
      - - 228
        - 78
      - - 198
        - 48
    z: 8
    h: 15
    features:
      - face: top
        type: ring
        u: 0.25
        v: 0.26
        radius: 3.5
        stroke: "#9e9e9e"
      - face: top
        type: ring
        u: 0.78
        v: 0.24
        radius: 3.5
        stroke: "#9e9e9e"
      - face: top
        type: ring
        u: 0.74
        v: 0.74
        radius: 3.5
        stroke: "#9e9e9e"
  - id: flex-ribbon
    type: line
    points:
      - - 190
        - 168
        - 12
      - - 220
        - 150
        - 13
      - - 234
        - 114
        - 14
      - - 218
        - 72
        - 16
    stroke: "#9e9e9e"
  - id: flex-ribbon-2
    type: line
    points:
      - - 196
        - 168
        - 12
      - - 226
        - 152
        - 13
      - - 240
        - 116
        - 14
      - - 224
        - 74
        - 16
    stroke: "#c6c6c6"
  - id: pivot
    type: cylinder
    x: 212
    y: 62
    z: 8
    radius: 19
    h: 18
    rings: 1
  - id: actuator-arm
    type: extrude
    points:
      - - 208
        - 52
      - - 216
        - 72
      - - 176
        - 108
      - - 142
        - 138
      - - 134
        - 132
      - - 166
        - 96
    z: 22
    h: 5
    features:
      - face: top
        type: polyline
        points:
          - - 0.24
            - 0.5
          - - 0.76
            - 0.5
        stroke: "#c6c6c6"
  - id: head-tip
    x: 128
    y: 132
    z: 21
    w: 11
    d: 8
    h: 4
  - id: wall-front
    x: 0
    y: 179
    z: 0
    w: 270
    d: 8
    h: 46
    features:
      - face: front
        type: ring
        u: 0.14
        v: 0.52
        radius: 4.5
        stroke: "#9e9e9e"
      - face: front
        type: rect
        u: 0.25
        v: 0.24
        w: 0.16
        h: 0.52
        fill: none
        stroke: "#c6c6c6"
      - face: front
        type: ring
        u: 0.5
        v: 0.52
        radius: 4.5
        stroke: "#9e9e9e"
      - face: front
        type: rect
        u: 0.59
        v: 0.24
        w: 0.16
        h: 0.52
        fill: none
        stroke: "#c6c6c6"
      - face: front
        type: ring
        u: 0.86
        v: 0.52
        radius: 4.5
        stroke: "#9e9e9e"
  - id: wall-right
    x: 262
    y: 8
    z: 0
    w: 8
    d: 179
    h: 46
    features:
      - face: right
        type: rect
        u: 0.14
        v: 0.44
        w: 0.28
        h: 0.22
        fill: none
        stroke: "#9e9e9e"
      - face: right
        type: polyline
        points:
          - - 0.17
            - 0.55
          - - 0.39
            - 0.55
        stroke: "#c6c6c6"
      - face: right
        type: rect
        u: 0.48
        v: 0.44
        w: 0.2
        h: 0.22
        fill: none
        stroke: "#9e9e9e"
      - face: right
        type: polyline
        points:
          - - 0.51
            - 0.55
          - - 0.65
            - 0.55
        stroke: "#c6c6c6"
      - face: right
        type: rect
        u: 0.74
        v: 0.46
        w: 0.12
        h: 0.18
        fill: none
        stroke: "#9e9e9e"
  - id: hub-screw-0
    type: ring
    plane: z
    x: 113
    y: 88
    z: 27
    radius: 1.6
    stroke: "#9e9e9e"
  - id: hub-screw-1
    type: ring
    plane: z
    x: 105.5
    y: 100.99
    z: 27
    radius: 1.6
    stroke: "#9e9e9e"
  - id: hub-screw-2
    type: ring
    plane: z
    x: 90.5
    y: 100.99
    z: 27
    radius: 1.6
    stroke: "#9e9e9e"
  - id: hub-screw-3
    type: ring
    plane: z
    x: 83
    y: 88
    z: 27
    radius: 1.6
    stroke: "#9e9e9e"
  - id: hub-screw-4
    type: ring
    plane: z
    x: 90.5
    y: 75.01
    z: 27
    radius: 1.6
    stroke: "#9e9e9e"
  - id: hub-screw-5
    type: ring
    plane: z
    x: 105.5
    y: 75.01
    z: 27
    radius: 1.6
    stroke: "#9e9e9e"
```

## 07-circuit-board

```iso
title: 07 M.2 module
style: technical
width: auto
parts:
  - id: pcb
    type: extrude
    points:
      - - 0
        - 2
      - - 11
        - 2
      - - 11
        - 0
      - - 300
        - 0
      - - 300
        - 33.5
      - - 297.99
        - 33.87
      - - 296.18
        - 34.93
      - - 294.74
        - 36.59
      - - 293.82
        - 38.68
      - - 293.5
        - 41
      - - 293.82
        - 43.32
      - - 294.74
        - 45.41
      - - 296.18
        - 47.07
      - - 297.99
        - 48.13
      - - 300
        - 48.5
      - - 300
        - 82
      - - 11
        - 82
      - - 11
        - 80
      - - 0
        - 80
      - - 0
        - 67
      - - 13
        - 67
      - - 13
        - 59
      - - 0
        - 59
    z: 0
    h: 4
    features:
      - face: top
        type: grid
        style: filled
        u: 0.004
        v: 0.06
        w: 0.048
        h: 0.64
        cols: 1
        rows: 11
        gap: 0.34
        fill: "#ececec"
        stroke: "#9e9e9e"
      - face: top
        type: grid
        style: filled
        u: 0.004
        v: 0.83
        w: 0.048
        h: 0.12
        cols: 1
        rows: 2
        gap: 0.34
        fill: "#ececec"
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.34
            - 0.08
          - - 0.89
            - 0.08
        stroke: "#c6c6c6"
      - face: top
        type: polyline
        points:
          - - 0.34
            - 0.11
          - - 0.89
            - 0.11
        stroke: "#c6c6c6"
      - face: top
        type: polyline
        points:
          - - 0.34
            - 0.9
          - - 0.89
            - 0.9
        stroke: "#c6c6c6"
      - face: top
        type: polyline
        points:
          - - 0.34
            - 0.93
          - - 0.89
            - 0.93
        stroke: "#c6c6c6"
      - face: top
        type: polyline
        points:
          - - 0.23
            - 0.42
          - - 0.35
            - 0.42
        stroke: "#c6c6c6"
      - face: top
        type: polyline
        points:
          - - 0.23
            - 0.56
          - - 0.35
            - 0.56
        stroke: "#c6c6c6"
      - face: top
        type: rect
        u: 0.91
        v: 0.14
        w: 0.055
        h: 0.18
        fill: none
        stroke: "#c6c6c6"
      - face: top
        type: polyline
        points:
          - - 0.922
            - 0.2
          - - 0.952
            - 0.2
        stroke: "#c6c6c6"
      - face: top
        type: polyline
        points:
          - - 0.922
            - 0.26
          - - 0.946
            - 0.26
        stroke: "#c6c6c6"
  - id: ic-ctrl
    x: 30
    y: 14
    z: 4
    w: 36
    d: 36
    h: 4
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        fill: none
        stroke: "#c6c6c6"
      - face: top
        type: ring
        u: 0.24
        v: 0.24
        radius: 2
        stroke: "#9e9e9e"
  - id: inductor
    x: 32
    y: 56
    z: 4
    w: 18
    d: 18
    h: 4.5
    r: 4
    features:
      - face: top
        type: ring
        u: 0.5
        v: 0.5
        radius: 5.5
        stroke: "#c6c6c6"
  - id: ic-dram
    x: 76
    y: 18
    z: 4
    w: 24
    d: 34
    h: 3.5
    features:
      - face: top
        type: ring
        u: 0.24
        v: 0.2
        radius: 1.8
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.2
            - 0.52
          - - 0.8
            - 0.52
        stroke: "#c6c6c6"
      - face: top
        type: polyline
        points:
          - - 0.2
            - 0.68
          - - 0.7
            - 0.68
        stroke: "#c6c6c6"
  - id: smd-far-1
    x: 30
    y: 4
    z: 4
    w: 5
    d: 4
    h: 2
    repeat:
      cols: 3
      dx: 7
  - id: smd-far-2
    x: 64
    y: 4
    z: 4
    w: 5
    d: 4
    h: 2
    repeat:
      cols: 3
      dx: 7
  - id: smd-2x2
    x: 54
    y: 58
    z: 4
    w: 5
    d: 5
    h: 2
    repeat:
      cols: 2
      rows: 2
      dx: 8
      dy: 8
  - id: smd-row4
    x: 76
    y: 60
    z: 4
    w: 4.5
    d: 6
    h: 2
    repeat:
      cols: 4
      dx: 6.5
  - id: smd-end
    x: 274
    y: 58
    z: 4
    w: 5
    d: 6
    h: 2
    repeat:
      cols: 2
      dx: 7.5
  - id: carrier-0
    x: 108
    y: 12
    z: 4
    w: 36
    d: 58
    h: 3.5
    features:
      - face: top
        type: rect
        u: 0.08
        v: 0.08
        w: 0.38
        h: 0.38
        fill: "#fcede9"
        stroke: "#c51e17"
      - face: top
        type: rect
        u: 0.08
        v: 0.54
        w: 0.38
        h: 0.38
        fill: "#fcede9"
        stroke: "#c51e17"
      - face: top
        type: rect
        u: 0.54
        v: 0.08
        w: 0.38
        h: 0.38
        fill: "#fcede9"
        stroke: "#c51e17"
      - face: top
        type: rect
        u: 0.54
        v: 0.54
        w: 0.38
        h: 0.38
        fill: "#fcede9"
        stroke: "#c51e17"
  - id: carrier-1
    x: 150
    y: 12
    z: 4
    w: 36
    d: 58
    h: 3.5
    features:
      - face: top
        type: rect
        u: 0.08
        v: 0.08
        w: 0.38
        h: 0.38
        fill: "#fcede9"
        stroke: "#c51e17"
      - face: top
        type: rect
        u: 0.08
        v: 0.54
        w: 0.38
        h: 0.38
        fill: "#fcede9"
        stroke: "#c51e17"
      - face: top
        type: rect
        u: 0.54
        v: 0.08
        w: 0.38
        h: 0.38
        fill: "#fcede9"
        stroke: "#c51e17"
      - face: top
        type: rect
        u: 0.54
        v: 0.54
        w: 0.38
        h: 0.38
        fill: "#fcede9"
        stroke: "#c51e17"
  - id: carrier-2
    x: 192
    y: 12
    z: 4
    w: 36
    d: 58
    h: 3.5
    features:
      - face: top
        type: rect
        u: 0.08
        v: 0.08
        w: 0.38
        h: 0.38
        fill: "#fcede9"
        stroke: "#c51e17"
      - face: top
        type: rect
        u: 0.08
        v: 0.54
        w: 0.38
        h: 0.38
        fill: "#fcede9"
        stroke: "#c51e17"
      - face: top
        type: rect
        u: 0.54
        v: 0.08
        w: 0.38
        h: 0.38
        fill: none
        stroke: "#c6c6c6"
      - face: top
        type: rect
        u: 0.54
        v: 0.54
        w: 0.38
        h: 0.38
        fill: none
        stroke: "#c6c6c6"
  - id: carrier-3
    x: 234
    y: 12
    z: 4
    w: 36
    d: 58
    h: 3.5
    features:
      - face: top
        type: rect
        u: 0.08
        v: 0.08
        w: 0.38
        h: 0.38
        fill: none
        stroke: "#c6c6c6"
      - face: top
        type: rect
        u: 0.08
        v: 0.54
        w: 0.38
        h: 0.38
        fill: none
        stroke: "#c6c6c6"
      - face: top
        type: rect
        u: 0.54
        v: 0.08
        w: 0.38
        h: 0.38
        fill: none
        stroke: "#c6c6c6"
      - face: top
        type: rect
        u: 0.54
        v: 0.54
        w: 0.38
        h: 0.38
        fill: none
        stroke: "#c6c6c6"
```

## 08-graphics-card

```iso
title: 08 Triple-fan GPU
style: technical
width: auto
parts:
  - id: pcie-short
    x: 78
    y: 126
    z: -10
    w: 22
    d: 5
    h: 10
    features:
      - face: front
        type: grid
        style: lines
        u: 0.06
        v: 0.1
        w: 0.88
        h: 0.85
        cols: 6
        rows: 1
        stroke: "#c6c6c6"
  - id: pcie-long
    x: 108
    y: 126
    z: -10
    w: 128
    d: 5
    h: 10
    features:
      - face: front
        type: grid
        style: lines
        u: 0.03
        v: 0.1
        w: 0.94
        h: 0.85
        cols: 28
        rows: 1
        stroke: "#c6c6c6"
  - id: pcb
    x: -16
    y: 0
    z: 0
    w: 290
    d: 136
    h: 5
  - id: pwr-header
    x: -16
    y: 88
    z: 5
    w: 16
    d: 39
    h: 23
    features:
      - face: top
        type: grid
        style: cells
        u: 0.14
        v: 0.1
        w: 0.72
        h: 0.8
        cols: 2
        rows: 4
        gap: 0.18
  - id: fin-stack
    x: 4
    y: 2
    z: 5
    w: 266
    d: 132
    h: 22
    features:
      - face: front
        type: grid
        style: lines
        u: 0.01
        v: 0.04
        w: 0.98
        h: 0.92
        cols: 44
        rows: 1
        stroke: "#c6c6c6"
  - id: shroud
    x: 0
    y: 0
    z: 27
    w: 274
    d: 136
    h: 11
    r: 6
    features:
      - face: top
        type: ring
        u: 0.1897810218978102
        v: 0.5
        radius: 41
        fill: "#e8e8e8"
        segments: 40
        stroke: "#bdbdbd"
      - face: top
        type: ring
        u: 0.1897810218978102
        v: 0.519
        radius: 38
        fill: "#f2f2f2"
        segments: 40
        stroke: "#d0d0d0"
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.2336
            - 0.519
          - - 0.2476
            - 0.5425
          - - 0.2586
            - 0.5751
          - - 0.2663
            - 0.6123
          - - 0.272
            - 0.6494
          - - 0.278
            - 0.6825
          - - 0.2867
            - 0.7084
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.2207
            - 0.5814
          - - 0.2224
            - 0.618
          - - 0.2187
            - 0.6567
          - - 0.2111
            - 0.6939
          - - 0.2022
            - 0.7283
          - - 0.1948
            - 0.7602
          - - 0.1919
            - 0.791
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.1898
            - 0.6072
          - - 0.1781
            - 0.6355
          - - 0.1619
            - 0.6576
          - - 0.1435
            - 0.6731
          - - 0.1251
            - 0.6846
          - - 0.1086
            - 0.6967
          - - 0.0958
            - 0.7143
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.1588
            - 0.5814
          - - 0.1406
            - 0.5848
          - - 0.1214
            - 0.5773
          - - 0.1029
            - 0.562
          - - 0.0859
            - 0.5439
          - - 0.0701
            - 0.529
          - - 0.0548
            - 0.5232
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.146
            - 0.519
          - - 0.1319
            - 0.4955
          - - 0.121
            - 0.4629
          - - 0.1133
            - 0.4257
          - - 0.1076
            - 0.3886
          - - 0.1016
            - 0.3555
          - - 0.0928
            - 0.3296
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.1588
            - 0.4566
          - - 0.1571
            - 0.42
          - - 0.1609
            - 0.3813
          - - 0.1684
            - 0.3441
          - - 0.1774
            - 0.3097
          - - 0.1848
            - 0.2778
          - - 0.1877
            - 0.247
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.1898
            - 0.4308
          - - 0.2015
            - 0.4025
          - - 0.2177
            - 0.3804
          - - 0.2361
            - 0.3649
          - - 0.2545
            - 0.3534
          - - 0.2709
            - 0.3413
          - - 0.2838
            - 0.3237
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.2207
            - 0.4566
          - - 0.2389
            - 0.4532
          - - 0.2581
            - 0.4607
          - - 0.2766
            - 0.476
          - - 0.2937
            - 0.4941
          - - 0.3095
            - 0.509
          - - 0.3248
            - 0.5148
      - face: top
        type: ring
        u: 0.5
        v: 0.5
        radius: 41
        fill: "#e8e8e8"
        segments: 40
        stroke: "#bdbdbd"
      - face: top
        type: ring
        u: 0.5
        v: 0.519
        radius: 38
        fill: "#f2f2f2"
        segments: 40
        stroke: "#d0d0d0"
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.5438
            - 0.519
          - - 0.5578
            - 0.5425
          - - 0.5688
            - 0.5751
          - - 0.5765
            - 0.6123
          - - 0.5822
            - 0.6494
          - - 0.5882
            - 0.6825
          - - 0.5969
            - 0.7084
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.531
            - 0.5814
          - - 0.5326
            - 0.618
          - - 0.5289
            - 0.6567
          - - 0.5213
            - 0.6939
          - - 0.5124
            - 0.7283
          - - 0.505
            - 0.7602
          - - 0.5021
            - 0.791
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.5
            - 0.6072
          - - 0.4883
            - 0.6355
          - - 0.4721
            - 0.6576
          - - 0.4537
            - 0.6731
          - - 0.4353
            - 0.6846
          - - 0.4189
            - 0.6967
          - - 0.406
            - 0.7143
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.469
            - 0.5814
          - - 0.4508
            - 0.5848
          - - 0.4317
            - 0.5773
          - - 0.4132
            - 0.562
          - - 0.3961
            - 0.5439
          - - 0.3803
            - 0.529
          - - 0.365
            - 0.5232
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.4562
            - 0.519
          - - 0.4422
            - 0.4955
          - - 0.4312
            - 0.4629
          - - 0.4235
            - 0.4257
          - - 0.4178
            - 0.3886
          - - 0.4118
            - 0.3555
          - - 0.4031
            - 0.3296
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.469
            - 0.4566
          - - 0.4674
            - 0.42
          - - 0.4711
            - 0.3813
          - - 0.4787
            - 0.3441
          - - 0.4876
            - 0.3097
          - - 0.495
            - 0.2778
          - - 0.4979
            - 0.247
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.5
            - 0.4308
          - - 0.5117
            - 0.4025
          - - 0.5279
            - 0.3804
          - - 0.5463
            - 0.3649
          - - 0.5647
            - 0.3534
          - - 0.5811
            - 0.3413
          - - 0.594
            - 0.3237
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.531
            - 0.4566
          - - 0.5492
            - 0.4532
          - - 0.5683
            - 0.4607
          - - 0.5868
            - 0.476
          - - 0.6039
            - 0.4941
          - - 0.6197
            - 0.509
          - - 0.635
            - 0.5148
      - face: top
        type: ring
        u: 0.8102189781021898
        v: 0.5
        radius: 41
        fill: "#e8e8e8"
        segments: 40
        stroke: "#bdbdbd"
      - face: top
        type: ring
        u: 0.8102189781021898
        v: 0.519
        radius: 38
        fill: "#f2f2f2"
        segments: 40
        stroke: "#d0d0d0"
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.854
            - 0.519
          - - 0.8681
            - 0.5425
          - - 0.879
            - 0.5751
          - - 0.8867
            - 0.6123
          - - 0.8924
            - 0.6494
          - - 0.8984
            - 0.6825
          - - 0.9072
            - 0.7084
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.8412
            - 0.5814
          - - 0.8429
            - 0.618
          - - 0.8391
            - 0.6567
          - - 0.8316
            - 0.6939
          - - 0.8226
            - 0.7283
          - - 0.8152
            - 0.7602
          - - 0.8123
            - 0.791
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.8102
            - 0.6072
          - - 0.7985
            - 0.6355
          - - 0.7823
            - 0.6576
          - - 0.7639
            - 0.6731
          - - 0.7455
            - 0.6846
          - - 0.7291
            - 0.6967
          - - 0.7162
            - 0.7143
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.7793
            - 0.5814
          - - 0.7611
            - 0.5848
          - - 0.7419
            - 0.5773
          - - 0.7234
            - 0.562
          - - 0.7063
            - 0.5439
          - - 0.6905
            - 0.529
          - - 0.6752
            - 0.5232
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.7664
            - 0.519
          - - 0.7524
            - 0.4955
          - - 0.7414
            - 0.4629
          - - 0.7337
            - 0.4257
          - - 0.728
            - 0.3886
          - - 0.722
            - 0.3555
          - - 0.7133
            - 0.3296
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.7793
            - 0.4566
          - - 0.7776
            - 0.42
          - - 0.7813
            - 0.3813
          - - 0.7889
            - 0.3441
          - - 0.7978
            - 0.3097
          - - 0.8052
            - 0.2778
          - - 0.8081
            - 0.247
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.8102
            - 0.4308
          - - 0.8219
            - 0.4025
          - - 0.8381
            - 0.3804
          - - 0.8565
            - 0.3649
          - - 0.8749
            - 0.3534
          - - 0.8914
            - 0.3413
          - - 0.9042
            - 0.3237
      - face: top
        type: polyline
        stroke: "#aaa"
        points:
          - - 0.8412
            - 0.4566
          - - 0.8594
            - 0.4532
          - - 0.8786
            - 0.4607
          - - 0.8971
            - 0.476
          - - 0.9141
            - 0.4941
          - - 0.9299
            - 0.509
          - - 0.9452
            - 0.5148
      - face: top
        type: polyline
        points:
          - - 0.025
            - 0.038
          - - 0.98
            - 0.038
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.03
        v: 0.3
        w: 0.11
        h: 0.4
        fill: none
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.17
        v: 0.3
        w: 0.062
        h: 0.4
        fill: "#f8dbd5"
        stroke: "#c51e17"
      - face: front
        type: rect
        u: 0.24
        v: 0.3
        w: 0.062
        h: 0.4
        fill: "#f8dbd5"
        stroke: "#c51e17"
      - face: front
        type: rect
        u: 0.32
        v: 0.3
        w: 0.062
        h: 0.4
        fill: "#f8dbd5"
        stroke: "#c51e17"
      - face: front
        type: rect
        u: 0.39
        v: 0.3
        w: 0.062
        h: 0.4
        fill: "#f8dbd5"
        stroke: "#c51e17"
      - face: front
        type: rect
        u: 0.47
        v: 0.3
        w: 0.062
        h: 0.4
        fill: "#f8dbd5"
        stroke: "#c51e17"
      - face: front
        type: rect
        u: 0.55
        v: 0.3
        w: 0.062
        h: 0.4
        fill: "#f8dbd5"
        stroke: "#c51e17"
      - face: front
        type: rect
        u: 0.62
        v: 0.3
        w: 0.062
        h: 0.4
        fill: "#f8dbd5"
        stroke: "#c51e17"
      - face: front
        type: rect
        u: 0.7
        v: 0.3
        w: 0.062
        h: 0.4
        fill: none
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.77
        v: 0.3
        w: 0.062
        h: 0.4
        fill: none
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.85
        v: 0.3
        w: 0.062
        h: 0.4
        fill: none
        stroke: "#c6c6c6"
  - id: hub-0
    type: cylinder
    x: 52
    y: 68
    z: 38
    radius: 13
    h: 2
    rings: 1
  - id: hub-1
    type: cylinder
    x: 137
    y: 68
    z: 38
    radius: 13
    h: 2
    rings: 1
  - id: hub-2
    type: cylinder
    x: 222
    y: 68
    z: 38
    radius: 13
    h: 2
    rings: 1
  - id: io-ear
    x: 278
    y: -9
    z: -10
    w: 10
    d: 9
    h: 50
    features:
      - face: front
        type: rect
        u: 0.24
        v: 0.38
        w: 0.52
        h: 0.24
        fill: none
        stroke: "#c6c6c6"
  - id: io-bracket
    x: 274
    y: 0
    z: -10
    w: 4
    d: 136
    h: 50
    features:
      - face: right
        type: grid
        style: cells
        u: 0.14
        v: 0.07
        w: 0.75
        h: 0.42
        cols: 11
        rows: 1
        gap: 0.45
        stroke: "#c6c6c6"
      - face: right
        type: rect
        u: 0.05
        v: 0.54
        w: 0.09
        h: 0.22
        fill: none
        stroke: "#c6c6c6"
      - face: right
        type: grid
        style: cells
        u: 0.18
        v: 0.56
        w: 0.72
        h: 0.22
        cols: 4
        rows: 1
        gap: 0.22
```

## 09-motherboard

```iso
title: 09 Motherboard with two DIMMs
style: technical
colors:
  left: "#f6f6f6"
  right: "#eeeeee"
  edge: "#a8a8a8"
  etch: "#cecece"
width: 545
parts:
  - id: pcb
    x: 0
    y: 0
    z: 0
    w: 260
    d: 207
    h: 4
    holes:
      - type: circle
        x: 10
        y: 10
        radius: 3.5
      - type: circle
        x: 250
        y: 10
        radius: 3.5
      - type: circle
        x: 10
        y: 197
        radius: 3.5
      - type: circle
        x: 250
        y: 197
        radius: 3.5
      - type: circle
        x: 250
        y: 104
        radius: 3.5
      - type: circle
        x: 130
        y: 197
        radius: 3.5
    features:
      - face: top
        type: rect
        u: 0.702
        v: 0.54
        w: 0.088
        h: 0.3
        fill: none
        dashed: true
        stroke: "#a8a8a8"
      - face: top
        type: ring
        u: 0.746
        v: 0.59
        radius: 3
        stroke: "#cecece"
      - face: top
        type: ring
        u: 0.746
        v: 0.68
        radius: 2.1
        stroke: "#cecece"
      - face: top
        type: ring
        u: 0.746
        v: 0.77
        radius: 2.1
        stroke: "#cecece"
  - id: io-usb-1
    x: 10
    y: 186
    z: 4
    w: 16
    d: 20
    h: 14
    features:
      - face: front
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.31
        fill: "#e4e4e4"
        stroke: "#a8a8a8"
      - face: front
        type: rect
        u: 0.14
        v: 0.55
        w: 0.72
        h: 0.31
        fill: "#e4e4e4"
        stroke: "#a8a8a8"
  - id: io-usb-2
    x: 29
    y: 186
    z: 4
    w: 16
    d: 20
    h: 14
    features:
      - face: front
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.31
        fill: "#e4e4e4"
        stroke: "#a8a8a8"
      - face: front
        type: rect
        u: 0.14
        v: 0.55
        w: 0.72
        h: 0.31
        fill: "#e4e4e4"
        stroke: "#a8a8a8"
  - id: io-usb-3
    x: 48
    y: 186
    z: 4
    w: 16
    d: 20
    h: 14
    features:
      - face: front
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.31
        fill: "#e4e4e4"
        stroke: "#a8a8a8"
      - face: front
        type: rect
        u: 0.14
        v: 0.55
        w: 0.72
        h: 0.31
        fill: "#e4e4e4"
        stroke: "#a8a8a8"
  - id: io-lan
    x: 67
    y: 184
    z: 4
    w: 20
    d: 22
    h: 19
    features:
      - face: front
        type: rect
        u: 0.16
        v: 0.12
        w: 0.68
        h: 0.34
        fill: "#e4e4e4"
        stroke: "#a8a8a8"
      - face: front
        type: rect
        u: 0.16
        v: 0.54
        w: 0.68
        h: 0.15
        fill: "#e4e4e4"
        stroke: "#a8a8a8"
      - face: front
        type: rect
        u: 0.16
        v: 0.75
        w: 0.68
        h: 0.15
        fill: "#e4e4e4"
        stroke: "#a8a8a8"
  - id: io-slim
    x: 90
    y: 187
    z: 4
    w: 11
    d: 19
    h: 14
    features:
      - face: front
        type: rect
        u: 0.18
        v: 0.16
        w: 0.64
        h: 0.28
        fill: "#e4e4e4"
        stroke: "#a8a8a8"
      - face: front
        type: rect
        u: 0.18
        v: 0.56
        w: 0.64
        h: 0.28
        fill: "#e4e4e4"
        stroke: "#a8a8a8"
  - id: io-audio
    x: 104
    y: 184
    z: 4
    w: 23
    d: 26
    h: 17
    features:
      - face: front
        type: ring
        u: 0.22
        v: 0.34
        radius: 2.1
        stroke: "#a8a8a8"
      - face: front
        type: ring
        u: 0.5
        v: 0.34
        radius: 2.1
        stroke: "#a8a8a8"
      - face: front
        type: ring
        u: 0.78
        v: 0.34
        radius: 2.1
        stroke: "#a8a8a8"
      - face: front
        type: ring
        u: 0.22
        v: 0.7
        radius: 2.1
        stroke: "#a8a8a8"
      - face: front
        type: ring
        u: 0.5
        v: 0.7
        radius: 2.1
        stroke: "#a8a8a8"
      - face: front
        type: ring
        u: 0.78
        v: 0.7
        radius: 2.1
        stroke: "#a8a8a8"
  - id: vrm-io-bar
    x: 10
    y: 162
    z: 4
    w: 94
    d: 13
    h: 14
    features:
      - face: top
        type: grid
        style: lines
        u: 0.04
        v: 0.08
        w: 0.92
        h: 0.84
        cols: 16
        rows: 1
        stroke: "#cecece"
      - face: front
        type: grid
        style: lines
        u: 0.04
        v: 0.12
        w: 0.92
        h: 0.76
        cols: 16
        rows: 1
        stroke: "#cecece"
  - id: cpu-base
    x: 45
    y: 91
    z: 4
    w: 52
    d: 52
    h: 4.5
    features:
      - face: top
        type: rect
        u: 0.08
        v: 0.08
        w: 0.84
        h: 0.84
        fill: none
        stroke: "#dcdcdc"
  - id: cpu-die
    x: 54
    y: 100
    z: 8.5
    w: 34
    d: 34
    h: 3.5
    features:
      - face: top
        type: rect
        u: 0.22
        v: 0.22
        w: 0.56
        h: 0.56
        fill: none
        stroke: "#dcdcdc"
  - id: vrm-left
    x: 10
    y: 78
    z: 4
    w: 13
    d: 80
    h: 12
    features:
      - face: top
        type: grid
        style: lines
        u: 0.08
        v: 0.04
        w: 0.84
        h: 0.92
        cols: 1
        rows: 16
        stroke: "#cecece"
  - id: vrm-back
    x: 14
    y: 12
    z: 4
    w: 46
    d: 13
    h: 11
    features:
      - face: top
        type: grid
        style: lines
        u: 0.04
        v: 0.08
        w: 0.92
        h: 0.84
        cols: 10
        rows: 1
        stroke: "#cecece"
  - id: caps-left
    type: cylinder
    x: 28
    y: 86
    z: 4
    radius: 2.3
    h: 7.5
    repeat:
      rows: 8
      dy: 8.2
  - id: atx-24
    x: 74
    y: 10
    z: 4
    w: 56
    d: 11
    h: 9.5
    features:
      - face: top
        type: grid
        style: cells
        u: 0.04
        v: 0.16
        w: 0.92
        h: 0.68
        cols: 10
        rows: 2
        gap: 0.24
        stroke: "#cecece"
  - id: atx-extra
    x: 142
    y: 10
    z: 4
    w: 14
    d: 10
    h: 7.5
    features:
      - face: top
        type: rect
        u: 0.2
        v: 0.22
        w: 0.6
        h: 0.56
        fill: none
        stroke: "#cecece"
  - id: sata-blocks
    x: 190
    y: 6
    z: 4
    w: 9
    d: 9
    h: 5.5
    repeat:
      cols: 4
      dx: 14
    features:
      - face: top
        type: rect
        u: 0.2
        v: 0.22
        w: 0.6
        h: 0.56
        fill: none
        stroke: "#cecece"
  - id: dimm-slot-0
    x: 18
    y: 38
    z: 4
    w: 114
    d: 4.5
    h: 5
  - id: dimm-latch-l-0
    x: 14.5
    y: 37.7
    z: 4
    w: 3.5
    d: 5.1
    h: 6.5
  - id: dimm-latch-r-0
    x: 132
    y: 37.7
    z: 4
    w: 3.5
    d: 5.1
    h: 6.5
  - id: dimm-slot-1
    x: 18
    y: 48
    z: 4
    w: 114
    d: 4.5
    h: 5
  - id: dimm-latch-l-1
    x: 14.5
    y: 47.7
    z: 4
    w: 3.5
    d: 5.1
    h: 6.5
  - id: dimm-latch-r-1
    x: 132
    y: 47.7
    z: 4
    w: 3.5
    d: 5.1
    h: 6.5
  - id: dimm-slot-2
    x: 18
    y: 58
    z: 4
    w: 114
    d: 4.5
    h: 5
  - id: dimm-latch-l-2
    x: 14.5
    y: 57.7
    z: 4
    w: 3.5
    d: 5.1
    h: 6.5
  - id: dimm-latch-r-2
    x: 132
    y: 57.7
    z: 4
    w: 3.5
    d: 5.1
    h: 6.5
  - id: dimm-slot-3
    x: 18
    y: 68
    z: 4
    w: 114
    d: 4.5
    h: 5
  - id: dimm-latch-l-3
    x: 14.5
    y: 67.7
    z: 4
    w: 3.5
    d: 5.1
    h: 6.5
  - id: dimm-latch-r-3
    x: 132
    y: 67.7
    z: 4
    w: 3.5
    d: 5.1
    h: 6.5
  - id: dimm-red-0
    x: 21
    y: 39
    z: 9.5
    w: 108
    d: 3
    h: 24
    state: on
    features:
      - face: front
        type: polyline
        points:
          - - 0.03
            - 0.14
          - - 0.97
            - 0.14
        stroke: "#e79c98"
      - face: front
        type: grid
        style: cells
        u: 0.03
        v: 0.24
        w: 0.94
        h: 0.56
        cols: 8
        rows: 1
        gap: 0.24
        stroke: "#e79c98"
      - face: front
        type: polyline
        points:
          - - 0
            - 0.99
          - - 1
            - 0.99
        stroke: "#9e9e9e"
  - id: dimm-red-1
    x: 21
    y: 49
    z: 9.5
    w: 108
    d: 3
    h: 24
    state: on
    features:
      - face: front
        type: polyline
        points:
          - - 0.03
            - 0.14
          - - 0.97
            - 0.14
        stroke: "#e79c98"
      - face: front
        type: grid
        style: cells
        u: 0.03
        v: 0.24
        w: 0.94
        h: 0.56
        cols: 8
        rows: 1
        gap: 0.24
        stroke: "#e79c98"
      - face: front
        type: polyline
        points:
          - - 0
            - 0.99
          - - 1
            - 0.99
        stroke: "#9e9e9e"
  - id: chipset-hs
    x: 189
    y: 33
    z: 4
    w: 46
    d: 46
    h: 8.5
    features:
      - face: top
        type: grid
        style: lines
        u: 0.06
        v: 0.06
        w: 0.88
        h: 0.88
        cols: 9
        rows: 1
        stroke: "#cecece"
      - face: top
        type: ring
        u: 0.5
        v: 0.5
        radius: 11
        fill: none
        stroke: "#a8a8a8"
  - id: chipset-ic
    x: 229
    y: 84
    z: 4
    w: 13
    d: 13
    h: 3.5
  - id: pcie-short
    x: 137
    y: 162
    z: 4
    w: 6.5
    d: 26
    h: 7.5
    features:
      - face: top
        type: rect
        u: 0.26
        v: 0.1
        w: 0.48
        h: 0.8
        fill: "#f5f5f5"
        stroke: "#a8a8a8"
  - id: pcie-long-1
    x: 160
    y: 108
    z: 4
    w: 7.5
    d: 80
    h: 8
    features:
      - face: top
        type: rect
        u: 0.26
        v: 0.04
        w: 0.48
        h: 0.92
        fill: "#f5f5f5"
        stroke: "#a8a8a8"
  - id: pcie-latch-1
    x: 159
    y: 102
    z: 4
    w: 9.5
    d: 5.5
    h: 10
  - id: m2-conn
    x: 184
    y: 175
    z: 4
    w: 20
    d: 6
    h: 5
  - id: pcie-long-2
    x: 220
    y: 108
    z: 4
    w: 7.5
    d: 80
    h: 8
    features:
      - face: top
        type: rect
        u: 0.26
        v: 0.04
        w: 0.48
        h: 0.92
        fill: "#f5f5f5"
        stroke: "#a8a8a8"
  - id: pcie-latch-2
    x: 219
    y: 102
    z: 4
    w: 9.5
    d: 5.5
    h: 10
  - id: cmos
    type: cylinder
    x: 234
    y: 152
    z: 4
    radius: 9.5
    h: 3.5
    rings: 1
  - id: edge-hdr-wide
    x: 246
    y: 164
    z: 4
    w: 9.5
    d: 24
    h: 6.5
    features:
      - face: top
        type: rect
        u: 0.2
        v: 0.14
        w: 0.6
        h: 0.72
        fill: none
        stroke: "#cecece"
  - id: edge-hdr-sm-1
    x: 246
    y: 140
    z: 4
    w: 9.5
    d: 14
    h: 6.5
    features:
      - face: top
        type: rect
        u: 0.2
        v: 0.18
        w: 0.6
        h: 0.64
        fill: none
        stroke: "#cecece"
  - id: edge-hdr-sm-2
    x: 246
    y: 120
    z: 4
    w: 9.5
    d: 14
    h: 6.5
    features:
      - face: top
        type: rect
        u: 0.2
        v: 0.18
        w: 0.6
        h: 0.64
        fill: none
        stroke: "#cecece"
  - id: ic-io-edge
    x: 132
    y: 185
    z: 4
    w: 9.5
    d: 9.5
    h: 3.5
    features:
      - face: top
        type: rect
        u: 0.22
        v: 0.22
        w: 0.56
        h: 0.56
        fill: none
        stroke: "#cecece"
  - id: caps-fg-1
    type: cylinder
    x: 174
    y: 193
    z: 4
    radius: 2.5
    h: 6.5
    repeat:
      cols: 3
      dx: 7.5
  - id: caps-fg-2
    type: cylinder
    x: 178
    y: 200
    z: 4
    radius: 2.5
    h: 6.5
    repeat:
      cols: 2
      dx: 7.5
```

## 10-power-supply

```iso
title: 10 Modular power supply
style: technical
width: 435
parts:
  - id: chassis
    x: 0
    y: 0
    z: 0
    w: 215
    d: 200
    h: 124
    features:
      - face: top
        type: ring
        u: 0.5
        v: 0.5
        radius: 85
        rings:
          - 85
          - 27
        blades: 7
        fill: "#efefef"
        segments: 48
        stroke: "#dcdcdc"
      - face: top
        type: ring
        u: 0.5
        v: 0.5
        radius: 85
        rings:
          - 85
          - 67
          - 50
          - 34
        spokes: 4
        fill: none
        segments: 48
        stroke: "#b4b4b4"
      - face: top
        type: ring
        u: 0.5
        v: 0.5
        radius: 27
        fill: "#f7f7f7"
        segments: 36
        stroke: "#9e9e9e"
      - face: top
        type: ring
        u: 0.5
        v: 0.5
        radius: 18
        fill: none
        segments: 32
        stroke: "#b5b5b5"
      - face: top
        type: ring
        u: 0.12
        v: 0.12
        radius: 3.8
        stroke: "#9e9e9e"
      - face: top
        type: ring
        u: 0.88
        v: 0.12
        radius: 3.8
        stroke: "#9e9e9e"
      - face: top
        type: ring
        u: 0.12
        v: 0.88
        radius: 3.8
        stroke: "#9e9e9e"
      - face: top
        type: ring
        u: 0.88
        v: 0.88
        radius: 3.8
        stroke: "#9e9e9e"
      - face: front
        type: polyline
        points:
          - - 0.09
            - 0.14
          - - 0.35
            - 0.14
        stroke: "#c6c6c6"
      - face: front
        type: polyline
        points:
          - - 0.43
            - 0.14
          - - 0.58
            - 0.14
        stroke: "#c6c6c6"
      - face: front
        type: polyline
        points:
          - - 0.64
            - 0.14
          - - 0.79
            - 0.14
        stroke: "#c6c6c6"
      - face: front
        type: polyline
        points:
          - - 0.09
            - 0.58
          - - 0.24
            - 0.58
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.3
        v: 0.57
        w: 0.16
        h: 0.18
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: grid
        style: cells
        u: 0.32
        v: 0.6
        w: 0.12
        h: 0.12
        cols: 4
        rows: 2
        gap: 0.18
      - face: front
        type: rect
        u: 0.5
        v: 0.57
        w: 0.16
        h: 0.18
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: grid
        style: cells
        u: 0.52
        v: 0.6
        w: 0.12
        h: 0.12
        cols: 4
        rows: 2
        gap: 0.18
      - face: front
        type: rect
        u: 0.72
        v: 0.85
        w: 0.14
        h: 0.09
        fill: none
        stroke: "#c6c6c6"
      - face: front
        type: polyline
        points:
          - - 0.74
            - 0.885
          - - 0.84
            - 0.885
        stroke: "#c6c6c6"
      - face: front
        type: polyline
        points:
          - - 0.74
            - 0.915
          - - 0.81
            - 0.915
        stroke: "#c6c6c6"
      - face: front
        type: ring
        u: 0.05
        v: 0.07
        radius: 2.5
        stroke: "#c6c6c6"
      - face: front
        type: ring
        u: 0.95
        v: 0.07
        radius: 2.5
        stroke: "#c6c6c6"
      - face: front
        type: ring
        u: 0.05
        v: 0.93
        radius: 2.5
        stroke: "#c6c6c6"
      - face: front
        type: ring
        u: 0.95
        v: 0.93
        radius: 2.5
        stroke: "#c6c6c6"
      - face: right
        type: rect
        u: 0.075
        v: 0.21
        w: 0.14
        h: 0.21
        fill: "#f5f5f5"
        stroke: "#b4b4b4"
      - face: right
        type: polyline
        points:
          - - 0.145
            - 0.245
          - - 0.145
            - 0.285
        stroke: "#b4b4b4"
      - face: right
        type: ring
        u: 0.145
        v: 0.355
        radius: 1.8
        stroke: "#b4b4b4"
      - face: right
        type: polyline
        points:
          - - 0.095
            - 0.52
          - - 0.195
            - 0.52
          - - 0.215
            - 0.565
          - - 0.215
            - 0.745
          - - 0.075
            - 0.745
          - - 0.075
            - 0.565
        close: true
        stroke: "#b4b4b4"
      - face: right
        type: rect
        u: 0.135
        v: 0.565
        w: 0.02
        h: 0.055
        fill: none
        stroke: "#b4b4b4"
      - face: right
        type: rect
        u: 0.1
        v: 0.645
        w: 0.02
        h: 0.055
        fill: none
        stroke: "#b4b4b4"
      - face: right
        type: rect
        u: 0.17
        v: 0.645
        w: 0.02
        h: 0.055
        fill: none
        stroke: "#b4b4b4"
      - face: right
        type: grid
        style: honeycomb
        u: 0.27
        v: 0.08
        w: 0.67
        h: 0.84
        cols: 12
        rows: 8
        stroke: "#c4c4c4"
      - face: right
        type: ring
        u: 0.05
        v: 0.07
        radius: 2.5
        stroke: "#c6c6c6"
      - face: right
        type: ring
        u: 0.95
        v: 0.07
        radius: 2.5
        stroke: "#c6c6c6"
      - face: right
        type: ring
        u: 0.05
        v: 0.93
        radius: 2.5
        stroke: "#c6c6c6"
      - face: right
        type: ring
        u: 0.95
        v: 0.93
        radius: 2.5
        stroke: "#c6c6c6"
  - id: plug-wide
    x: 14
    y: 200
    z: 78
    w: 76
    d: 14
    h: 19
    state: on
  - id: plug-wide-latch
    x: 43.64
    y: 203
    z: 97
    w: 16.72
    d: 8
    h: 2.2
    state: on
  - id: plug-wide-tongue
    x: 15.5
    y: 214
    z: 86.5
    w: 73
    d: 24
    h: 0.9
    state: on
    features:
      - face: top
        type: grid
        style: lines
        u: 0
        v: 0
        w: 1
        h: 1
        cols: 12
        rows: 1
        stroke: "#d97a74"
  - id: plug-up-m
    x: 98
    y: 200
    z: 78
    w: 35
    d: 14
    h: 19
    state: on
  - id: plug-up-m-latch
    x: 111.65
    y: 203
    z: 97
    w: 7.7
    d: 8
    h: 2.2
    state: on
  - id: plug-up-m-tongue
    x: 99.5
    y: 214
    z: 86.5
    w: 32
    d: 27
    h: 0.9
    state: on
    features:
      - face: top
        type: grid
        style: lines
        u: 0
        v: 0
        w: 1
        h: 1
        cols: 4
        rows: 1
        stroke: "#d97a74"
  - id: plug-up-r
    x: 142
    y: 200
    z: 78
    w: 35
    d: 14
    h: 19
    state: on
  - id: plug-up-r-latch
    x: 155.65
    y: 203
    z: 97
    w: 7.7
    d: 8
    h: 2.2
    state: on
  - id: plug-up-r-tongue
    x: 143.5
    y: 214
    z: 86.5
    w: 32
    d: 27
    h: 0.9
    state: on
    features:
      - face: top
        type: grid
        style: lines
        u: 0
        v: 0
        w: 1
        h: 1
        cols: 4
        rows: 1
        stroke: "#d97a74"
  - id: plug-low-l
    x: 14
    y: 200
    z: 18
    w: 35
    d: 14
    h: 19
    state: on
  - id: plug-low-l-latch
    x: 27.65
    y: 203
    z: 37
    w: 7.7
    d: 8
    h: 2.2
    state: on
  - id: plug-low-l-tongue
    x: 15.5
    y: 214
    z: 26.5
    w: 32
    d: 27
    h: 0.9
    state: on
    features:
      - face: top
        type: grid
        style: lines
        u: 0
        v: 0
        w: 1
        h: 1
        cols: 4
        rows: 1
        stroke: "#d97a74"
```

## 11-open-laptop

```iso
title: 11 Open laptop
style: technical
width: auto
parts:
  - id: base
    x: 0
    y: 0
    z: 0
    w: 240
    d: 165
    h: 9
    r: 8
    features:
      - face: front
        type: polyline
        points:
          - - 0.03
            - 0.5
          - - 0.97
            - 0.5
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.43
        v: 0.1
        w: 0.14
        h: 0.36
        fill: none
        stroke: "#9e9e9e"
      - face: right
        type: ring
        u: 0.78
        v: 0.5
        radius: 2.2
        stroke: "#9e9e9e"
      - face: right
        type: rect
        u: 0.62
        v: 0.3
        w: 0.09
        h: 0.4
        fill: none
        stroke: "#9e9e9e"
      - face: right
        type: rect
        u: 0.48
        v: 0.3
        w: 0.09
        h: 0.4
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: rect
        u: 0.12
        v: 0.07
        w: 0.76
        h: 0.48
        r: 3
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: grid
        style: cells
        u: 0.135
        v: 0.085
        w: 0.73
        h: 0.06
        cols: 14
        rows: 1
        gap: 0.18
        stroke: "#c6c6c6"
      - face: top
        type: grid
        style: cells
        u: 0.135
        v: 0.16
        w: 0.73
        h: 0.28
        cols: 14
        rows: 4
        gap: 0.16
        stroke: "#c6c6c6"
      - face: top
        type: grid
        style: cells
        u: 0.135
        v: 0.455
        w: 0.18
        h: 0.075
        cols: 3
        rows: 1
        gap: 0.16
        stroke: "#c6c6c6"
      - face: top
        type: rect
        u: 0.33
        v: 0.455
        w: 0.31
        h: 0.075
        fill: none
        stroke: "#c6c6c6"
      - face: top
        type: grid
        style: cells
        u: 0.655
        v: 0.455
        w: 0.21
        h: 0.075
        cols: 4
        rows: 1
        gap: 0.16
        stroke: "#c6c6c6"
      - face: top
        type: grid
        style: dots
        u: 0.04
        v: 0.09
        w: 0.06
        h: 0.44
        cols: 3
        rows: 12
        gap: 0.25
      - face: top
        type: grid
        style: dots
        u: 0.9
        v: 0.09
        w: 0.06
        h: 0.44
        cols: 3
        rows: 12
        gap: 0.25
      - face: top
        type: rect
        u: 0.29
        v: 0.6
        w: 0.42
        h: 0.34
        r: 5
        fill: none
        stroke: "#9e9e9e"
  - id: hinge
    x: 24
    y: 2
    z: 8
    w: 192
    d: 8
    h: 5
  - id: lid
    x: 0
    y: 4
    z: 9
    w: 240
    d: 158
    h: 5
    r: 8
    rx: 105
    pivot:
      - 0
      - 4
      - 9
    features:
      - face: bottom
        type: rect
        u: 0.045
        v: 0.065
        w: 0.91
        h: 0.87
        r: 4
        fill: "#f4f4f4"
        stroke: "#9e9e9e"
      - face: bottom
        type: ring
        u: 0.5
        v: 0.032
        radius: 1.8
        stroke: "#9e9e9e"
      - face: bottom
        type: ring
        u: 0.095
        v: 0.12
        radius: 2.2
        stroke: "#c6c6c6"
      - face: bottom
        type: ring
        u: 0.125
        v: 0.12
        radius: 2.2
        stroke: "#c6c6c6"
      - face: bottom
        type: ring
        u: 0.155
        v: 0.12
        radius: 2.2
        stroke: "#c6c6c6"
      - face: bottom
        type: rect
        u: 0.36
        v: 0.1
        w: 0.28
        h: 0.045
        fill: none
        stroke: "#c6c6c6"
      - face: bottom
        type: polyline
        points:
          - - 0.045
            - 0.17
          - - 0.955
            - 0.17
        stroke: "#c6c6c6"
      - face: bottom
        type: rect
        u: 0.1
        v: 0.24
        w: 0.042
        h: 0.062
        fill: "#fcede9"
        stroke: "#c51e17"
      - face: bottom
        type: polyline
        points:
          - - 0.11
            - 0.274
          - - 0.119
            - 0.289
          - - 0.135
            - 0.256
        stroke: "#c51e17"
      - face: bottom
        type: rect
        u: 0.17
        v: 0.25
        w: 0.42
        h: 0.042
        fill: "#fcede9"
        stroke: "#c51e17"
      - face: bottom
        type: rect
        u: 0.1
        v: 0.34
        w: 0.042
        h: 0.062
        fill: "#fcede9"
        stroke: "#c51e17"
      - face: bottom
        type: polyline
        points:
          - - 0.11
            - 0.374
          - - 0.119
            - 0.389
          - - 0.135
            - 0.35600000000000004
        stroke: "#c51e17"
      - face: bottom
        type: rect
        u: 0.17
        v: 0.35
        w: 0.33
        h: 0.042
        fill: "#fcede9"
        stroke: "#c51e17"
      - face: bottom
        type: rect
        u: 0.1
        v: 0.44
        w: 0.042
        h: 0.062
        fill: "#fcede9"
        stroke: "#c51e17"
      - face: bottom
        type: polyline
        points:
          - - 0.11
            - 0.474
          - - 0.119
            - 0.489
          - - 0.135
            - 0.456
        stroke: "#c51e17"
      - face: bottom
        type: rect
        u: 0.17
        v: 0.45
        w: 0.5
        h: 0.042
        fill: "#fcede9"
        stroke: "#c51e17"
      - face: bottom
        type: rect
        u: 0.1
        v: 0.54
        w: 0.042
        h: 0.062
        fill: "#fcede9"
        stroke: "#c51e17"
      - face: bottom
        type: polyline
        points:
          - - 0.11
            - 0.5740000000000001
          - - 0.119
            - 0.5890000000000001
          - - 0.135
            - 0.556
        stroke: "#c51e17"
      - face: bottom
        type: rect
        u: 0.17
        v: 0.55
        w: 0.25
        h: 0.042
        fill: "#fcede9"
        stroke: "#c51e17"
      - face: bottom
        type: rect
        u: 0.1
        v: 0.64
        w: 0.042
        h: 0.062
        fill: "#ffffff"
        stroke: "#c6c6c6"
      - face: bottom
        type: rect
        u: 0.17
        v: 0.65
        w: 0.38
        h: 0.042
        fill: "#ffffff"
        stroke: "#c6c6c6"
      - face: bottom
        type: rect
        u: 0.1
        v: 0.74
        w: 0.042
        h: 0.062
        fill: "#ffffff"
        stroke: "#c6c6c6"
      - face: bottom
        type: rect
        u: 0.17
        v: 0.75
        w: 0.3
        h: 0.042
        fill: "#ffffff"
        stroke: "#c6c6c6"
      - face: bottom
        type: rect
        u: 0.83
        v: 0.26
        w: 0.065
        h: 0.022
        fill: none
        stroke: "#c6c6c6"
      - face: bottom
        type: rect
        u: 0.83
        v: 0.36
        w: 0.065
        h: 0.022
        fill: none
        stroke: "#c6c6c6"
      - face: bottom
        type: rect
        u: 0.83
        v: 0.46
        w: 0.065
        h: 0.022
        fill: none
        stroke: "#c6c6c6"
      - face: bottom
        type: rect
        u: 0.83
        v: 0.56
        w: 0.065
        h: 0.022
        fill: none
        stroke: "#c6c6c6"
```

## 12-keyboard-closeup

```iso
title: 12 Compact mechanical keyboard
style: technical
width: 520
parts:
  - id: case-base
    x: 0
    y: 0
    z: 0
    w: 230
    d: 84
    h: 13.5
    r: 6
    features:
      - face: front
        type: polyline
        points:
          - - 0.03
            - 0.62
          - - 0.97
            - 0.62
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.08
        v: 0.22
        w: 0.14
        h: 0.24
        fill: none
        stroke: "#c6c6c6"
  - id: case-rim
    x: 0
    y: 0
    z: 13.5
    w: 230
    d: 84
    h: 3.5
    r: 6
    holes:
      - type: rect
        x: 5
        y: 6
        w: 220
        d: 72
        r: 3.5
  - id: sw-0-0
    x: 8.6
    y: 10.6
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-0-0
    x: 6
    y: 8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-0-1
    x: 23.1
    y: 10.6
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-0-1
    x: 20.5
    y: 8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-0-2
    x: 37.6
    y: 10.6
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-0-2
    x: 35
    y: 8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-0-3
    x: 52.1
    y: 10.6
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-0-3
    x: 49.5
    y: 8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-0-4
    x: 66.6
    y: 10.6
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-0-4
    x: 64
    y: 8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-0-5
    x: 81.1
    y: 10.6
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-0-5
    x: 78.5
    y: 8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-0-6
    x: 95.6
    y: 10.6
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-0-6
    x: 93
    y: 8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-0-7
    x: 110.1
    y: 10.6
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-0-7
    x: 107.5
    y: 8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-0-8
    x: 124.6
    y: 10.6
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-0-8
    x: 122
    y: 8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-0-9
    x: 139.1
    y: 10.6
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-0-9
    x: 136.5
    y: 8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-0-10
    x: 153.6
    y: 10.6
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-0-10
    x: 151
    y: 8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-0-11
    x: 168.1
    y: 10.6
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-0-11
    x: 165.5
    y: 8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-0-12
    x: 182.6
    y: 10.6
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-0-12
    x: 180
    y: 8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-0-13
    x: 197.1
    y: 10.6
    z: 14.5
    w: 22.5
    d: 6.6
    h: 1.5
  - id: key-0-13
    x: 194.5
    y: 8
    z: 16
    w: 27.7
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-1-0
    x: 8.6
    y: 24.4
    z: 14.5
    w: 15.25
    d: 6.6
    h: 1.5
  - id: key-1-0
    x: 6
    y: 21.8
    z: 16
    w: 20.45
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-1-1
    x: 30.35
    y: 24.4
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-1-1
    x: 27.75
    y: 21.8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-1-2
    x: 44.85
    y: 24.4
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-1-2
    x: 42.25
    y: 21.8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    state: on
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#c51e17"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#c51e17"
  - id: sw-1-3
    x: 59.35
    y: 24.4
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-1-3
    x: 56.75
    y: 21.8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-1-4
    x: 73.85
    y: 24.4
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-1-4
    x: 71.25
    y: 21.8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-1-5
    x: 88.35
    y: 24.4
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-1-5
    x: 85.75
    y: 21.8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-1-6
    x: 102.85
    y: 24.4
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-1-6
    x: 100.25
    y: 21.8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-1-7
    x: 117.35
    y: 24.4
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-1-7
    x: 114.75
    y: 21.8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-1-8
    x: 131.85
    y: 24.4
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-1-8
    x: 129.25
    y: 21.8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-1-9
    x: 146.35
    y: 24.4
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-1-9
    x: 143.75
    y: 21.8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-1-10
    x: 160.85
    y: 24.4
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-1-10
    x: 158.25
    y: 21.8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-1-11
    x: 175.35
    y: 24.4
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-1-11
    x: 172.75
    y: 21.8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-1-12
    x: 189.85
    y: 24.4
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-1-12
    x: 187.25
    y: 21.8
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-1-13
    x: 204.35
    y: 24.4
    z: 14.5
    w: 15.25
    d: 6.6
    h: 1.5
  - id: key-1-13
    x: 201.75
    y: 21.8
    z: 16
    w: 20.45
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-2-0
    x: 8.6
    y: 38.2
    z: 14.5
    w: 18.88
    d: 6.6
    h: 1.5
  - id: key-2-0
    x: 6
    y: 35.6
    z: 16
    w: 24.08
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-2-1
    x: 33.98
    y: 38.2
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-2-1
    x: 31.38
    y: 35.6
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    state: on
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#c51e17"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#c51e17"
  - id: sw-2-2
    x: 48.48
    y: 38.2
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-2-2
    x: 45.88
    y: 35.6
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    state: on
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#c51e17"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#c51e17"
  - id: sw-2-3
    x: 62.98
    y: 38.2
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-2-3
    x: 60.38
    y: 35.6
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-2-4
    x: 77.47
    y: 38.2
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-2-4
    x: 74.88
    y: 35.6
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-2-5
    x: 91.98
    y: 38.2
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-2-5
    x: 89.38
    y: 35.6
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-2-6
    x: 106.48
    y: 38.2
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-2-6
    x: 103.88
    y: 35.6
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-2-7
    x: 120.98
    y: 38.2
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-2-7
    x: 118.38
    y: 35.6
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-2-8
    x: 135.48
    y: 38.2
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-2-8
    x: 132.88
    y: 35.6
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-2-9
    x: 149.98
    y: 38.2
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-2-9
    x: 147.38
    y: 35.6
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-2-10
    x: 164.48
    y: 38.2
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-2-10
    x: 161.88
    y: 35.6
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-2-11
    x: 178.98
    y: 38.2
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-2-11
    x: 176.38
    y: 35.6
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-2-12
    x: 193.48
    y: 38.2
    z: 14.5
    w: 26.13
    d: 6.6
    h: 1.5
  - id: key-2-12
    x: 190.88
    y: 35.6
    z: 16
    w: 31.33
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-3-0
    x: 8.6
    y: 52
    z: 14.5
    w: 26.13
    d: 6.6
    h: 1.5
  - id: key-3-0
    x: 6
    y: 49.4
    z: 16
    w: 31.33
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-3-1
    x: 41.23
    y: 52
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-3-1
    x: 38.63
    y: 49.4
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-3-2
    x: 55.73
    y: 52
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-3-2
    x: 53.13
    y: 49.4
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-3-3
    x: 70.22
    y: 52
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-3-3
    x: 67.63
    y: 49.4
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-3-4
    x: 84.73
    y: 52
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-3-4
    x: 82.13
    y: 49.4
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-3-5
    x: 99.23
    y: 52
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-3-5
    x: 96.63
    y: 49.4
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-3-6
    x: 113.73
    y: 52
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-3-6
    x: 111.13
    y: 49.4
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-3-7
    x: 128.23
    y: 52
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-3-7
    x: 125.63
    y: 49.4
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-3-8
    x: 142.73
    y: 52
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-3-8
    x: 140.13
    y: 49.4
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-3-9
    x: 157.23
    y: 52
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-3-9
    x: 154.63
    y: 49.4
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-3-10
    x: 171.73
    y: 52
    z: 14.5
    w: 8
    d: 6.6
    h: 1.5
  - id: key-3-10
    x: 169.13
    y: 49.4
    z: 16
    w: 13.2
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-3-11
    x: 186.23
    y: 52
    z: 14.5
    w: 33.38
    d: 6.6
    h: 1.5
  - id: key-3-11
    x: 183.63
    y: 49.4
    z: 16
    w: 38.58
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-4-0
    x: 8.6
    y: 65.8
    z: 14.5
    w: 11.63
    d: 6.6
    h: 1.5
  - id: key-4-0
    x: 6
    y: 63.2
    z: 16
    w: 16.83
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-4-1
    x: 26.73
    y: 65.8
    z: 14.5
    w: 11.63
    d: 6.6
    h: 1.5
  - id: key-4-1
    x: 24.13
    y: 63.2
    z: 16
    w: 16.83
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-4-2
    x: 44.85
    y: 65.8
    z: 14.5
    w: 11.63
    d: 6.6
    h: 1.5
  - id: key-4-2
    x: 42.25
    y: 63.2
    z: 16
    w: 16.83
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-4-3
    x: 62.98
    y: 65.8
    z: 14.5
    w: 84.13
    d: 6.6
    h: 1.5
  - id: key-4-3
    x: 60.38
    y: 63.2
    z: 16
    w: 89.33
    d: 11.8
    h: 5.6
    r: 1.2
    taper: 0.06
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-4-4
    x: 153.6
    y: 65.8
    z: 14.5
    w: 11.63
    d: 6.6
    h: 1.5
  - id: key-4-4
    x: 151
    y: 63.2
    z: 16
    w: 16.83
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-4-5
    x: 171.73
    y: 65.8
    z: 14.5
    w: 11.63
    d: 6.6
    h: 1.5
  - id: key-4-5
    x: 169.13
    y: 63.2
    z: 16
    w: 16.83
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-4-6
    x: 189.85
    y: 65.8
    z: 14.5
    w: 11.63
    d: 6.6
    h: 1.5
  - id: key-4-6
    x: 187.25
    y: 63.2
    z: 16
    w: 16.83
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
  - id: sw-4-7
    x: 207.98
    y: 65.8
    z: 14.5
    w: 11.63
    d: 6.6
    h: 1.5
  - id: key-4-7
    x: 205.38
    y: 63.2
    z: 16
    w: 16.83
    d: 11.8
    h: 7.3
    r: 1.2
    taper: 0.13
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        r: 0.7
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.28
            - 0.46
          - - 0.56
            - 0.46
        stroke: "#9e9e9e"
```

## 13-exploded-phone

```iso
title: 13 Exploded phone
style: technical
width: auto
parts:
  - id: back-housing
    x: 0
    y: 0
    z: 0
    w: 260
    d: 120
    h: 5.5
    r: 18
    features:
      - face: top
        type: rect
        u: 0.04
        v: 0.08
        w: 0.92
        h: 0.84
        fill: none
        stroke: "#c6c6c6"
  - id: cam-island
    x: 16
    y: 39
    z: 5.5
    w: 62
    d: 62
    h: 8
    r: 10
    state: on
    features:
      - face: top
        type: ring
        u: 0.76
        v: 0.26
        radius: 5
        stroke: "#eaa89d"
  - id: lens-1
    type: cylinder
    x: 34
    y: 55
    z: 13.5
    radius: 11
    h: 4.5
    rings: 2
    state: on
  - id: lens-2
    type: cylinder
    x: 34
    y: 83
    z: 13.5
    radius: 11
    h: 4.5
    rings: 2
    state: on
  - id: lens-3
    type: cylinder
    x: 60
    y: 77
    z: 13.5
    radius: 11
    h: 4.5
    rings: 2
    state: on
  - id: board
    x: 84
    y: 16
    z: 5.5
    w: 46
    d: 88
    h: 4.5
    state: on
  - id: soc-1
    x: 92
    y: 22
    z: 10
    w: 18
    d: 18
    h: 3
    state: on
  - id: soc-2
    x: 92
    y: 50
    z: 10
    w: 22
    d: 16
    h: 3
    state: on
  - id: soc-3
    x: 96
    y: 76
    z: 10
    w: 16
    d: 18
    h: 3
    state: on
  - id: battery
    x: 136
    y: 14
    z: 5.5
    w: 108
    d: 92
    h: 8
    r: 8
    state: on
    features:
      - face: top
        type: rect
        u: 0.12
        v: 0.14
        w: 0.76
        h: 0.72
        fill: none
        stroke: "#eaa89d"
  - id: mid-frame
    x: 0
    y: 0
    z: 96
    w: 260
    d: 120
    h: 10
    r: 18
    holes:
      - type: rect
        x: 14
        y: 12
        w: 232
        d: 96
        r: 10
    features:
      - face: front
        type: rect
        u: 0.15
        v: 0.28
        w: 0.04
        h: 0.44
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: rect
        u: 0.22
        v: 0.28
        w: 0.08
        h: 0.44
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: rect
        u: 0.32
        v: 0.28
        w: 0.08
        h: 0.44
        fill: none
        stroke: "#9e9e9e"
      - face: right
        type: rect
        u: 0.42
        v: 0.28
        w: 0.16
        h: 0.44
        r: 2
        fill: none
        stroke: "#9e9e9e"
      - face: right
        type: grid
        style: dots
        u: 0.16
        v: 0.34
        w: 0.22
        h: 0.32
        cols: 4
        rows: 1
        gap: 0.22
        fill: "#9e9e9e"
        stroke: "#9e9e9e"
      - face: right
        type: grid
        style: dots
        u: 0.62
        v: 0.34
        w: 0.22
        h: 0.32
        cols: 4
        rows: 1
        gap: 0.22
        fill: "#9e9e9e"
        stroke: "#9e9e9e"
  - id: display-glass
    x: 0
    y: 0
    z: 151
    w: 260
    d: 120
    h: 2.5
    r: 18
    features:
      - face: top
        type: rect
        u: 0.015
        v: 0.032
        w: 0.97
        h: 0.936
        r: 16
        fill: none
        stroke: "#c6c6c6"
      - face: top
        type: rect
        u: 0.08
        v: 0.38
        w: 0.024
        h: 0.24
        r: 3
        fill: none
        stroke: "#9e9e9e"
labels:
  - anchor:
      - 203
      - 29
      - 153.5
    name: Display glass
    value: Stage 3 · apart
    placement: side
  - anchor:
      - 256
      - 22
      - 102
    name: Mid-frame
    value: Stage 2 · apart
    placement: side
  - target: battery
    name: Internals
    value: Stage 1 · seated
    placement: side
  - anchor:
      - 252
      - 108
      - 5
    name: Back housing
    value: Ground layer
    placement: side
```

## 14-system-backplane

```iso
title: 14 System board with plug-in modules
style: technical
width: 540
parts:
  - id: pcb
    x: 0
    y: 0
    z: 0
    w: 260
    d: 160
    h: 5
    r: 8
    holes:
      - type: circle
        x: 12
        y: 12
        radius: 4.5
      - type: circle
        x: 12
        y: 148
        radius: 4.5
      - type: circle
        x: 248
        y: 148
        radius: 4.5
    features:
      - face: top
        type: polyline
        points:
          - - 0.24
            - 0.38
          - - 0.46
            - 0.38
          - - 0.54
            - 0.5
          - - 0.8
            - 0.5
        stroke: "#c6c6c6"
      - face: top
        type: polyline
        points:
          - - 0.24
            - 0.43
          - - 0.44
            - 0.43
          - - 0.52
            - 0.55
          - - 0.8
            - 0.55
        stroke: "#c6c6c6"
      - face: top
        type: polyline
        points:
          - - 0.24
            - 0.48
          - - 0.42
            - 0.48
          - - 0.5
            - 0.6
          - - 0.8
            - 0.6
        stroke: "#c6c6c6"
      - face: top
        type: polyline
        points:
          - - 0.32
            - 0.72
          - - 0.76
            - 0.72
        stroke: "#c6c6c6"
      - face: top
        type: polyline
        points:
          - - 0.32
            - 0.76
          - - 0.76
            - 0.76
        stroke: "#c6c6c6"
      - face: top
        type: polyline
        points:
          - - 0.56
            - 0.24
          - - 0.74
            - 0.24
          - - 0.78
            - 0.32
        stroke: "#c6c6c6"
      - face: top
        type: polyline
        points:
          - - 0.56
            - 0.29
          - - 0.71
            - 0.29
          - - 0.75
            - 0.37
        stroke: "#c6c6c6"
      - face: top
        type: polyline
        points:
          - - 0.14
            - 0.78
          - - 0.34
            - 0.78
        stroke: "#c6c6c6"
      - face: top
        type: polyline
        points:
          - - 0.14
            - 0.82
          - - 0.34
            - 0.82
        stroke: "#c6c6c6"
      - face: top
        type: grid
        style: dots
        u: 0.56
        v: 0.36
        w: 0.16
        h: 0.08
        cols: 4
        rows: 2
        gap: 0.4
        stroke: "#c6c6c6"
  - id: edge-socket-l
    x: 14
    y: 38
    z: 5
    w: 10
    d: 78
    h: 8
  - id: gpio-base
    x: 30
    y: 10
    z: 5
    w: 158
    d: 15
    h: 4
  - id: gpio-pins
    x: 34
    y: 12.5
    z: 9
    w: 2.2
    d: 2.2
    h: 4.5
    repeat:
      cols: 20
      rows: 2
      dx: 7.7
      dy: 6.2
  - id: ic-1
    x: 38
    y: 48
    z: 5
    w: 38
    d: 38
    h: 4.5
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        fill: none
        stroke: "#c6c6c6"
  - id: ic-2
    x: 92
    y: 42
    z: 5
    w: 46
    d: 46
    h: 4.5
    features:
      - face: top
        type: rect
        u: 0.12
        v: 0.12
        w: 0.76
        h: 0.76
        fill: none
        stroke: "#9e9e9e"
      - face: top
        type: ring
        u: 0.24
        v: 0.24
        radius: 2.2
        stroke: "#c6c6c6"
  - id: ic-3
    x: 150
    y: 88
    z: 5
    w: 30
    d: 30
    h: 4.5
    features:
      - face: top
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        fill: none
        stroke: "#c6c6c6"
  - id: ic-sm
    x: 96
    y: 98
    z: 5
    w: 20
    d: 20
    h: 4
  - id: smd-row-1
    x: 42
    y: 102
    z: 5
    w: 7
    d: 4.5
    h: 3.2
    repeat:
      cols: 4
      dx: 10
  - id: smd-row-2
    x: 150
    y: 46
    z: 5
    w: 6
    d: 4.5
    h: 3.2
    repeat:
      cols: 4
      rows: 2
      dx: 9
      dy: 10
  - id: cap-1
    type: cylinder
    x: 194
    y: 42
    z: 5
    radius: 4.5
    h: 9
  - id: cap-2
    type: cylinder
    x: 194
    y: 58
    z: 5
    radius: 4.5
    h: 9
  - id: port-1
    x: 34
    y: 136
    z: 5
    w: 26
    d: 26
    h: 12
    features:
      - face: front
        type: rect
        u: 0.16
        v: 0.26
        w: 0.68
        h: 0.48
        r: 2.6
        fill: none
        stroke: "#9e9e9e"
  - id: port-2
    x: 70
    y: 136
    z: 5
    w: 26
    d: 26
    h: 12
    features:
      - face: front
        type: rect
        u: 0.16
        v: 0.26
        w: 0.68
        h: 0.48
        r: 2.6
        fill: none
        stroke: "#9e9e9e"
  - id: port-3
    x: 106
    y: 136
    z: 5
    w: 26
    d: 26
    h: 12
    features:
      - face: front
        type: rect
        u: 0.16
        v: 0.26
        w: 0.68
        h: 0.48
        r: 2.6
        fill: none
        stroke: "#9e9e9e"
  - id: port-audio
    x: 146
    y: 138
    z: 5
    w: 20
    d: 24
    h: 15
    features:
      - face: front
        type: ring
        u: 0.5
        v: 0.5
        radius: 5
        rings:
          - 5
          - 2.5
        stroke: "#9e9e9e"
  - id: housing-0
    x: 212
    y: 14
    z: 5
    w: 48
    d: 38
    h: 38
    features:
      - face: right
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        fill: none
        stroke: "#9e9e9e"
      - face: right
        type: rect
        u: 0.24
        v: 0.24
        w: 0.52
        h: 0.52
        fill: none
        stroke: "#c6c6c6"
  - id: housing-1
    x: 212
    y: 62
    z: 5
    w: 48
    d: 38
    h: 38
    features:
      - face: right
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        fill: none
        stroke: "#9e9e9e"
      - face: right
        type: rect
        u: 0.24
        v: 0.24
        w: 0.52
        h: 0.52
        fill: none
        stroke: "#c6c6c6"
  - id: housing-2
    x: 212
    y: 110
    z: 5
    w: 48
    d: 38
    h: 38
    features:
      - face: right
        type: rect
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.72
        fill: none
        stroke: "#9e9e9e"
      - face: right
        type: rect
        u: 0.24
        v: 0.24
        w: 0.52
        h: 0.52
        fill: none
        stroke: "#c6c6c6"
  - id: plug-1
    x: 260
    y: 67
    z: 20
    w: 18
    d: 28
    h: 15
    state: on
  - id: plug-2
    x: 260
    y: 115
    z: 20
    w: 18
    d: 28
    h: 15
    state: on
```

## 15-wifi-router

```iso
title: 15 Four-antenna router
style: technical
width: auto
parts:
  - id: body
    x: 0
    y: 0
    z: 0
    w: 240
    d: 135
    h: 27
    r: 10
    features:
      - face: front
        type: polyline
        points:
          - - 0.02
            - 0.82
          - - 0.98
            - 0.82
        stroke: "#c6c6c6"
      - face: front
        type: grid
        style: dots
        u: 0.08
        v: 0.38
        w: 0.14
        h: 0.24
        cols: 4
        rows: 1
        gap: 0.24
        stroke: "#888888"
        fill: "#9e9e9e"
      - face: front
        type: rect
        u: 0.29
        v: 0.32
        w: 0.44
        h: 0.34
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: rect
        u: 0.3
        v: 0.38
        w: 0.04
        h: 0.22
        fill: "#cc241d"
        stroke: "#cc241d"
      - face: front
        type: rect
        u: 0.36
        v: 0.38
        w: 0.04
        h: 0.22
        fill: "#cc241d"
        stroke: "#cc241d"
      - face: front
        type: rect
        u: 0.41
        v: 0.38
        w: 0.04
        h: 0.22
        fill: "#cc241d"
        stroke: "#cc241d"
      - face: front
        type: rect
        u: 0.46
        v: 0.38
        w: 0.04
        h: 0.22
        fill: "#cc241d"
        stroke: "#cc241d"
      - face: front
        type: rect
        u: 0.51
        v: 0.38
        w: 0.04
        h: 0.22
        fill: "#cc241d"
        stroke: "#cc241d"
      - face: front
        type: rect
        u: 0.56
        v: 0.38
        w: 0.04
        h: 0.22
        fill: none
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.62
        v: 0.38
        w: 0.04
        h: 0.22
        fill: none
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.67
        v: 0.38
        w: 0.04
        h: 0.22
        fill: none
        stroke: "#c6c6c6"
      - face: front
        type: ring
        u: 0.88
        v: 0.48
        radius: 4.5
        stroke: "#9e9e9e"
      - face: right
        type: ring
        u: 0.12
        v: 0.5
        radius: 3
        stroke: "#9e9e9e"
      - face: right
        type: rect
        u: 0.2
        v: 0.34
        w: 0.06
        h: 0.32
        fill: none
        stroke: "#9e9e9e"
      - face: right
        type: grid
        style: cells
        u: 0.3
        v: 0.26
        w: 0.62
        h: 0.48
        cols: 5
        rows: 1
        gap: 0.18
  - id: lid
    x: 1
    y: 1
    z: 27
    w: 238
    d: 133
    h: 4
    r: 10
    features:
      - face: top
        type: rect
        u: 0.023
        v: 0.037
        w: 0.954
        h: 0.926
        r: 9
        fill: none
        stroke: "#c6c6c6"
      - face: top
        type: grid
        style: cells
        u: 0.12
        v: 0.15
        w: 0.76
        h: 0.27
        cols: 24
        rows: 1
        gap: 0.38
        stroke: "#ababab"
      - face: top
        type: grid
        style: cells
        u: 0.12
        v: 0.43
        w: 0.76
        h: 0.27
        cols: 24
        rows: 1
        gap: 0.38
        stroke: "#ababab"
      - face: top
        type: polyline
        points:
          - - 0.46
            - 0.76
          - - 0.5
            - 0.73
          - - 0.54
            - 0.76
        stroke: "#9e9e9e"
      - face: top
        type: polyline
        points:
          - - 0.475
            - 0.8
          - - 0.5
            - 0.78
          - - 0.525
            - 0.8
        stroke: "#9e9e9e"
      - face: top
        type: ring
        u: 0.5
        v: 0.84
        radius: 1.8
        stroke: "#9e9e9e"
  - id: ant-collar-0
    type: cylinder
    x: 31
    y: 7
    z: 31
    radius: 5.5
    h: 7
  - id: ant-blade-0
    x: 24
    y: 4
    z: 38
    w: 14
    d: 6
    h: 136
    r: 3
  - id: ant-collar-1
    type: cylinder
    x: 91
    y: 7
    z: 31
    radius: 5.5
    h: 7
  - id: ant-blade-1
    x: 84
    y: 4
    z: 38
    w: 14
    d: 6
    h: 136
    r: 3
  - id: ant-collar-2
    type: cylinder
    x: 151
    y: 7
    z: 31
    radius: 5.5
    h: 7
  - id: ant-blade-2
    x: 144
    y: 4
    z: 38
    w: 14
    d: 6
    h: 136
    r: 3
  - id: ant-collar-3
    type: cylinder
    x: 211
    y: 7
    z: 31
    radius: 5.5
    h: 7
  - id: ant-blade-3
    x: 204
    y: 4
    z: 38
    w: 14
    d: 6
    h: 136
    r: 3
```

## 16-gantry-machine

```iso
title: 16 Gantry 3D printer
style: technical
width: auto
parts:
  - id: rail-back
    x: 0
    y: 0
    z: 0
    w: 230
    d: 14
    h: 16
    features:
      - face: top
        type: polyline
        points:
          - - 0.02
            - 0.5
          - - 0.98
            - 0.5
        stroke: "#c6c6c6"
  - id: rail-left
    x: 0
    y: 14
    z: 0
    w: 14
    d: 202
    h: 16
    features:
      - face: top
        type: polyline
        points:
          - - 0.5
            - 0.02
          - - 0.5
            - 0.98
        stroke: "#c6c6c6"
  - id: rail-right
    x: 216
    y: 14
    z: 0
    w: 14
    d: 202
    h: 16
    features:
      - face: top
        type: polyline
        points:
          - - 0.5
            - 0.02
          - - 0.5
            - 0.98
        stroke: "#c6c6c6"
      - face: right
        type: polyline
        points:
          - - 0.02
            - 0.5
          - - 0.98
            - 0.5
        stroke: "#c6c6c6"
  - id: rail-front
    x: 0
    y: 216
    z: 0
    w: 230
    d: 14
    h: 16
    features:
      - face: top
        type: polyline
        points:
          - - 0.02
            - 0.5
          - - 0.98
            - 0.5
        stroke: "#c6c6c6"
      - face: front
        type: polyline
        points:
          - - 0.02
            - 0.5
          - - 0.98
            - 0.5
        stroke: "#c6c6c6"
  - id: bed-sub
    x: 52
    y: 62
    z: 10
    w: 132
    d: 132
    h: 5
  - id: bed
    x: 48
    y: 58
    z: 16
    w: 140
    d: 140
    h: 5
    features:
      - face: top
        type: rect
        u: 0.08
        v: 0.08
        w: 0.84
        h: 0.84
        fill: none
        stroke: "#c6c6c6"
      - face: top
        type: ring
        u: 0.05
        v: 0.05
        radius: 2.6
        stroke: "#9e9e9e"
      - face: top
        type: ring
        u: 0.95
        v: 0.05
        radius: 2.6
        stroke: "#9e9e9e"
      - face: top
        type: ring
        u: 0.05
        v: 0.95
        radius: 2.6
        stroke: "#9e9e9e"
      - face: top
        type: ring
        u: 0.95
        v: 0.95
        radius: 2.6
        stroke: "#9e9e9e"
  - id: z-motor
    x: 30
    y: 104
    z: 16
    w: 20
    d: 20
    h: 18
  - id: lead-screw
    type: cylinder
    x: 40
    y: 114
    z: 34
    radius: 3.5
    h: 156
  - id: upright-l
    x: 14
    y: 104
    z: 16
    w: 14
    d: 14
    h: 189
    features:
      - face: front
        type: polyline
        points:
          - - 0.38
            - 0.02
          - - 0.38
            - 0.98
        stroke: "#c6c6c6"
      - face: front
        type: polyline
        points:
          - - 0.62
            - 0.02
          - - 0.62
            - 0.98
        stroke: "#c6c6c6"
  - id: upright-r
    x: 202
    y: 104
    z: 16
    w: 14
    d: 14
    h: 189
    features:
      - face: front
        type: polyline
        points:
          - - 0.38
            - 0.02
          - - 0.38
            - 0.98
        stroke: "#c6c6c6"
      - face: front
        type: polyline
        points:
          - - 0.62
            - 0.02
          - - 0.62
            - 0.98
        stroke: "#c6c6c6"
      - face: right
        type: polyline
        points:
          - - 0.38
            - 0.02
          - - 0.38
            - 0.98
        stroke: "#c6c6c6"
      - face: right
        type: polyline
        points:
          - - 0.62
            - 0.02
          - - 0.62
            - 0.98
        stroke: "#c6c6c6"
  - id: bracket-l
    x: 12
    y: 102
    z: 187
    w: 18
    d: 18
    h: 18
    features:
      - face: front
        type: ring
        u: 0.3
        v: 0.3
        radius: 1.8
        stroke: "#9e9e9e"
      - face: front
        type: ring
        u: 0.7
        v: 0.7
        radius: 1.8
        stroke: "#9e9e9e"
  - id: bracket-r
    x: 200
    y: 102
    z: 187
    w: 18
    d: 18
    h: 18
    features:
      - face: front
        type: ring
        u: 0.3
        v: 0.3
        radius: 1.8
        stroke: "#9e9e9e"
      - face: front
        type: ring
        u: 0.7
        v: 0.7
        radius: 1.8
        stroke: "#9e9e9e"
  - id: crossbar-top
    x: 14
    y: 104
    z: 191
    w: 202
    d: 14
    h: 14
    features:
      - face: front
        type: polyline
        points:
          - - 0.02
            - 0.38
          - - 0.98
            - 0.38
        stroke: "#c6c6c6"
      - face: front
        type: polyline
        points:
          - - 0.02
            - 0.62
          - - 0.98
            - 0.62
        stroke: "#c6c6c6"
  - id: x-beam
    x: 28
    y: 106
    z: 108
    w: 174
    d: 10
    h: 12
    features:
      - face: front
        type: polyline
        points:
          - - 0.02
            - 0.38
          - - 0.98
            - 0.38
        stroke: "#c6c6c6"
      - face: front
        type: polyline
        points:
          - - 0.02
            - 0.62
          - - 0.98
            - 0.62
        stroke: "#c6c6c6"
  - id: print-c0
    type: extrude
    points:
      - - 130.02
        - 137.46
      - - 119.46
        - 148.02
      - - 104.54
        - 148.02
      - - 93.98
        - 137.46
      - - 93.98
        - 122.54
      - - 104.54
        - 111.98
      - - 119.46
        - 111.98
      - - 130.02
        - 122.54
    z: 21
    h: 7.2
    state: on
  - id: print-c1
    type: extrude
    points:
      - - 129.84
        - 138.7
      - - 118.46
        - 148.77
      - - 103.3
        - 147.84
      - - 93.23
        - 136.46
      - - 94.16
        - 121.3
      - - 105.54
        - 111.23
      - - 120.7
        - 112.16
      - - 130.77
        - 123.54
    z: 28.2
    h: 7.2
    state: on
  - id: print-c2
    type: extrude
    points:
      - - 129.58
        - 139.95
      - - 117.4
        - 149.47
      - - 102.05
        - 147.58
      - - 92.53
        - 135.4
      - - 94.42
        - 120.05
      - - 106.6
        - 110.53
      - - 121.95
        - 112.42
      - - 131.47
        - 124.6
    z: 35.4
    h: 7.2
    state: on
  - id: print-c3
    type: extrude
    points:
      - - 129.23
        - 141.19
      - - 116.27
        - 150.1
      - - 100.81
        - 147.23
      - - 91.9
        - 134.27
      - - 94.77
        - 118.81
      - - 107.73
        - 109.9
      - - 123.19
        - 112.77
      - - 132.1
        - 125.73
    z: 42.6
    h: 7.2
    state: on
  - id: print-c4
    type: extrude
    points:
      - - 128.8
        - 142.43
      - - 115.09
        - 150.67
      - - 99.57
        - 146.8
      - - 91.33
        - 133.09
      - - 95.2
        - 117.57
      - - 108.91
        - 109.33
      - - 124.43
        - 113.2
      - - 132.67
        - 126.91
    z: 49.8
    h: 7.2
    state: on
  - id: print-c5
    type: extrude
    points:
      - - 128.28
        - 143.66
      - - 113.85
        - 151.17
      - - 98.34
        - 146.28
      - - 90.83
        - 131.85
      - - 95.72
        - 116.34
      - - 110.15
        - 108.83
      - - 125.66
        - 113.72
      - - 133.17
        - 128.15
    z: 57
    h: 7.2
    state: on
  - id: print-c6
    type: extrude
    points:
      - - 127.67
        - 144.87
      - - 112.57
        - 151.59
      - - 97.13
        - 145.67
      - - 90.41
        - 130.57
      - - 96.33
        - 115.13
      - - 111.43
        - 108.41
      - - 126.87
        - 114.33
      - - 133.59
        - 129.43
    z: 64.2
    h: 7.2
    state: on
  - id: nozzle
    type: cylinder
    x: 112
    y: 130
    z: 72
    radius: 4
    h: 14
  - id: head
    x: 94
    y: 117
    z: 86
    w: 36
    d: 27
    h: 38
    features:
      - face: front
        type: ring
        u: 0.5
        v: 0.5
        radius: 12
        rings:
          - 12
          - 8
          - 4
        blades: 7
        fill: "#f2f2f2"
        stroke: "#9e9e9e"
      - face: right
        type: grid
        style: slits
        u: 0.16
        v: 0.18
        w: 0.68
        h: 0.64
        cols: 1
        rows: 6
        stroke: "#c6c6c6"
  - id: spool-arm
    x: 216
    y: 107
    z: 132
    w: 14
    d: 8
    h: 8
  - id: spool-flange-l
    type: cylinder
    axis: x
    x: 224
    y: 111
    z: 136
    radius: 42
    h: 4
    rings: 2
    spokes: 3
  - id: spool-core
    type: cylinder
    axis: x
    x: 228
    y: 111
    z: 136
    radius: 31
    h: 20
  - id: spool-flange-r
    type: cylinder
    axis: x
    x: 248
    y: 111
    z: 136
    radius: 42
    h: 4
    rings: 2
    spokes: 3
  - id: spool-cut-0
    type: ring
    plane: x
    x: 252.2
    y: 111
    z: 162
    radius: 8.5
    stroke: "#9e9e9e"
  - id: spool-cut-1
    type: ring
    plane: x
    x: 252.2
    y: 133
    z: 123
    radius: 8.5
    stroke: "#9e9e9e"
  - id: spool-cut-2
    type: ring
    plane: x
    x: 252.2
    y: 89
    z: 123
    radius: 8.5
    stroke: "#9e9e9e"
  - id: filament
    type: line
    points:
      - - 238
        - 111
        - 168
      - - 218
        - 114
        - 186
      - - 182
        - 120
        - 178
      - - 144
        - 126
        - 154
      - - 112
        - 130
        - 124
    stroke: "#9e9e9e"
  - id: ctrl-box
    x: 162
    y: 214
    z: 0
    w: 78
    d: 28
    h: 30
    features:
      - face: front
        type: rect
        u: 0.1
        v: 0.18
        w: 0.54
        h: 0.64
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: ring
        u: 0.82
        v: 0.52
        radius: 7
        rings:
          - 7
          - 4
        stroke: "#9e9e9e"
```

## 17-quadcopter

```iso
title: 17 Quadcopter
style: technical
width: 490
parts:
  - id: cam-bracket
    x: 134
    y: 166
    z: 16
    w: 12
    d: 15
    h: 7
  - id: cam-mount
    x: 131
    y: 176
    z: 6
    w: 18
    d: 18
    h: 13
    r: 4
  - id: cam-lens
    type: cylinder
    axis: y
    x: 140
    y: 194
    z: 12.5
    radius: 5
    h: 4.5
    rings: 1
  - id: foot-left
    type: cylinder
    x: 82
    y: 196
    z: 0
    radius: 3.2
    h: 24
  - id: arm-left
    type: extrude
    points:
      - - 133.4
        - 133.17
      - - 78.18
        - 192.04
      - - 85.82
        - 199.96
      - - 146.6
        - 146.83
    z: 24
    h: 5
  - id: pad-left
    type: cylinder
    x: 82
    y: 196
    z: 23
    radius: 10.5
    h: 6.5
  - id: foot-rear
    type: cylinder
    x: 86
    y: 86
    z: 0
    radius: 3.2
    h: 24
  - id: arm-rear
    type: extrude
    points:
      - - 146.72
        - 133.28
      - - 89.89
        - 82.11
      - - 82.11
        - 89.89
      - - 133.28
        - 146.72
    z: 24
    h: 5
  - id: pad-rear
    type: cylinder
    x: 86
    y: 86
    z: 23
    radius: 10.5
    h: 6.5
  - id: foot-right
    type: cylinder
    x: 196
    y: 82
    z: 0
    radius: 3.2
    h: 24
  - id: arm-right
    type: extrude
    points:
      - - 146.83
        - 146.6
      - - 199.96
        - 85.82
      - - 192.04
        - 78.18
      - - 133.17
        - 133.4
    z: 24
    h: 5
  - id: pad-right
    type: cylinder
    x: 196
    y: 82
    z: 23
    radius: 10.5
    h: 6.5
  - id: foot-front
    type: cylinder
    x: 194
    y: 192
    z: 0
    radius: 3.2
    h: 24
  - id: arm-front
    type: extrude
    points:
      - - 133.41
        - 146.84
      - - 190.18
        - 195.96
      - - 197.82
        - 188.04
      - - 146.59
        - 133.16
    z: 24
    h: 5
  - id: pad-front
    type: cylinder
    x: 194
    y: 192
    z: 23
    radius: 10.5
    h: 6.5
  - id: body-low
    x: 108
    y: 108
    z: 21
    w: 64
    d: 64
    h: 10
    r: 14
    features:
      - face: front
        type: grid
        style: slits
        u: 0.24
        v: 0.3
        w: 0.52
        h: 0.4
        cols: 6
        rows: 1
        stroke: "#c6c6c6"
      - face: right
        type: grid
        style: slits
        u: 0.24
        v: 0.3
        w: 0.52
        h: 0.4
        cols: 6
        rows: 1
        stroke: "#c6c6c6"
  - id: body-top
    x: 119
    y: 119
    z: 31
    w: 42
    d: 42
    h: 9
    r: 9
    taper: 0.14
    features:
      - face: top
        type: grid
        style: slits
        u: 0.22
        v: 0.14
        w: 0.56
        h: 0.18
        cols: 5
        rows: 1
        stroke: "#c6c6c6"
      - face: top
        type: grid
        style: dots
        u: 0.34
        v: 0.48
        w: 0.32
        h: 0.1
        cols: 4
        rows: 1
        gap: 0.25
      - face: top
        type: ring
        u: 0.5
        v: 0.72
        radius: 3
        stroke: "#9e9e9e"
  - id: motor-left
    type: cylinder
    x: 82
    y: 196
    z: 29
    radius: 8.5
    h: 10
    rings: 2
    state: on
  - id: cap-left
    type: cylinder
    x: 82
    y: 196
    z: 39
    radius: 4.5
    h: 4
    state: on
  - id: blade-left-a
    type: extrude
    points:
      - - 84.09
        - 198.7
      - - 86.64
        - 202.19
      - - 90.68
        - 206.21
      - - 95.79
        - 209.88
      - - 101.23
        - 212.94
      - - 106.36
        - 214.92
      - - 111.09
        - 216.01
      - - 114.32
        - 215.77
      - - 116.12
        - 214.9
      - - 115.86
        - 212.91
      - - 114.11
        - 210.39
      - - 110.49
        - 207.26
      - - 105.16
        - 203.99
      - - 98.87
        - 200.87
      - - 92.3
        - 198.25
      - - 85.35
        - 196.36
    z: 40
    h: 2
    state: on
  - id: blade-left-b
    type: extrude
    points:
      - - 79.91
        - 193.3
      - - 77.36
        - 189.81
      - - 73.32
        - 185.79
      - - 68.21
        - 182.12
      - - 62.77
        - 179.06
      - - 57.64
        - 177.08
      - - 52.91
        - 175.99
      - - 49.68
        - 176.23
      - - 47.88
        - 177.1
      - - 48.14
        - 179.09
      - - 49.89
        - 181.61
      - - 53.51
        - 184.74
      - - 58.84
        - 188.01
      - - 65.13
        - 191.13
      - - 71.7
        - 193.75
      - - 78.65
        - 195.64
    z: 40
    h: 2
    state: on
  - id: sweep-left
    type: ring
    plane: z
    x: 82
    y: 196
    z: 42
    radius: 42
    segments: 60
    dashed: true
    state: on
    color: "#c51e17"
  - id: motor-rear
    type: cylinder
    x: 86
    y: 86
    z: 29
    radius: 8.5
    h: 10
    rings: 2
    state: on
  - id: cap-rear
    type: cylinder
    x: 86
    y: 86
    z: 39
    radius: 4.5
    h: 4
    state: on
  - id: blade-rear-a
    type: extrude
    points:
      - - 86.25
        - 89.41
      - - 86.47
        - 93.72
      - - 87.63
        - 99.3
      - - 89.87
        - 105.18
      - - 92.73
        - 110.73
      - - 95.93
        - 115.2
      - - 99.27
        - 118.72
      - - 102.1
        - 120.3
      - - 104.08
        - 120.56
      - - 104.96
        - 118.76
      - - 104.89
        - 115.69
      - - 103.59
        - 111.08
      - - 100.94
        - 105.42
      - - 97.4
        - 99.35
      - - 93.36
        - 93.55
      - - 88.6
        - 88.14
    z: 40
    h: 2
    state: on
  - id: blade-rear-b
    type: extrude
    points:
      - - 85.75
        - 82.59
      - - 85.53
        - 78.28
      - - 84.37
        - 72.7
      - - 82.13
        - 66.82
      - - 79.27
        - 61.27
      - - 76.07
        - 56.8
      - - 72.73
        - 53.28
      - - 69.9
        - 51.7
      - - 67.92
        - 51.44
      - - 67.04
        - 53.24
      - - 67.11
        - 56.31
      - - 68.41
        - 60.92
      - - 71.06
        - 66.58
      - - 74.6
        - 72.65
      - - 78.64
        - 78.45
      - - 83.4
        - 83.86
    z: 40
    h: 2
    state: on
  - id: sweep-rear
    type: ring
    plane: z
    x: 86
    y: 86
    z: 42
    radius: 42
    segments: 60
    dashed: true
    state: on
    color: "#c51e17"
  - id: motor-right
    type: cylinder
    x: 196
    y: 82
    z: 29
    radius: 8.5
    h: 10
    rings: 2
  - id: cap-right
    type: cylinder
    x: 196
    y: 82
    z: 39
    radius: 4.5
    h: 4
  - id: blade-right-a
    type: extrude
    points:
      - - 199
        - 83.64
      - - 202.73
        - 85.81
      - - 208.04
        - 87.87
      - - 214.2
        - 89.19
      - - 220.41
        - 89.81
      - - 225.9
        - 89.56
      - - 230.67
        - 88.67
      - - 233.53
        - 87.16
      - - 234.83
        - 85.64
      - - 233.8
        - 83.92
      - - 231.19
        - 82.31
      - - 226.61
        - 80.89
      - - 220.42
        - 80.04
      - - 213.41
        - 79.7
      - - 206.34
        - 79.93
      - - 199.21
        - 80.98
    z: 40
    h: 2
  - id: blade-right-b
    type: extrude
    points:
      - - 193
        - 80.36
      - - 189.27
        - 78.19
      - - 183.96
        - 76.13
      - - 177.8
        - 74.81
      - - 171.59
        - 74.19
      - - 166.1
        - 74.44
      - - 161.33
        - 75.33
      - - 158.47
        - 76.84
      - - 157.17
        - 78.36
      - - 158.2
        - 80.08
      - - 160.81
        - 81.69
      - - 165.39
        - 83.11
      - - 171.58
        - 83.96
      - - 178.59
        - 84.3
      - - 185.66
        - 84.07
      - - 192.79
        - 83.02
    z: 40
    h: 2
  - id: motor-front
    type: cylinder
    x: 194
    y: 192
    z: 29
    radius: 8.5
    h: 10
    rings: 2
    state: on
  - id: cap-front
    type: cylinder
    x: 194
    y: 192
    z: 39
    radius: 4.5
    h: 4
    state: on
  - id: blade-front-a
    type: extrude
    points:
      - - 196.99
        - 190.34
      - - 200.81
        - 188.33
      - - 205.39
        - 184.94
      - - 209.78
        - 180.43
      - - 213.62
        - 175.51
      - - 216.34
        - 170.73
      - - 218.12
        - 166.22
      - - 218.37
        - 162.99
      - - 217.77
        - 161.08
      - - 215.77
        - 161.04
      - - 213.02
        - 162.39
      - - 209.38
        - 165.51
      - - 205.35
        - 170.29
      - - 201.33
        - 176.04
      - - 197.76
        - 182.15
      - - 194.85
        - 188.74
    z: 40
    h: 2
    state: on
  - id: blade-front-b
    type: extrude
    points:
      - - 191.01
        - 193.66
      - - 187.19
        - 195.67
      - - 182.61
        - 199.06
      - - 178.22
        - 203.57
      - - 174.38
        - 208.49
      - - 171.66
        - 213.27
      - - 169.88
        - 217.78
      - - 169.63
        - 221.01
      - - 170.23
        - 222.92
      - - 172.23
        - 222.96
      - - 174.98
        - 221.61
      - - 178.62
        - 218.49
      - - 182.65
        - 213.71
      - - 186.67
        - 207.96
      - - 190.24
        - 201.85
      - - 193.15
        - 195.26
    z: 40
    h: 2
    state: on
  - id: sweep-front
    type: ring
    plane: z
    x: 194
    y: 192
    z: 42
    radius: 42
    segments: 60
    dashed: true
    state: on
    color: "#c51e17"
```

## 18-cube-satellite

```iso
title: 18 Cube satellite
style: technical
colors:
  left: "#f1f1f1"
  right: "#e5e5e5"
  edge: "#8c8c8c"
  etch: "#b8b8b8"
  muted: "#7e7e7e"
  ink: "#080808"
width: 418
pad: 42
parts:
  - id: wing-l-outer
    x: 76
    y: 26
    z: 18
    w: 22.5
    d: 1.6
    h: 27
    state: on
    features: &a1
      - face: front
        type: grid
        style: cells
        u: 0.015
        v: 0.015
        w: 0.97
        h: 0.97
        cols: 4
        rows: 6
        gap: 0.09
        accent: true
        stroke: "#9e1410"
  - id: wing-l-inner
    x: 99.5
    y: 26
    z: 18
    w: 22.5
    d: 1.6
    h: 27
    state: on
    features: *a1
  - id: boom-l
    x: 122
    y: 26
    z: 30
    w: 9
    d: 2.6
    h: 2.6
  - id: boom-l-brace-1
    type: line
    points:
      - - 123
        - 27.3
        - 31.3
      - - 131
        - 27.3
        - 38
    stroke: "#8c8c8c"
  - id: boom-l-brace-2
    type: line
    points:
      - - 123
        - 27.3
        - 30.3
      - - 131
        - 27.3
        - 23.5
    stroke: "#8c8c8c"
  - id: bus
    x: 131
    y: 12
    z: 16
    w: 34
    d: 31
    h: 33
    features:
      - face: front
        type: rect
        u: 0.08
        v: 0.08
        w: 0.84
        h: 0.84
        fill: none
        stroke: "#b8b8b8"
      - face: front
        type: rect
        u: 0.14
        v: 0.15
        w: 0.72
        h: 0.7
        fill: none
        stroke: "#8c8c8c"
      - face: front
        type: grid
        style: lines
        u: 0.14
        v: 0.15
        w: 0.72
        h: 0.7
        cols: 10
        rows: 4
        stroke: "#b8b8b8"
      - face: right
        type: rect
        u: 0.13
        v: 0.13
        w: 0.74
        h: 0.74
        fill: none
        stroke: "#8c8c8c"
      - face: right
        type: rect
        u: 0.25
        v: 0.25
        w: 0.5
        h: 0.5
        fill: none
        stroke: "#b8b8b8"
      - face: right
        type: ring
        u: 0.2
        v: 0.2
        radius: 1.2
        stroke: "#8c8c8c"
      - face: right
        type: ring
        u: 0.8
        v: 0.8
        radius: 1.2
        stroke: "#8c8c8c"
  - id: bus-foot-fl
    x: 133
    y: 37
    z: 13.5
    w: 4.5
    d: 4.5
    h: 2.5
  - id: bus-foot-fr
    x: 159
    y: 37
    z: 13.5
    w: 4.5
    d: 4.5
    h: 2.5
  - id: bus-foot-rr
    x: 159
    y: 14
    z: 13.5
    w: 4.5
    d: 4.5
    h: 2.5
  - id: dish-ped
    x: 145.5
    y: 25
    z: 49
    w: 5
    d: 5
    h: 5.5
  - id: dish-b0
    type: cylinder
    x: 148
    y: 27.5
    z: 54.5
    radius: 5.4
    h: 1.8
    fill: "#e6e6e6"
  - id: dish-b1
    type: cylinder
    x: 148
    y: 27.5
    z: 56.3
    radius: 9.2
    h: 1.8
    fill: "#efefef"
  - id: dish-rim
    type: cylinder
    x: 148
    y: 27.5
    z: 58.1
    radius: 12
    h: 1.1
    fill: "#f9f9f9"
    stroke: "#8c8c8c"
  - id: dish-ring-1
    type: ring
    plane: z
    x: 148
    y: 27.5
    z: 59.3
    radius: 10.1
    segments: 44
    stroke: "#b8b8b8"
  - id: dish-ring-2
    type: ring
    plane: z
    x: 148
    y: 27.5
    z: 59
    radius: 7.7
    segments: 40
    stroke: "#b8b8b8"
  - id: dish-ring-3
    type: ring
    plane: z
    x: 148
    y: 27.5
    z: 58.6
    radius: 5.2
    segments: 36
    stroke: "#b8b8b8"
  - id: dish-ring-4
    type: ring
    plane: z
    x: 148
    y: 27.5
    z: 58.2
    radius: 2.8
    segments: 28
    stroke: "#b8b8b8"
  - id: dish-rib-0
    type: line
    points:
      - - 149.8
        - 27.5
        - 57.6
      - - 154.8
        - 27.5
        - 58.3
      - - 159.7
        - 27.5
        - 59.3
    stroke: "#b8b8b8"
  - id: dish-rib-1
    type: line
    points:
      - - 149.27
        - 28.77
        - 57.6
      - - 152.81
        - 32.31
        - 58.3
      - - 156.27
        - 35.77
        - 59.3
    stroke: "#b8b8b8"
  - id: dish-rib-2
    type: line
    points:
      - - 148
        - 29.3
        - 57.6
      - - 148
        - 34.3
        - 58.3
      - - 148
        - 39.2
        - 59.3
    stroke: "#b8b8b8"
  - id: dish-rib-3
    type: line
    points:
      - - 146.73
        - 28.77
        - 57.6
      - - 143.19
        - 32.31
        - 58.3
      - - 139.73
        - 35.77
        - 59.3
    stroke: "#b8b8b8"
  - id: dish-rib-4
    type: line
    points:
      - - 146.2
        - 27.5
        - 57.6
      - - 141.2
        - 27.5
        - 58.3
      - - 136.3
        - 27.5
        - 59.3
    stroke: "#b8b8b8"
  - id: dish-rib-5
    type: line
    points:
      - - 146.73
        - 26.23
        - 57.6
      - - 143.19
        - 22.69
        - 58.3
      - - 139.73
        - 19.23
        - 59.3
    stroke: "#b8b8b8"
  - id: dish-rib-6
    type: line
    points:
      - - 148
        - 25.7
        - 57.6
      - - 148
        - 20.7
        - 58.3
      - - 148
        - 15.8
        - 59.3
    stroke: "#b8b8b8"
  - id: dish-rib-7
    type: line
    points:
      - - 149.27
        - 26.23
        - 57.6
      - - 152.81
        - 22.69
        - 58.3
      - - 156.27
        - 19.23
        - 59.3
    stroke: "#b8b8b8"
  - id: dish-strut-1
    type: line
    points:
      - - 159.2
        - 27.5
        - 59.3
      - - 148
        - 27.5
        - 67.2
    stroke: "#8c8c8c"
  - id: dish-strut-2
    type: line
    points:
      - - 142.4
        - 37.2
        - 59.3
      - - 148
        - 27.5
        - 67.2
    stroke: "#8c8c8c"
  - id: dish-strut-3
    type: line
    points:
      - - 142.4
        - 17.8
        - 59.3
      - - 148
        - 27.5
        - 67.2
    stroke: "#8c8c8c"
  - id: dish-feed
    type: cylinder
    x: 148
    y: 27.5
    z: 66.2
    radius: 1.7
    h: 2.2
  - id: roof-post-l
    type: cylinder
    x: 135
    y: 39.5
    z: 49
    radius: 0.9
    h: 3.8
  - id: roof-post-r
    type: cylinder
    x: 161
    y: 39.5
    z: 49
    radius: 0.9
    h: 3.8
  - id: roof-sq
    x: 158.5
    y: 13.5
    z: 49
    w: 5
    d: 5
    h: 1.2
  - id: roof-cyl
    type: cylinder
    x: 161
    y: 16
    z: 50.2
    radius: 1.7
    h: 3
  - id: boom-r
    x: 165
    y: 26
    z: 30
    w: 9
    d: 2.6
    h: 2.6
  - id: boom-r-brace-1
    type: line
    points:
      - - 173
        - 27.3
        - 31.3
      - - 165
        - 27.3
        - 38
    stroke: "#8c8c8c"
  - id: boom-r-brace-2
    type: line
    points:
      - - 173
        - 27.3
        - 30.3
      - - 165
        - 27.3
        - 23.5
    stroke: "#8c8c8c"
  - id: wing-r-inner
    x: 174
    y: 26
    z: 18
    w: 22.5
    d: 1.6
    h: 27
    state: on
    features: *a1
  - id: wing-r-outer
    x: 197.5
    y: 26
    z: 18
    w: 22.5
    d: 1.6
    h: 27
    state: on
    features: *a1
labels:
  - anchor:
      - 110
      - 26
      - 45
    name: Solar array
    value: 3 panels per wing
    placement: top
    side: end
  - target: dish-feed
    name: Antenna
    value: 1.6 m reflector
    placement: top
    side: start
```

## 19-battery-pack

```iso
title: 19 Cylindrical cell pack
style: technical
width: 405
parts:
  - id: tray-floor
    x: 0
    y: 0
    z: 0
    w: 234
    d: 135
    h: 6
    r: 8
  - id: tray-back
    x: 0
    y: 0
    z: 6
    w: 234
    d: 5
    h: 5.5
    r: 2
  - id: tray-left
    x: 0
    y: 5
    z: 6
    w: 5
    d: 125
    h: 5.5
    r: 2
  - id: seat-r0-c0
    type: ring
    plane: z
    x: 24
    y: 22
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r0-c0
    type: cylinder
    x: 24
    y: 22
    z: 6
    radius: 13.5
    h: 92
    rings: 1
    state: on
  - id: seat-r0-c1
    type: ring
    plane: z
    x: 58
    y: 22
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r0-c1
    type: cylinder
    x: 58
    y: 22
    z: 6
    radius: 13.5
    h: 92
    rings: 1
    state: on
  - id: seat-r0-c2
    type: ring
    plane: z
    x: 92
    y: 22
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r0-c2
    type: cylinder
    x: 92
    y: 22
    z: 6
    radius: 13.5
    h: 92
    rings: 1
    state: on
  - id: seat-r0-c3
    type: ring
    plane: z
    x: 126
    y: 22
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r0-c3
    type: cylinder
    x: 126
    y: 22
    z: 6
    radius: 13.5
    h: 92
    rings: 1
    state: on
  - id: seat-r0-c4
    type: ring
    plane: z
    x: 160
    y: 22
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r0-c4
    type: cylinder
    x: 160
    y: 22
    z: 6
    radius: 13.5
    h: 92
    rings: 1
    state: on
  - id: seat-r0-c5
    type: ring
    plane: z
    x: 194
    y: 22
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r0-c5
    type: cylinder
    x: 194
    y: 22
    z: 6
    radius: 13.5
    h: 92
    rings: 1
    state: on
  - id: seam-low-r0-c5
    type: ring
    plane: z
    x: 194
    y: 22
    z: 19
    radius: 13.6
    stroke: "#eaa89d"
  - id: seam-hi-r0-c5
    type: ring
    plane: z
    x: 194
    y: 22
    z: 86
    radius: 13.6
    stroke: "#eaa89d"
  - id: seat-r1-c0
    type: ring
    plane: z
    x: 24
    y: 52
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r1-c0
    type: cylinder
    x: 24
    y: 52
    z: 6
    radius: 13.5
    h: 92
    rings: 1
    state: on
  - id: seat-r1-c1
    type: ring
    plane: z
    x: 58
    y: 52
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r1-c1
    type: cylinder
    x: 58
    y: 52
    z: 6
    radius: 13.5
    h: 92
    rings: 1
    state: on
  - id: seat-r1-c2
    type: ring
    plane: z
    x: 92
    y: 52
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r1-c2
    type: cylinder
    x: 92
    y: 52
    z: 6
    radius: 13.5
    h: 92
    rings: 1
    state: on
  - id: seat-r1-c3
    type: ring
    plane: z
    x: 126
    y: 52
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r1-c3
    type: cylinder
    x: 126
    y: 52
    z: 6
    radius: 13.5
    h: 92
    rings: 1
    state: on
  - id: seat-r1-c4
    type: ring
    plane: z
    x: 160
    y: 52
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r1-c4
    type: cylinder
    x: 160
    y: 52
    z: 6
    radius: 13.5
    h: 92
    rings: 1
    state: on
  - id: seat-r1-c5
    type: ring
    plane: z
    x: 194
    y: 52
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r1-c5
    type: cylinder
    x: 194
    y: 52
    z: 6
    radius: 13.5
    h: 92
    rings: 1
    state: on
  - id: seam-low-r1-c5
    type: ring
    plane: z
    x: 194
    y: 52
    z: 19
    radius: 13.6
    stroke: "#eaa89d"
  - id: seam-hi-r1-c5
    type: ring
    plane: z
    x: 194
    y: 52
    z: 86
    radius: 13.6
    stroke: "#eaa89d"
  - id: seat-r2-c0
    type: ring
    plane: z
    x: 24
    y: 82
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r2-c0
    type: cylinder
    x: 24
    y: 82
    z: 6
    radius: 13.5
    h: 92
    rings: 1
    state: on
  - id: seat-r2-c1
    type: ring
    plane: z
    x: 58
    y: 82
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r2-c1
    type: cylinder
    x: 58
    y: 82
    z: 6
    radius: 13.5
    h: 92
    rings: 1
    state: on
  - id: seat-r2-c2
    type: ring
    plane: z
    x: 92
    y: 82
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r2-c2
    type: cylinder
    x: 92
    y: 82
    z: 6
    radius: 13.5
    h: 92
    rings: 1
    state: on
  - id: seat-r2-c3
    type: ring
    plane: z
    x: 126
    y: 82
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r2-c3
    type: cylinder
    x: 126
    y: 82
    z: 6
    radius: 13.5
    h: 92
    rings: 1
  - id: seat-r2-c4
    type: ring
    plane: z
    x: 160
    y: 82
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r2-c4
    type: cylinder
    x: 160
    y: 82
    z: 6
    radius: 13.5
    h: 92
    rings: 1
  - id: seat-r2-c5
    type: ring
    plane: z
    x: 194
    y: 82
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r2-c5
    type: cylinder
    x: 194
    y: 82
    z: 6
    radius: 13.5
    h: 92
    rings: 1
  - id: seam-low-r2-c5
    type: ring
    plane: z
    x: 194
    y: 82
    z: 19
    radius: 13.6
    stroke: "#c6c6c6"
  - id: seam-hi-r2-c5
    type: ring
    plane: z
    x: 194
    y: 82
    z: 86
    radius: 13.6
    stroke: "#c6c6c6"
  - id: seat-r3-c0
    type: ring
    plane: z
    x: 24
    y: 112
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r3-c0
    type: cylinder
    x: 24
    y: 112
    z: 6
    radius: 13.5
    h: 92
    rings: 1
  - id: seam-low-r3-c0
    type: ring
    plane: z
    x: 24
    y: 112
    z: 19
    radius: 13.6
    stroke: "#c6c6c6"
  - id: seam-hi-r3-c0
    type: ring
    plane: z
    x: 24
    y: 112
    z: 86
    radius: 13.6
    stroke: "#c6c6c6"
  - id: seat-r3-c1
    type: ring
    plane: z
    x: 58
    y: 112
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r3-c1
    type: cylinder
    x: 58
    y: 112
    z: 6
    radius: 13.5
    h: 92
    rings: 1
  - id: seam-low-r3-c1
    type: ring
    plane: z
    x: 58
    y: 112
    z: 19
    radius: 13.6
    stroke: "#c6c6c6"
  - id: seam-hi-r3-c1
    type: ring
    plane: z
    x: 58
    y: 112
    z: 86
    radius: 13.6
    stroke: "#c6c6c6"
  - id: seat-r3-c2
    type: ring
    plane: z
    x: 92
    y: 112
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r3-c2
    type: cylinder
    x: 92
    y: 112
    z: 6
    radius: 13.5
    h: 92
    rings: 1
  - id: seam-low-r3-c2
    type: ring
    plane: z
    x: 92
    y: 112
    z: 19
    radius: 13.6
    stroke: "#c6c6c6"
  - id: seam-hi-r3-c2
    type: ring
    plane: z
    x: 92
    y: 112
    z: 86
    radius: 13.6
    stroke: "#c6c6c6"
  - id: seat-r3-c3
    type: ring
    plane: z
    x: 126
    y: 112
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r3-c3
    type: cylinder
    x: 126
    y: 112
    z: 6
    radius: 13.5
    h: 92
    rings: 1
  - id: seam-low-r3-c3
    type: ring
    plane: z
    x: 126
    y: 112
    z: 19
    radius: 13.6
    stroke: "#c6c6c6"
  - id: seam-hi-r3-c3
    type: ring
    plane: z
    x: 126
    y: 112
    z: 86
    radius: 13.6
    stroke: "#c6c6c6"
  - id: seat-r3-c4
    type: ring
    plane: z
    x: 160
    y: 112
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r3-c4
    type: cylinder
    x: 160
    y: 112
    z: 6
    radius: 13.5
    h: 92
    rings: 1
  - id: seam-low-r3-c4
    type: ring
    plane: z
    x: 160
    y: 112
    z: 19
    radius: 13.6
    stroke: "#c6c6c6"
  - id: seam-hi-r3-c4
    type: ring
    plane: z
    x: 160
    y: 112
    z: 86
    radius: 13.6
    stroke: "#c6c6c6"
  - id: seat-r3-c5
    type: ring
    plane: z
    x: 194
    y: 112
    z: 6.5
    radius: 14.5
    stroke: "#c6c6c6"
  - id: cell-r3-c5
    type: cylinder
    x: 194
    y: 112
    z: 6
    radius: 13.5
    h: 92
    rings: 1
  - id: seam-low-r3-c5
    type: ring
    plane: z
    x: 194
    y: 112
    z: 19
    radius: 13.6
    stroke: "#c6c6c6"
  - id: seam-hi-r3-c5
    type: ring
    plane: z
    x: 194
    y: 112
    z: 86
    radius: 13.6
    stroke: "#c6c6c6"
  - id: bus-0
    x: 13
    y: 18
    z: 98
    w: 192
    d: 8
    h: 0.6
    fill: "#fcfcfc"
    stroke: "#b2b2b2"
  - id: bus-pad-0-0
    type: ring
    plane: z
    x: 24
    y: 22
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: bus-pad-0-1
    type: ring
    plane: z
    x: 58
    y: 22
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: bus-pad-0-2
    type: ring
    plane: z
    x: 92
    y: 22
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: bus-pad-0-3
    type: ring
    plane: z
    x: 126
    y: 22
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: bus-pad-0-4
    type: ring
    plane: z
    x: 160
    y: 22
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: bus-pad-0-5
    type: ring
    plane: z
    x: 194
    y: 22
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: lead-0
    type: line
    points:
      - - 205
        - 22
        - 98.3
      - - 211
        - 22
        - 98.3
      - - 211
        - 22
        - 56
      - - 234
        - 22
        - 56
    stroke: "#c6c6c6"
  - id: bus-1
    x: 13
    y: 48
    z: 98
    w: 192
    d: 8
    h: 0.6
    fill: "#fcfcfc"
    stroke: "#b2b2b2"
  - id: bus-pad-1-0
    type: ring
    plane: z
    x: 24
    y: 52
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: bus-pad-1-1
    type: ring
    plane: z
    x: 58
    y: 52
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: bus-pad-1-2
    type: ring
    plane: z
    x: 92
    y: 52
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: bus-pad-1-3
    type: ring
    plane: z
    x: 126
    y: 52
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: bus-pad-1-4
    type: ring
    plane: z
    x: 160
    y: 52
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: bus-pad-1-5
    type: ring
    plane: z
    x: 194
    y: 52
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: lead-1
    type: line
    points:
      - - 205
        - 52
        - 98.3
      - - 211
        - 52
        - 98.3
      - - 211
        - 52
        - 56
      - - 234
        - 52
        - 56
    stroke: "#c6c6c6"
  - id: bus-2
    x: 13
    y: 78
    z: 98
    w: 192
    d: 8
    h: 0.6
    fill: "#fcfcfc"
    stroke: "#b2b2b2"
  - id: bus-pad-2-0
    type: ring
    plane: z
    x: 24
    y: 82
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: bus-pad-2-1
    type: ring
    plane: z
    x: 58
    y: 82
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: bus-pad-2-2
    type: ring
    plane: z
    x: 92
    y: 82
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: bus-pad-2-3
    type: ring
    plane: z
    x: 126
    y: 82
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: bus-pad-2-4
    type: ring
    plane: z
    x: 160
    y: 82
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: bus-pad-2-5
    type: ring
    plane: z
    x: 194
    y: 82
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: lead-2
    type: line
    points:
      - - 205
        - 82
        - 98.3
      - - 211
        - 82
        - 98.3
      - - 211
        - 82
        - 56
      - - 234
        - 82
        - 56
    stroke: "#c6c6c6"
  - id: bus-3
    x: 13
    y: 108
    z: 98
    w: 192
    d: 8
    h: 0.6
    fill: "#fcfcfc"
    stroke: "#b2b2b2"
  - id: bus-pad-3-0
    type: ring
    plane: z
    x: 24
    y: 112
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: bus-pad-3-1
    type: ring
    plane: z
    x: 58
    y: 112
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: bus-pad-3-2
    type: ring
    plane: z
    x: 92
    y: 112
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: bus-pad-3-3
    type: ring
    plane: z
    x: 126
    y: 112
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: bus-pad-3-4
    type: ring
    plane: z
    x: 160
    y: 112
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: bus-pad-3-5
    type: ring
    plane: z
    x: 194
    y: 112
    z: 98.7
    radius: 2.8
    stroke: "#b2b2b2"
  - id: lead-3
    type: line
    points:
      - - 205
        - 112
        - 98.3
      - - 211
        - 112
        - 98.3
      - - 211
        - 112
        - 56
      - - 234
        - 112
        - 56
    stroke: "#c6c6c6"
  - id: tray-front
    x: 0
    y: 130
    z: 6
    w: 234
    d: 5
    h: 5.5
    r: 2
    features:
      - face: front
        type: rect
        u: 0.14
        v: 0.24
        w: 0.16
        h: 0.52
        fill: none
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.42
        v: 0.24
        w: 0.16
        h: 0.52
        fill: none
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.7
        v: 0.24
        w: 0.16
        h: 0.52
        fill: none
        stroke: "#c6c6c6"
  - id: bms-pcb
    x: 234
    y: 20
    z: 6
    w: 4.5
    d: 92
    h: 48
    features:
      - face: right
        type: rect
        u: 0.14
        v: 0.14
        w: 0.26
        h: 0.28
        fill: none
        stroke: "#9e9e9e"
      - face: right
        type: rect
        u: 0.56
        v: 0.18
        w: 0.24
        h: 0.2
        fill: none
        stroke: "#c6c6c6"
      - face: right
        type: rect
        u: 0.56
        v: 0.48
        w: 0.24
        h: 0.16
        fill: none
        stroke: "#c6c6c6"
      - face: right
        type: polyline
        points:
          - - 0.28
            - 0.42
          - - 0.28
            - 0.74
          - - 0.56
            - 0.74
        stroke: "#c6c6c6"
      - face: right
        type: polyline
        points:
          - - 0.34
            - 0.42
          - - 0.34
            - 0.68
          - - 0.56
            - 0.68
        stroke: "#c6c6c6"
      - face: right
        type: grid
        style: cells
        u: 0.16
        v: 0.58
        w: 0.22
        h: 0.24
        cols: 2
        rows: 3
        gap: 0.25
        stroke: "#c6c6c6"
  - id: bms-ic
    x: 238.5
    y: 52
    z: 28
    w: 4
    d: 20
    h: 14
  - id: bms-smd-1
    x: 238.5
    y: 80
    z: 32
    w: 3
    d: 7
    h: 5
  - id: bms-smd-2
    x: 238.5
    y: 90
    z: 32
    w: 3
    d: 7
    h: 5
  - id: bms-term-0
    x: 238.5
    y: 24
    z: 14
    w: 20
    d: 4.5
    h: 3.5
  - id: bms-term-1
    x: 238.5
    y: 32
    z: 14
    w: 20
    d: 4.5
    h: 3.5
  - id: bms-term-2
    x: 238.5
    y: 40
    z: 14
    w: 20
    d: 4.5
    h: 3.5
  - id: bms-wire-socket
    x: 238.5
    y: 83
    z: 6
    w: 6
    d: 18
    h: 7
  - id: bms-hang-wire-1
    type: line
    points:
      - - 243
        - 88
        - 6
      - - 243
        - 88
        - 1
      - - 245
        - 88
        - -5
      - - 245
        - 88
        - -10
    stroke: "#9e9e9e"
  - id: bms-hang-wire-2
    type: line
    points:
      - - 243
        - 96
        - 6
      - - 243
        - 96
        - 1
      - - 245
        - 96
        - -5
      - - 245
        - 96
        - -10
    stroke: "#9e9e9e"
  - id: bms-conn
    x: 238
    y: 83
    z: -20
    w: 12
    d: 18
    h: 10
```

## 20-benchtop-analyzer

```iso
title: 20 Bench oscilloscope
style: technical
width: auto
parts:
  - id: chassis
    x: 0
    y: 0
    z: 0
    w: 250
    d: 90
    h: 124
    r: 8
    features:
      - face: top
        type: grid
        style: slits
        u: 0.26
        v: 0.35
        w: 0.49
        h: 0.08
        cols: 13
        rows: 1
        stroke: "#c6c6c6"
      - face: top
        type: rect
        u: 0.8
        v: 0.85
        w: 0.16
        h: 0.1
        fill: none
        stroke: "#c6c6c6"
      - face: right
        type: grid
        style: slits
        u: 0.14
        v: 0.14
        w: 0.72
        h: 0.2
        cols: 12
        rows: 1
        stroke: "#c6c6c6"
      - face: right
        type: grid
        style: slits
        u: 0.14
        v: 0.4
        w: 0.72
        h: 0.2
        cols: 12
        rows: 1
        stroke: "#c6c6c6"
      - face: right
        type: grid
        style: slits
        u: 0.14
        v: 0.66
        w: 0.72
        h: 0.2
        cols: 12
        rows: 1
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.04
        v: 0.07
        w: 0.52
        h: 0.69
        r: 3
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: rect
        u: 0.07
        v: 0.11
        w: 0.46
        h: 0.61
        fill: surface
        stroke: "#9e9e9e"
      - face: front
        type: grid
        style: lines
        u: 0.07
        v: 0.11
        w: 0.46
        h: 0.61
        cols: 10
        rows: 8
        stroke: "#c6c6c6"
      - face: front
        type: polyline
        points:
          - - 0.07
            - 0.415
          - - 0.53
            - 0.415
        stroke: "#9e9e9e"
      - face: front
        type: polyline
        points:
          - - 0.3
            - 0.11
          - - 0.3
            - 0.72
        stroke: "#9e9e9e"
      - face: front
        type: grid
        style: slits
        u: 0.08
        v: 0.405
        w: 0.44
        h: 0.02
        cols: 20
        rows: 1
        stroke: "#9e9e9e"
      - face: front
        type: grid
        style: slits
        u: 0.294
        v: 0.12
        w: 0.012
        h: 0.59
        cols: 1
        rows: 16
        stroke: "#9e9e9e"
      - face: front
        type: polyline
        points:
          - - 0.072
            - 0.265
          - - 0.083
            - 0.28
          - - 0.072
            - 0.295
        close: true
        stroke: "#c51e17"
      - face: front
        type: polyline
        points:
          - - 0.08
            - 0.28
          - - 0.09
            - 0.25
          - - 0.1
            - 0.23
          - - 0.12
            - 0.23
          - - 0.13
            - 0.23
          - - 0.14
            - 0.25
          - - 0.15
            - 0.28
          - - 0.17
            - 0.31
          - - 0.18
            - 0.33
          - - 0.19
            - 0.33
          - - 0.2
            - 0.33
          - - 0.21
            - 0.31
          - - 0.23
            - 0.28
          - - 0.24
            - 0.25
          - - 0.25
            - 0.23
          - - 0.26
            - 0.23
          - - 0.28
            - 0.23
          - - 0.29
            - 0.25
          - - 0.3
            - 0.28
          - - 0.31
            - 0.31
          - - 0.32
            - 0.33
          - - 0.34
            - 0.33
          - - 0.35
            - 0.33
          - - 0.36
            - 0.31
          - - 0.37
            - 0.28
          - - 0.39
            - 0.25
          - - 0.4
            - 0.23
          - - 0.41
            - 0.23
          - - 0.42
            - 0.23
          - - 0.43
            - 0.25
          - - 0.45
            - 0.28
          - - 0.46
            - 0.31
          - - 0.47
            - 0.33
          - - 0.48
            - 0.33
          - - 0.5
            - 0.33
          - - 0.51
            - 0.31
          - - 0.52
            - 0.28
        stroke: "#c51e17"
      - face: front
        type: polyline
        points:
          - - 0.072
            - 0.455
          - - 0.083
            - 0.47
          - - 0.072
            - 0.485
        close: true
        stroke: "#c51e17"
      - face: front
        type: polyline
        points:
          - - 0.08
            - 0.47
          - - 0.135
            - 0.47
          - - 0.135
            - 0.56
          - - 0.19
            - 0.56
          - - 0.19
            - 0.47
          - - 0.245
            - 0.47
          - - 0.245
            - 0.56
          - - 0.3
            - 0.56
          - - 0.3
            - 0.47
          - - 0.355
            - 0.47
          - - 0.355
            - 0.56
          - - 0.41
            - 0.56
          - - 0.41
            - 0.47
          - - 0.465
            - 0.47
          - - 0.465
            - 0.56
          - - 0.52
            - 0.56
        stroke: "#c51e17"
      - face: front
        type: rect
        u: 0.05
        v: 0.81
        w: 0.055
        h: 0.095
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: rect
        u: 0.13
        v: 0.84
        w: 0.045
        h: 0.04
        fill: none
        stroke: "#9e9e9e"
      - face: front
        type: rect
        u: 0.65
        v: 0.08
        w: 0.31
        h: 0.26
        r: 2
        fill: none
        stroke: "#c6c6c6"
      - face: front
        type: rect
        u: 0.65
        v: 0.37
        w: 0.31
        h: 0.39
        r: 2
        fill: none
        stroke: "#c6c6c6"
      - face: front
        type: grid
        style: cells
        u: 0.84
        v: 0.44
        w: 0.1
        h: 0.15
        cols: 1
        rows: 2
        gap: 0.24
      - face: front
        type: grid
        style: cells
        u: 0.67
        v: 0.65
        w: 0.27
        h: 0.08
        cols: 3
        rows: 1
        gap: 0.2
  - id: hdl-piv-l
    x: 38
    y: 34
    z: 124
    w: 12
    d: 12
    h: 5
  - id: hdl-piv-r
    x: 200
    y: 34
    z: 124
    w: 12
    d: 12
    h: 5
  - id: hdl-grip
    type: extrude
    z: 125.5
    h: 3.5
    points:
      - - 41
        - 44
      - - 48
        - 44
      - - 48
        - 65
      - - 202
        - 65
      - - 202
        - 44
      - - 209
        - 44
      - - 209
        - 72
      - - 207
        - 74
      - - 43
        - 74
      - - 41
        - 72
    features:
      - face: top
        type: grid
        style: slits
        u: 0.31
        v: 0.75
        w: 0.38
        h: 0.19
        cols: 10
        rows: 1
        stroke: "#c6c6c6"
  - id: bot-keys
    x: 52
    y: 90
    z: 12
    w: 11
    d: 2.4
    h: 8
    repeat:
      cols: 6
      dx: 14
  - id: btn-s0
    x: 145
    y: 90
    z: 98
    w: 12
    d: 2.5
    h: 9
    state: on
  - id: btn-s1
    x: 145
    y: 90
    z: 80
    w: 12
    d: 2.5
    h: 9
    state: on
  - id: btn-s2
    x: 145
    y: 90
    z: 62
    w: 12
    d: 2.5
    h: 9
  - id: btn-s3
    x: 145
    y: 90
    z: 44
    w: 12
    d: 2.5
    h: 9
  - id: knob-1a
    type: cylinder
    axis: y
    x: 173
    y: 90
    z: 98
    radius: 5.5
    h: 7
    rings: 1
  - id: knob-1b
    type: cylinder
    axis: y
    x: 196
    y: 90
    z: 98
    radius: 8.5
    h: 8.5
    rings: 2
  - id: knob-1c
    type: cylinder
    axis: y
    x: 224
    y: 90
    z: 98
    radius: 10.5
    h: 10
    rings: 2
  - id: knob-2a
    type: cylinder
    axis: y
    x: 174
    y: 90
    z: 68
    radius: 8.5
    h: 8.5
    rings: 2
  - id: knob-2b
    type: cylinder
    axis: y
    x: 199
    y: 90
    z: 68
    radius: 5.5
    h: 7
    rings: 1
  - id: knob-3a
    type: cylinder
    axis: y
    x: 174
    y: 90
    z: 44
    radius: 6
    h: 7
    rings: 1
  - id: bnc-0
    type: cylinder
    axis: y
    x: 168
    y: 90
    z: 16
    radius: 5.5
    h: 7
    rings: 2
  - id: bnc-1
    type: cylinder
    axis: y
    x: 188
    y: 90
    z: 16
    radius: 5.5
    h: 7
    rings: 2
  - id: bnc-2
    type: cylinder
    axis: y
    x: 208
    y: 90
    z: 16
    radius: 5.5
    h: 7
    rings: 2
  - id: bnc-3
    type: cylinder
    axis: y
    x: 228
    y: 90
    z: 16
    radius: 5.5
    h: 7
    rings: 2
```
