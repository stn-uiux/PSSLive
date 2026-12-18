/**
 * PSS Live — Live-Captured Mock Data Snapshot
 * Source: https://192.168.2.71:8765/ (captured 2026-12-09)
 *
 * Used by Dashboard, Services, and Routing Display so the UI refactoring
 * test environment runs 100% locally without backend/equipment connections.
 */
window.PSS_MOCK = {
  header: {
    user: 'admin',
    version: 'v0.88',
    alarms: { cr: 19, mj: 7, mn: 3, wr: 42 },
    lastAlarmUpdate: '오후 12:03:31'
  },

  dashboard: {
    src: '실장비 (Fault Management)',
    summary: {
      nodes: 5,
      spans: 6,
      infra: 4,
      svc: 1
    },
    updatedAt: '오전 11:59:43',
    skinCol: ['#6d8dff', '#3bb8dc', '#9b8cf0', '#2fbf9f', '#a6cf5a', '#ffd977', '#e2474b'],
    opticalWarning: {
      count: 14,
      ports: ['ILA-B 1/2/LINE', 'ILA-B 1/3/LINE', 'ILA-C 1/2/LINE', 'TEST-A 1/2/LINEOUT']
    },
    recentAlarms: [
      { sev: 'Critical', node: 'TEST-A', port: '1/16/C6', cond: 'REPLUNITMISSMOD', desc: 'Pluggable Module missing (400GbE Client)', time: '11:58:12' },
      { sev: 'Critical', node: 'TEST-B', port: '1/16/C6', cond: 'REPLUNITMISSMOD', desc: 'Pluggable Module missing (400GbE Client)', time: '11:58:10' },
      { sev: 'Critical', node: 'TEST-A', port: '1/34/C6', cond: 'REPLUNITMISSMOD', desc: 'Pluggable Module missing (Protection Client)', time: '11:57:44' },
      { sev: 'Critical', node: 'TEST-B', port: '1/34/C6', cond: 'LOS', desc: 'Loss of Signal — Client Port Down', time: '11:56:58' },
      { sev: 'Major', node: 'ILA-A', port: '1/3/LINE', cond: 'OPRH-TIDE', desc: 'Indicates a OPRH tidemark Threshold Crossing', time: '11:55:21' },
      { sev: 'Major', node: 'ILA-B', port: '1/2/LINE', cond: 'PWRADJREQ', desc: 'Power Adjustment Required (Span Loss +2.7dB)', time: '11:52:09' },
      { sev: 'Major', node: 'TEST-A', port: '1/2/LINEOUT', cond: 'OPRH-TIDE', desc: 'Indicates a OPRH tidemark Threshold Crossing', time: '11:50:47' },
      { sev: 'Minor', node: 'ILA-C', port: '1/3/LINE', cond: 'OPRL-LOW', desc: 'Optical Input Power Degrade Warning', time: '11:49:33' },
      { sev: 'Minor', node: 'ILA-B', port: '1/3/LINE', cond: 'PREFEC-DEG', desc: 'PreFEC Signal Degrade Threshold Near', time: '11:47:15' },
      { sev: 'Warning', node: 'TEST-B', port: '1/2/LINEIN', cond: 'OPR-MARGIN', desc: 'Optical Power Margin Caution (-1.8 dB)', time: '11:45:02' },
      { sev: 'Warning', node: 'ILA-C', port: '1/2/LINE', cond: 'OPR-MARGIN', desc: 'Optical Power Margin Caution (-2.1 dB)', time: '11:42:19' }
    ],
    networkHealth: {
      totalMonitored: 1280,
      healthy: 1252,
      // Affected objects counted once at their highest active alarm severity (dedup by Object ID)
      sev: { critical: 6, major: 3, minor: 5, warning: 12 },
      unknown: 2,
      excluded: {
        maintenance: 4,
        unused: 186
      },
      dedupNote: '알람 발생 대상 26개 (최고 등급 기준 · 복수 알람 중복 제거)',
      resources: [
        { id: 'ne', label: 'Network Elements', go: 'nodes', total: 5,
          sev: { critical: 0, major: 0, minor: 0, warning: 0 }, unknown: 0, source: 'live' },
        { id: 'ports', label: 'Optical Ports', go: 'trend', total: 1240,
          sev: { critical: 3, major: 2, minor: 4, warning: 10 }, unknown: 2, source: 'proposal',
          note: '포트 전체 수량·상태 집계 (개발팀 API 확인 필요)' },
        { id: 'pcon', label: 'Physical Connections', go: 'pcon', total: 6,
          sev: { critical: 1, major: 0, minor: 1, warning: 1 }, unknown: 0, source: 'live' },
        { id: 'conn', label: 'Connections', go: 'icon', total: 11,
          sev: { critical: 3, major: 2, minor: 1, warning: 2 }, unknown: 0, source: 'live' },
        { id: 'inf', label: 'Infrastructure', go: 'icon', total: 4,
          sev: { critical: 0, major: 1, minor: 0, warning: 3 }, unknown: 0, source: 'live' },
        { id: 'svc', label: 'Services', go: 'scon', total: 1,
          sev: { critical: 1, major: 0, minor: 0, warning: 0 }, unknown: 0, source: 'live' }
      ],
      taxonomy: [
        ['Healthy', '정상', '관제 중이며 정상 상태가 확인된 대상 (운영 건전성 분자 포함)'],
        ['Critical', 'Critical', '최고 등급 활성 알람이 Critical인 대상 (서비스/링크 단절, 모듈 누락 등)'],
        ['Major', 'Major', '최고 등급 활성 알람이 Major인 대상'],
        ['Minor', 'Minor', '최고 등급 활성 알람이 Minor인 대상'],
        ['Warning', 'Warning', '최고 등급 활성 알람이 Warning인 대상 (광 파워 마진 저하 등)'],
        ['Unknown', '상태 미확인', 'SNMP 통신 불가 또는 상태 수집이 끊긴 대상 (알람 없음 ≠ 정상)'],
        ['Maintenance', '유지보수 (제외)', '계획된 작업/점검 중인 대상 — 운영 건전성 모수에서 분리'],
        ['Unused', '미사용 (제외)', '미개통·미사용 포트/자원 — 운영 건전성 모수에서 분리']
      ],
      devChecklist: [
        '노드, 카드, 물리·논리 포트, 회선, 광 채널, 서비스별 전체 관제 대상 수 집계 API 제공 여부',
        '관제 대상별 정상(Healthy)·최고 알람 등급(Critical/Major/Minor/Warning)·미확인(Unknown) 상태 구분 가능 여부',
        '미사용(Unused) 및 유지보수(Maintenance) 대상의 모수 분리 필드 존재 여부',
        '알람 발생 대상의 고유 Object ID 기반 중복 제거 집계(Affected Objects) 가능 여부',
        '알람 발생 시 영향 받는 상위 회선 및 클라이언트 서비스(Affected Services) 매핑 가능 여부'
      ]
    },
    cards: {
      alm: {
        title: 'Alarms',
        go: 'fm',
        total: 71,
        of: null,
        unit: '',
        col: {
          Critical: '#e2474b',
          Major: '#f08c2e',
          Minor: '#ffd977',
          Warning: '#6fe0ff'
        },
        rows: [
          ['Critical', 19],
          ['Major', 7],
          ['Minor', 3],
          ['Warning', 42]
        ]
      },
      phys: {
        title: 'Alarmed Physical Connections',
        go: 'pcon',
        total: 3,
        of: 6,
        unit: '',
        rows: [
          ['Indicates a OPRH tidemark Threshold Cros', 2],
          ['Power Adjustment Required', 1]
        ]
      },
      conn: {
        title: 'Alarmed Connections',
        go: 'icon',
        total: 8,
        of: 11,
        unit: '',
        rows: [
          ['Physical', 3],
          ['Infrastructure', 4],
          ['Service', 1]
        ]
      },
      inf: {
        title: 'Alarmed Infrastructure',
        go: 'icon',
        total: 4,
        of: 4,
        unit: '',
        rows: [
          ['Indicates a OPRH tidemark Threshold Cros', 3],
          ['Power Adjustment Required', 1]
        ]
      },
      svc: {
        title: 'Alarmed Services',
        go: 'scon',
        total: 1,
        of: 1,
        unit: '',
        rows: [
          ['Pluggable Module missing', 1]
        ]
      },
      hw: {
        title: 'Hardware Inventory',
        go: 'hwinv',
        total: 56,
        of: null,
        unit: '개',
        rows: [
          ['32EC2', 10],
          ['PF', 10],
          ['AHPHG', 6],
          ['IR9', 6],
          ['FAN', 5],
          ['USRPNL', 5],
          ['Other', 14]
        ]
      }
    }
  },

  services: {
    lastUpdate: '2026. 12. 9. 오후 12:00:51',
    rows: [
      {
        id: '9imp4v7',
        kind: 'csvc',
        oper: 'DOWN',
        alarm: 'CRITICAL',
        impl: 'Partially Commissioned',
        rate: '400GbE',
        routeRate: '400G',
        name: 'TEST-A/OPS-1-10-SIG1 TEST-B/OPS-1-10-SIG1',
        prot: 'OPSB5',
        via: 'TEST-A-TEST-B-OCH-01',
        fn: 'TEST-A',
        fp: '1/10/SIG1',
        tn: 'TEST-B',
        tp: '1/10/SIG1',
        fpTitle:
          'TEST-A 1/10/SIG1 — OPSB5 SIG\n' +
          'Working: 1/16/C6 (S6AD600E) ↔ 1/10/A1\n' +
          'Protection: 1/34/C6 (S6AD600E) ↔ 1/10/B1\n' +
          '현재 사용: Working',
        tpTitle:
          'TEST-B 1/10/SIG1 — OPSB5 SIG\n' +
          'Working: 1/16/C6 (S6AD600E) ↔ 1/10/A1\n' +
          'Protection: 1/34/C6 (S6AD600E) ↔ 1/10/B1\n' +
          '현재 사용: Working',
        tip:
          'DOWN — 개통 점검 11/17 완료\n' +
          '• [W] TEST-A Client 1/16/C6 모듈 미완료\n' +
          '   현재: 노드 장비 탭에서 모듈 지정\n' +
          '   조치: 노드 장비 탭에서 해당 트랜스폰더 카드를 클릭해 Client 포트 모듈을 장착하세요 (OPS 보호는 싱글모드만).\n' +
          '• [W] TEST-B Client 1/16/C6 모듈 미완료\n' +
          '   현재: 노드 장비 탭에서 모듈 지정\n' +
          '   조치: 노드 장비 탭에서 해당 트랜스폰더 카드를 클릭해 Client 포트 모듈을 장착하세요 (OPS 보호는 싱글모드만).\n' +
          '• [P] TEST-A Client 1/34/C6 모듈 미완료\n' +
          '   현재: 노드 장비 탭에서 모듈 지정\n' +
          '   조치: 노드 장비 탭에서 해당 트랜스폰더 카드를 클릭해 Client 포트 모듈을 장착하세요 (OPS 보호는 싱글모드만).\n' +
          '… 외 3개 (우클릭 ▸ 개통 점검)\n' +
          '경로 경보:\n' +
          '• TEST-A 1/16/C6 — REPLUNITMISSMOD (CR): Pluggable Module missing\n' +
          '   조치: 원인 포트 상태와 설정을 확인하세요.\n' +
          '• TEST-B 1/16/C6 — REPLUNITMISSMOD (CR): Pluggable Module missing\n' +
          '   조치: 원인 포트 상태와 설정을 확인하세요.\n' +
          '… 외 2개 (우클릭 ▸ Alarms)'
      }
    ]
  },

  /**
   * Exact Routing Display model for service `9imp4v7`
   * Mirrors `rdModel(v)` structure consumed by the live `rdSvg(M)` & `rdRender()`.
   */
  routingModels: {
    '9imp4v7': (function () {
      const N_TEST_A = {
        id: 'jd83qq4',
        tid: 'TEST-A',
        shelves: { '1': { passive: false }, '25': { passive: true } },
        cards: {
          '1/10': { type: 'OPSB5' },
          '1/16': { type: 'S6AD600E' },
          '1/34': { type: 'S6AD600E' },
          '25/1': { type: 'PSC1-6' },
          '1/2': { type: 'IR9' },
          '1/6': { type: 'IR9' }
        }
      };
      const N_ILA_A = {
        id: 'iolkpza',
        tid: 'ILA-A',
        shelves: { '1': { passive: false } },
        cards: {
          '1/3': { type: 'AHPHG' },
          '1/2': { type: 'AHPHG' }
        }
      };
      const N_ILA_B = {
        id: 'aq5953l',
        tid: 'ILA-B',
        shelves: { '1': { passive: false } },
        cards: {
          '1/3': { type: 'AHPHG' },
          '1/2': { type: 'AHPHG' }
        }
      };
      const N_ILA_C = {
        id: 'c7qpacl',
        tid: 'ILA-C',
        shelves: { '1': { passive: false } },
        cards: {
          '1/3': { type: 'AHPHG' },
          '1/2': { type: 'AHPHG' }
        }
      };
      const N_TEST_B = {
        id: 'q02jlw0',
        tid: 'TEST-B',
        shelves: { '1': { passive: false }, '25': { passive: true } },
        cards: {
          '1/10': { type: 'OPSB5' },
          '1/16': { type: 'S6AD600E' },
          '1/34': { type: 'S6AD600E' },
          '25/1': { type: 'PSC1-6' },
          '1/2': { type: 'IR9' },
          '1/6': { type: 'IR9' }
        }
      };

      return {
        csvc: true,
        P: true,
        status: {
          serviceUp: true,
          segBad: 0,
          hasProtection: true,
          losLof: 6,
          powerAdj: 1
        },
        legs: [
          {
            tag: 'W',
            svc: { id: 'infra-w', freq: '9550' },
            opsa: { k: '1/10' },
            opsz: { k: '1/10' },
            L: {
              C: { osnr: 29.5 },
              nodes: [
                {
                  n: N_TEST_A,
                  cards: [
                    { k: '1/16', pass: false, ports: [{ p: '1/16/C6', client: true, pw: null }, { p: '1/16/L1', pw: -4.65 }] },
                    { k: '25/1', pass: true, ports: [{ p: '25/1/A1', pw: null }, { p: '25/1/SIGA', pw: null }] },
                    { k: '1/2', pass: false, ports: [{ p: '1/2/ADT9', pw: -10.55 }, { p: '1/2/LINEOUT', pw: -2.95 }] }
                  ]
                },
                {
                  n: N_ILA_A,
                  cards: [
                    { k: '1/3', pass: false, ports: [{ p: '1/3/LINE', pw: -17.15 }, { p: '1/3/SIG', pw: -2.97 }] },
                    { k: '1/2', pass: false, ports: [{ p: '1/2/SIG', pw: -4.49 }, { p: '1/2/LINE', pw: -0.98 }] }
                  ]
                },
                {
                  n: N_TEST_B,
                  cards: [
                    { k: '1/2', pass: false, ports: [{ p: '1/2/LINEIN', pw: -15.18 }, { p: '1/2/ADT9', pw: -4.76 }] },
                    { k: '25/1', pass: true, ports: [{ p: '25/1/SIGA', pw: null }, { p: '25/1/A1', pw: null }] },
                    { k: '1/16', pass: false, ports: [{ p: '1/16/L1', pw: -10.66 }, { p: '1/16/C6', client: true, pw: null }] }
                  ]
                }
              ],
              spans: [
                {
                  cut: false,
                  comm: 14.2,
                  calcAZ: 14.2,
                  calcZA: 14.2,
                  span: {
                    id: 'sp-w-1',
                    km: 30,
                    cut: false,
                    a: { n: 'jd83qq4' },
                    oscMeas: { ab: 13.0, ba: 15.2, losAB: false, losBA: false }
                  }
                },
                {
                  cut: false,
                  comm: 14.2,
                  calcAZ: 14.2,
                  calcZA: 14.2,
                  span: {
                    id: 'sp-w-2',
                    km: 30,
                    cut: false,
                    a: { n: 'iolkpza' },
                    oscMeas: { ab: 12.9, ba: 15.7, losAB: false, losBA: false }
                  }
                }
              ]
            }
          },
          {
            tag: 'P',
            svc: { id: 'infra-p', freq: '9550' },
            opsa: { k: '1/10' },
            opsz: { k: '1/10' },
            L: {
              C: { osnr: 29.7 },
              nodes: [
                {
                  n: N_TEST_A,
                  cards: [
                    { k: '1/34', pass: false, ports: [{ p: '1/34/C6', client: true, pw: null }, { p: '1/34/L1', pw: -4.37 }] },
                    { k: '25/1', pass: true, ports: [{ p: '25/1/C1', pw: null }, { p: '25/1/SIGC', pw: null }] },
                    { k: '1/6', pass: false, ports: [{ p: '1/6/ADT9', pw: -10.27 }, { p: '1/6/LINEOUT', pw: -3.03 }] }
                  ]
                },
                {
                  n: N_ILA_B,
                  cards: [
                    { k: '1/3', pass: false, ports: [{ p: '1/3/LINE', pw: -14.23 }, { p: '1/3/SIG', pw: -3.41 }] },
                    { k: '1/2', pass: false, ports: [{ p: '1/2/SIG', pw: -4.98 }, { p: '1/2/LINE', pw: -1.16 }] }
                  ]
                },
                {
                  n: N_ILA_C,
                  cards: [
                    { k: '1/3', pass: false, ports: [{ p: '1/3/LINE', pw: -12.36 }, { p: '1/3/SIG', pw: -1.03 }] },
                    { k: '1/2', pass: false, ports: [{ p: '1/2/SIG', pw: -2.22 }, { p: '1/2/LINE', pw: -0.89 }] }
                  ]
                },
                {
                  n: N_TEST_B,
                  cards: [
                    { k: '1/6', pass: false, ports: [{ p: '1/6/LINEIN', pw: -12.09 }, { p: '1/6/ADT9', pw: -4.36 }] },
                    { k: '25/1', pass: true, ports: [{ p: '25/1/SIGC', pw: null }, { p: '25/1/C1', pw: null }] },
                    { k: '1/34', pass: false, ports: [{ p: '1/34/L1', pw: -10.26 }, { p: '1/34/C6', client: true, pw: null }] }
                  ]
                }
              ],
              spans: [
                {
                  cut: false,
                  comm: 11.2,
                  calcAZ: 11.2,
                  calcZA: 11.2,
                  span: {
                    id: 'sp-p-1',
                    km: 20,
                    cut: false,
                    a: { n: 'jd83qq4' },
                    oscMeas: { ab: 11.9, ba: 13.2, losAB: false, losBA: false }
                  }
                },
                {
                  cut: false,
                  comm: 11.2,
                  calcAZ: 11.2,
                  calcZA: 11.2,
                  span: {
                    id: 'sp-p-2',
                    km: 20,
                    cut: false,
                    a: { n: 'aq5953l' },
                    oscMeas: { ab: 11.8, ba: 12.2, losAB: false, losBA: false }
                  }
                },
                {
                  cut: false,
                  comm: 11.2,
                  calcAZ: 11.2,
                  calcZA: 11.2,
                  span: {
                    id: 'sp-p-3',
                    km: 20,
                    cut: false,
                    a: { n: 'c7qpacl' },
                    oscMeas: { ab: 12.1, ba: 11.5, losAB: false, losBA: false }
                  }
                }
              ]
            }
          }
        ]
      };
    })()
  }
};
