/**
 * PSS Live — Type 11 Multi-Project (23 Projects) Dataset & Aggregator
 *
 * Provides 23 realistic Korean ROADM/DWDM optical backbone projects organized
 * into 4 regional tree groups. Each project carries its own independent:
 *  - Network Health (4-severity: Critical / Major / Minor / Warning)
 *  - Resource Type breakdown (6 types)
 *  - Alarm Overview & Real-Time Alarms
 *  - Hardware Inventory
 *  - Dedicated ROADM/DWDM Node-Graph Topology (nodes, spans, OSNR)
 *
 * When projectId === null ("전체 사업"), getScopeData(null) dynamically
 * aggregates all 23 projects into one unified enterprise dashboard view.
 */
(function () {
  const GROUPS = [
    { id: 'metro', label: '수도권 백본', icon: 'lucide:network' },
    { id: 'central', label: '중부·강원 권역', icon: 'lucide:route' },
    { id: 'yeongnam', label: '영남 권역', icon: 'lucide:globe' },
    { id: 'honam', label: '호남·제주·전용망', icon: 'lucide:shield' }
  ];

  // Compact blueprint for 23 distinct optical backbone projects
  // [id, code, name, group, icon, carrier, nodePrefix, nodeA, nodeB, ilaA, ilaB, ilaC, cr, mj, mn, wr, unk, ports, hwTot, osnrW, osnrP]
  const BLUEPRINTS = [
    // 수도권 백본 (6)
    ['prj-01', 'PRJ-01', '서울-판교 코어링', 'metro', 'lucide:network', 'ROADM 400GbE', 'SEL', 'TEST-A', 'TEST-B', 'ILA-A', 'ILA-B', 'ILA-C', 6, 3, 5, 12, 2, 1240, 56, 29.5, 29.7],
    ['prj-02', 'PRJ-02', '강남-여의도 메트로', 'metro', 'lucide:server', 'DWDM 800G', 'GNY', 'GN-CORE', 'YD-FIN', 'SC-AMP1', 'MP-AMP2', 'YS-AMP3', 2, 2, 3, 8, 1, 960, 48, 30.2, 29.9],
    ['prj-03', 'PRJ-03', '인천공항-송도 광백본', 'metro', 'lucide:globe', 'ROADM 400GbE', 'ICN', 'ICN-T2', 'SD-HUB', 'YJ-ILA1', 'CH-ILA2', 'NS-ILA3', 0, 2, 2, 5, 0, 720, 40, 31.1, 30.8],
    ['prj-04', 'PRJ-04', '수원-용인 반도체망', 'metro', 'lucide:cpu', 'DWDM 800G', 'SYI', 'SW-FAB1', 'YI-FAB2', 'GT-AMP1', 'GH-AMP2', 'PT-AMP3', 3, 1, 2, 6, 0, 1120, 62, 29.8, 30.1],
    ['prj-05', 'PRJ-05', '구로-가산 IDC 링크', 'metro', 'lucide:database', 'DCI 400GbE', 'GRG', 'GR-IDC1', 'GS-IDC2', 'GD-AMP1', 'SY-AMP2', null, 0, 0, 1, 3, 0, 640, 34, 32.0, 31.6],
    ['prj-06', 'PRJ-06', '고양-파주 북부 메트로', 'metro', 'lucide:layers', 'ROADM 200G', 'GYP', 'GY-NODE', 'PJ-DISP', 'IS-AMP1', 'UJ-AMP2', null, 0, 0, 0, 0, 0, 480, 28, 32.4, 32.1],

    // 중부·강원 권역 (6)
    ['prj-07', 'PRJ-07', '대전-세종 정부망', 'central', 'lucide:shield', 'Gov-ROADM', 'DJS', 'DJ-GOV1', 'SJ-GOV2', 'YS-ILA1', 'JC-ILA2', 'OS-ILA3', 1, 2, 1, 4, 0, 840, 44, 30.6, 30.4],
    ['prj-08', 'PRJ-08', '천안-청주 충청 링', 'central', 'lucide:route', 'ROADM 400GbE', 'CCJ', 'CA-HUB', 'CJ-CORE', 'OC-AMP1', 'JE-AMP2', 'AS-AMP3', 0, 1, 2, 5, 1, 620, 36, 30.9, 30.5],
    ['prj-09', 'PRJ-09', '원주-춘천 강원 백본', 'central', 'lucide:activity', 'DWDM 200G', 'WJC', 'WJ-MAIN', 'CC-MAIN', 'HC-ILA1', 'HS-ILA2', null, 0, 0, 2, 4, 0, 520, 30, 31.3, 31.0],
    ['prj-10', 'PRJ-10', '강릉-동해 해저연계', 'central', 'lucide:cable', 'Subsea OTS', 'GND', 'GN-CLS', 'DH-PORT', 'MJ-AMP1', 'SC-AMP2', 'UL-AMP3', 2, 1, 1, 3, 0, 440, 32, 28.9, 29.2],
    ['prj-11', 'PRJ-11', '아산-평택 산단 광망', 'central', 'lucide:hard-drive', 'ROADM 400GbE', 'APT', 'AS-IND1', 'PT-PORT', 'TG-AMP1', 'PS-AMP2', null, 0, 0, 0, 2, 0, 560, 32, 31.7, 31.5],
    ['prj-12', 'PRJ-12', '충주-제천 내륙 링', 'central', 'lucide:git-fork', 'DWDM 100G', 'CJJ', 'CJ-NORTH', 'JC-EAST', 'ES-AMP1', 'DY-AMP2', null, 0, 0, 0, 0, 0, 360, 24, 32.2, 31.9],

    // 영남 권역 (6)
    ['prj-13', 'PRJ-13', '부산-울산 동남권', 'yeongnam', 'lucide:globe', 'ROADM 800G', 'BSU', 'BS-CORE', 'US-CHEM', 'GJ-ILA1', 'YS-ILA2', 'ON-ILA3', 4, 2, 3, 9, 1, 1080, 54, 29.4, 29.6],
    ['prj-14', 'PRJ-14', '대구-구미 경북 링', 'yeongnam', 'lucide:cpu', 'ROADM 400GbE', 'DGM', 'DG-MAIN', 'GM-IND', 'CG-AMP1', 'GS-AMP2', 'YC-AMP3', 0, 2, 1, 4, 0, 780, 42, 30.7, 30.3],
    ['prj-15', 'PRJ-15', '창원-김해 스마트산단', 'yeongnam', 'lucide:server', 'DWDM 400G', 'CGH', 'CW-MFG', 'GH-LOGI', 'JH-AMP1', 'MS-AMP2', null, 0, 0, 1, 3, 0, 540, 32, 31.5, 31.2],
    ['prj-16', 'PRJ-16', '포항-경주 동해안망', 'yeongnam', 'lucide:activity', 'ROADM 200G', 'PHG', 'PH-STL', 'GJ-HIST', 'YD-AMP1', 'AG-AMP2', null, 0, 0, 0, 0, 0, 420, 26, 32.1, 31.8],
    ['prj-17', 'PRJ-17', '부산국제관문 해저망', 'yeongnam', 'lucide:cable', 'Subsea 800G', 'BIC', 'BS-CLS1', 'BS-CLS2', 'HD-AMP1', 'SJ-AMP2', 'GJ-AMP3', 3, 3, 2, 7, 1, 920, 52, 28.7, 29.0],
    ['prj-18', 'PRJ-18', '진주-사천 항공우주망', 'yeongnam', 'lucide:cloud', 'DWDM 200G', 'JSC', 'JJ-AERO', 'SC-KAI', 'GC-AMP1', 'NH-AMP2', null, 0, 0, 0, 2, 0, 380, 24, 31.8, 31.6],

    // 호남·제주·전용망 (5)
    ['prj-19', 'PRJ-19', '광주-전주 호남 백본', 'honam', 'lucide:network', 'ROADM 400GbE', 'GJJ', 'GJ-CORE', 'JJ-NORTH', 'JS-ILA1', 'JE-ILA2', 'IS-ILA3', 1, 1, 2, 5, 0, 760, 40, 30.5, 30.2],
    ['prj-20', 'PRJ-20', '여수-광양 국가산단', 'honam', 'lucide:hard-drive', 'DWDM 400G', 'YSG', 'YS-CHEM', 'GY-PORT', 'SC-AMP1', 'HD-AMP2', null, 0, 1, 1, 3, 0, 580, 34, 30.9, 30.7],
    ['prj-21', 'PRJ-21', '목포-제주 해저광백본', 'honam', 'lucide:cable', 'Subsea OTS', 'MPJ', 'MP-CLS', 'JJ-CLS', 'WD-AMP1', 'CJ-AMP2', 'HL-AMP3', 2, 2, 2, 6, 1, 660, 42, 28.8, 29.1],
    ['prj-22', 'PRJ-22', '제주 순환 광링', 'honam', 'lucide:map-pin', 'ROADM 200G', 'JJR', 'JJ-CITY', 'SG-PORT', 'AW-AMP1', 'SS-AMP2', null, 0, 0, 0, 0, 0, 400, 26, 32.3, 32.0],
    ['prj-23', 'PRJ-23', '금융권 DR 전용 광망', 'honam', 'lucide:shield', 'Fin-DWDM 400G', 'FDR', 'YD-HQ', 'DJ-DR', 'PG-AMP1', 'CA-AMP2', 'CJ-AMP3', 0, 0, 1, 2, 0, 880, 46, 31.9, 31.7]
  ];

  const GROUP_LABEL = {};
  GROUPS.forEach((g) => {
    GROUP_LABEL[g.id] = g.label;
  });

  function countAlarmsBySeverity(alarms) {
    const counts = { Critical: 0, Major: 0, Minor: 0, Warning: 0 };
    (alarms || []).forEach((a) => {
      if (a && counts[a.sev] != null) counts[a.sev] += 1;
    });
    const total = counts.Critical + counts.Major + counts.Minor + counts.Warning;
    return {
      Critical: counts.Critical,
      Major: counts.Major,
      Minor: counts.Minor,
      Warning: counts.Warning,
      total
    };
  }

  function buildTopology(bp) {
    const [, , , , , carrier, , nodeA, nodeB, ilaA, ilaB, ilaC, cr, mj, mn, wr] = bp;
    const has5 = !!ilaC;
    const crA = Math.ceil(cr / 2);
    const crB = Math.floor(cr / 2);
    const hasCritA = crA > 0;
    const hasCritB = crB > 0;
    const hasWarnB = mn > 0 || (has5 ? Math.ceil(wr / 2) > 0 : wr > 0);
    const hasWarnC = has5 && Math.floor(wr / 2) > 0;

    const carrierTag = carrier.split(' ').pop();
    const nodes = [
      {
        id: nodeA,
        model: 'PSS-32',
        role: carrierTag,
        tone: 'terminal',
        hub: false,
        badge: hasCritA ? 'CR ' + crA : '정상',
        badgeCls: hasCritA ? 'is-crit' : 'is-ok',
        x: 130,
        y: 205,
        pathRole: 'both',
        modules: [
          { name: 'OPS85 · 1/10', meta: carrier, state: 'ok' },
          {
            name: 'S6AD600E · 1/16',
            meta: hasCritA ? '모듈 미완료 (CR)' : '광신호 정상',
            state: hasCritA ? 'crit' : 'ok'
          },
          {
            name: 'IR9 · 1/2 · 1/6',
            meta: 'ROADM 9-Deg',
            state: mj > 0 ? 'warn' : 'ok'
          }
        ]
      },
      {
        id: ilaA,
        model: 'PSS-16',
        role: 'Working',
        tone: 'working',
        hub: true,
        badge: mj > 0 ? 'MJ ' + mj : '정상',
        badgeCls: mj > 0 ? 'is-warn' : 'is-ok',
        x: 530,
        y: 205,
        pathRole: 'W',
        modules: [
          { name: 'AHPHG · 1/3', meta: 'LINE -17.1 dBm', state: mj > 0 ? 'warn' : 'ok' },
          { name: 'AHPHG · 1/2', meta: 'LINE -0.9 dBm', state: 'ok' }
        ]
      }
    ];

    if (has5) {
      nodes.push(
        {
          id: ilaB,
          model: 'PSS-16',
          role: 'Protect',
          tone: 'prot',
          hub: false,
          badge: hasWarnB ? '광파워 주의' : '정상',
          badgeCls: hasWarnB ? 'is-warn' : 'is-ok',
          x: 330,
          y: 72,
          pathRole: 'P',
          modules: [
            { name: 'AHPHG · 1/3', meta: 'LINE -14.2 dBm', state: hasWarnB ? 'warn' : 'ok' },
            { name: 'AHPHG · 1/2', meta: hasWarnB ? 'PWRADJ +2.7dB' : 'Margin +0.2 dB', state: hasWarnB ? 'warn' : 'ok' }
          ]
        },
        {
          id: ilaC,
          model: 'PSS-16',
          role: 'Protect',
          tone: 'prot',
          hub: false,
          badge: hasWarnC ? '광파워 주의' : '정상',
          badgeCls: hasWarnC ? 'is-warn' : 'is-ok',
          x: 730,
          y: 322,
          pathRole: 'P',
          modules: [
            { name: 'AHPHG · 1/3', meta: 'LINE -12.3 dBm', state: hasWarnC ? 'warn' : 'ok' },
            { name: 'AHPHG · 1/2', meta: 'Margin -1.8 dB', state: 'ok' }
          ]
        }
      );
    } else {
      nodes.push({
        id: ilaB,
        model: 'PSS-16',
        role: 'Protect',
        tone: 'prot',
        hub: false,
        badge: hasWarnB ? '광파워 주의' : '정상',
        badgeCls: hasWarnB ? 'is-warn' : 'is-ok',
        x: 530,
        y: 72,
        pathRole: 'P',
        modules: [
          { name: 'AHPHG · 1/3', meta: 'LINE -13.6 dBm', state: hasWarnB ? 'warn' : 'ok' },
          { name: 'AHPHG · 1/2', meta: hasWarnB ? 'PWRADJ +1.9dB' : 'LINE -1.1 dBm', state: 'ok' }
        ]
      });
    }

    nodes.push({
      id: nodeB,
      model: 'PSS-32',
      role: carrierTag,
      tone: 'terminal',
      hub: false,
      badge: hasCritB ? 'CR ' + crB : '정상',
      badgeCls: hasCritB ? 'is-crit' : 'is-ok',
      x: 930,
      y: 205,
      pathRole: 'both',
      modules: [
        { name: 'OPS85 · 1/10', meta: carrier, state: 'ok' },
        {
          name: 'S6AD600E · 1/16',
          meta: cr > 1 ? '모듈 미완료 (CR)' : '광신호 정상',
          state: cr > 1 ? 'crit' : 'ok'
        },
        { name: 'IR9 · 1/2 · 1/6', meta: 'ROADM 9-Deg', state: 'ok' }
      ]
    });

    const hasWarn = mj + mn + wr > 0;
    const spans = has5
      ? [
          { id: 'w1', from: nodeA, to: ilaA, leg: 'W', d: 'M 130 205 L 530 205', p1: [130, 205], p2: [530, 205], label: '30 km · 13.0/15.2 dB', lx: 330, ly: 233, alert: false },
          { id: 'w2', from: ilaA, to: nodeB, leg: 'W', d: 'M 530 205 L 930 205', p1: [530, 205], p2: [930, 205], label: '30 km · 12.9/15.7 dB', lx: 730, ly: 177, alert: false },
          { id: 'p1', from: nodeA, to: ilaB, leg: 'P', d: 'M 130 205 L 330 72', p1: [130, 205], p2: [330, 72], label: '20 km · 11.9/13.2 dB', lx: 154, ly: 114, alert: hasWarn },
          { id: 'p2', from: ilaB, to: ilaA, leg: 'P', kind: 'internal', d: 'M 330 72 L 530 205', p1: [330, 72], p2: [530, 205], label: 'Internal / OTS', lx: 486, ly: 114, alert: false },
          { id: 'p3', from: ilaA, to: ilaC, leg: 'P', d: 'M 530 205 L 730 322', p1: [530, 205], p2: [730, 322], label: '20 km · 11.8/12.2 dB', lx: 564, ly: 304, alert: hasWarn },
          { id: 'p4', from: ilaC, to: nodeB, leg: 'P', d: 'M 730 322 L 930 205', p1: [730, 322], p2: [930, 205], label: '20 km · 12.1/11.5 dB', lx: 904, ly: 304, alert: hasWarn }
        ]
      : [
          { id: 'w1', from: nodeA, to: ilaA, leg: 'W', d: 'M 130 205 L 530 205', p1: [130, 205], p2: [530, 205], label: '28 km · 12.1/14.4 dB', lx: 330, ly: 233, alert: false },
          { id: 'w2', from: ilaA, to: nodeB, leg: 'W', d: 'M 530 205 L 930 205', p1: [530, 205], p2: [930, 205], label: '26 km · 11.8/14.0 dB', lx: 730, ly: 233, alert: false },
          { id: 'p1', from: nodeA, to: ilaB, leg: 'P', d: 'M 130 205 L 530 72', p1: [130, 205], p2: [530, 72], label: '24 km · 11.2/12.6 dB', lx: 286, ly: 110, alert: hasWarn },
          { id: 'p2', from: ilaB, to: nodeB, leg: 'P', d: 'M 530 72 L 930 205', p1: [530, 72], p2: [930, 205], label: '25 km · 11.5/12.4 dB', lx: 774, ly: 110, alert: hasWarn }
        ];

    return { nodes, spans, spanCount: has5 ? 6 : 4, nodeCount: has5 ? 5 : 4 };
  }

  function buildProject(bp, idx) {
    const [id, code, name, region, icon, carrier, , nodeA, nodeB, ilaA, ilaB, ilaC, cr, mj, mn, wr, unk, ports, hwTot, osnrW, osnrP] = bp;
    const topo = buildTopology(bp);
    const affected = cr + mj + mn + wr;

    const pconTot = topo.spanCount;
    const connTot = topo.spanCount + topo.nodeCount;
    const infTot = topo.nodeCount === 5 ? 4 : 3;
    const svcTot = Math.max(1, (idx % 3) + 1);
    const totalMonitored = ports + topo.nodeCount + pconTot + connTot + infTot + svcTot;
    const healthy = Math.max(0, totalMonitored - affected - unk);
    const maint = idx % 4 === 0 ? 4 : idx % 3 === 0 ? 2 : 1;
    const unused = Math.round(ports * 0.14);

    // Split severity counts cleanly across resource types
    const pCr = Math.max(0, Math.min(cr, Math.ceil(cr * 0.5)));
    const pMj = Math.max(0, Math.min(mj, Math.ceil(mj * 0.6)));
    const pMn = Math.max(0, Math.min(mn, Math.ceil(mn * 0.7)));
    const pWr = Math.max(0, Math.min(wr, Math.ceil(wr * 0.75)));

    const resources = [
      { id: 'ne', label: 'Network Elements', go: 'nodes', total: topo.nodeCount, sev: { critical: 0, major: 0, minor: 0, warning: 0 }, unknown: 0, source: 'live' },
      {
        id: 'ports',
        label: 'Optical Ports',
        go: 'trend',
        total: ports,
        sev: { critical: pCr, major: pMj, minor: pMn, warning: pWr },
        unknown: unk,
        source: 'proposal',
        note: '포트 전체 수량·상태 집계 (개발팀 API 확인 필요)'
      },
      {
        id: 'pcon',
        label: 'Physical Connections',
        go: 'pcon',
        total: pconTot,
        sev: { critical: cr > 0 ? 1 : 0, major: 0, minor: mn > 0 ? 1 : 0, warning: wr > 1 ? 1 : 0 },
        unknown: 0,
        source: 'live'
      },
      {
        id: 'conn',
        label: 'Connections',
        go: 'icon',
        total: connTot,
        sev: { critical: Math.min(cr, 3), major: Math.min(mj, 2), minor: Math.min(mn, 1), warning: Math.min(wr, 2) },
        unknown: 0,
        source: 'live'
      },
      {
        id: 'inf',
        label: 'Infrastructure',
        go: 'icon',
        total: infTot,
        sev: { critical: 0, major: mj > 0 ? 1 : 0, minor: 0, warning: Math.min(wr, infTot - (mj > 0 ? 1 : 0)) },
        unknown: 0,
        source: 'live'
      },
      {
        id: 'svc',
        label: 'Services',
        go: 'scon',
        total: svcTot,
        sev: { critical: cr > 0 ? 1 : 0, major: 0, minor: 0, warning: 0 },
        unknown: 0,
        source: 'live'
      }
    ];

    // Project-specific real-time alarms — exact 1:1 count match with node badges (CR/MJ/MN/WR)
    const recentAlarms = [];
    const baseMin = 58 - (idx % 12);
    const fmtT = (sec) => '11:' + String(baseMin).padStart(2, '0') + ':' + String(((sec % 60) + 60) % 60).padStart(2, '0');
    const crPorts = ['1/16/C6', '1/34/C6', '1/10/C2', '1/18/C4', '1/22/C1'];
    const crConds = ['REPLUNITMISSMOD', 'LOS', '', 'MOD-FAIL', 'LOS'];
    const crDescs = [
      'Pluggable Module missing (' + carrier + ')',
      'Loss of Signal — Client Port Down',
      'Client Optical Input Fail (LOS)',
      'Transponder Line Module Fault',
      'Loss of Signal — Protection Client Link Down'
    ];
    const mjPorts = ['1/3/LINE', '1/2/LINE', '1/4/LINEIN'];
    const mjConds = ['OPRH-TIDE', 'GAIN-TILT', 'SPAN-ATTN'];
    const mjDescs = [
      'Indicates a OPRH tidemark Threshold Crossed',
      'Optical Amplifier Gain Tilt Exceeded',
      'Working Span Attenuation High'
    ];
    const mnPorts = ['1/2/LINE', '1/3/LINE', '1/1/LINEOUT'];
    const mnConds = ['PREFEC-SD', 'OPRL-LOW', 'OSNR-DEG'];
    const mnDescs = [
      'Pre-FEC Signal Degrade Threshold Near',
      'Optical Input Power Low Warning',
      'OSNR Margin Degrade Notice'
    ];
    const wrPorts = ['1/2/LINE', '1/3/LINE', '1/2/LINEIN', '1/4/LINEOUT'];
    const wrConds = ['PWRADJREQ', 'SYNC-INFO', 'TILT-OPT', 'MARGIN-LO'];
    const wrDescs = [
      'Power Adjustment Required (Span Loss +2.4dB)',
      'SNMP Trap Poll Latency Notice',
      'Span Tilt Optimization Recommended',
      'Optical Power Margin Below Target'
    ];

    const crA = Math.ceil(cr / 2);
    const crB = Math.floor(cr / 2);
    for (let i = 0; i < crA; i++) {
      const ci = i % crDescs.length;
      recentAlarms.push({ sev: 'Critical', node: nodeA, port: crPorts[i % crPorts.length], cond: crConds[ci], desc: crDescs[ci], time: fmtT(52 - i * 4), project: name, projectId: id });
    }
    for (let i = 0; i < crB; i++) {
      const ci = (i + 1) % crDescs.length;
      recentAlarms.push({ sev: 'Critical', node: nodeB, port: crPorts[(i + 1) % crPorts.length], cond: crConds[ci], desc: crDescs[ci], time: fmtT(48 - i * 4), project: name, projectId: id });
    }
    for (let i = 0; i < mj; i++) {
      const mi = i % mjDescs.length;
      recentAlarms.push({ sev: 'Major', node: ilaA, port: mjPorts[i % mjPorts.length], cond: mjConds[mi], desc: mjDescs[mi], time: fmtT(41 - i * 3), project: name, projectId: id });
    }
    for (let i = 0; i < mn; i++) {
      const ni = i % mnDescs.length;
      recentAlarms.push({ sev: 'Minor', node: ilaB, port: mnPorts[i % mnPorts.length], cond: mnConds[ni], desc: mnDescs[ni], time: fmtT(33 - i * 2), project: name, projectId: id });
    }
    const wrB = ilaC ? Math.ceil(wr / 2) : wr;
    const wrC = ilaC ? Math.floor(wr / 2) : 0;
    for (let i = 0; i < wrB; i++) {
      const wi = i % wrDescs.length;
      recentAlarms.push({ sev: 'Warning', node: ilaB, port: wrPorts[i % wrPorts.length], cond: wrConds[wi], desc: wrDescs[wi], time: fmtT(24 - i * 2), project: name, projectId: id });
    }
    for (let i = 0; i < wrC; i++) {
      const wi = (i + 1) % wrDescs.length;
      recentAlarms.push({ sev: 'Warning', node: ilaC, port: wrPorts[(i + 1) % wrPorts.length], cond: wrConds[wi], desc: wrDescs[wi], time: fmtT(20 - i * 2), project: name, projectId: id });
    }

    // Dynamically compute all severity counts & total directly from recentAlarms (1 row = 1 alarm)
    const almCounts = countAlarmsBySeverity(recentAlarms);

    // Hardware distribution
    const hwRows = [
      ['32EC2', Math.max(2, Math.round(hwTot * 0.18))],
      ['PF', Math.max(2, Math.round(hwTot * 0.18))],
      ['AHPHG', Math.max(2, Math.round(hwTot * 0.12))],
      ['IR9', Math.max(2, Math.round(hwTot * 0.12))],
      ['FAN', Math.max(2, Math.round(hwTot * 0.1))],
      ['USRPNL', Math.max(2, Math.round(hwTot * 0.1))],
      ['Other', Math.max(2, hwTot - Math.round(hwTot * 0.8))]
    ];

    const highestSev =
      almCounts.Critical > 0
        ? 'critical'
        : almCounts.Major > 0
        ? 'major'
        : almCounts.Minor > 0
        ? 'minor'
        : almCounts.Warning > 0
        ? 'warning'
        : 'healthy';
    const healthyPct = ((healthy / totalMonitored) * 100).toFixed(2);

    const taxonomy = [
      ['Healthy', '정상', '관제 중이며 정상 상태가 확인된 대상 (운영 건전성 분자 포함)'],
      ['Critical', 'Critical', '최고 등급 활성 알람이 Critical인 대상 (서비스/링크 단절, 모듈 누락 등)'],
      ['Major', 'Major', '최고 등급 활성 알람이 Major인 대상'],
      ['Minor', 'Minor', '최고 등급 활성 알람이 Minor인 대상'],
      ['Warning', 'Warning', '최고 등급 활성 알람이 Warning인 대상 (광 파워 마진 저하 등)'],
      ['Unknown', '상태 미확인', 'SNMP 통신 불가 또는 상태 수집이 끊긴 대상 (알람 없음 ≠ 정상)'],
      ['Maintenance', '유지보수 (제외)', '계획된 작업/점검 중인 대상 — 운영 건전성 모수에서 분리'],
      ['Unused', '미사용 (제외)', '미개통·미사용 포트/자원 — 운영 건전성 모수에서 분리']
    ];
    const devChecklist = [
      '사업별(Project ID) 관제 대상 및 알람 스코프 분리 API 제공 여부',
      '관제 대상별 정상(Healthy)·최고 알람 등급(Critical/Major/Minor/Warning)·미확인(Unknown) 구분 가능 여부',
      '미사용(Unused) 및 유지보수(Maintenance) 대상의 모수 분리 필드 존재 여부',
      '알람 발생 대상의 고유 Object ID 기반 중복 제거 집계(Affected Objects) 가능 여부'
    ];

    const physAff = resources[2].sev.critical + resources[2].sev.minor + resources[2].sev.warning;
    const infAff = resources[4].sev.major + resources[4].sev.warning;
    const svcAff = resources[5].sev.critical;
    const connAff = physAff + infAff + svcAff;
    const physRows = physAff > 0
      ? [
          ['OPRH tidemark Threshold Cros', Math.max(1, Math.ceil(physAff * 0.65))],
          ...(physAff > 1 ? [['Power Adjustment Required', physAff - Math.max(1, Math.ceil(physAff * 0.65))]] : [])
        ].filter((x) => x[1] > 0)
      : [];
    const connRows = connAff > 0
      ? [
          ['Physical', physAff],
          ['Infrastructure', infAff],
          ['Service', svcAff]
        ].filter((x) => x[1] > 0)
      : [];
    const infRows = infAff > 0
      ? [
          ['OPRH tidemark Threshold Cros', Math.max(1, Math.ceil(infAff * 0.7))],
          ...(infAff > 1 ? [['Power Adjustment Required', infAff - Math.max(1, Math.ceil(infAff * 0.7))]] : [])
        ].filter((x) => x[1] > 0)
      : [];
    const svcRows = svcAff > 0 ? [['Pluggable Module missing', svcAff]] : [];

    return {
      id,
      code,
      name,
      region,
      regionLabel: GROUP_LABEL[region] || region,
      icon,
      carrier,
      highestSev,
      healthyPct,
      osnrW,
      osnrP,
      topoNodes: topo.nodes,
      topoSpans: topo.spans,
      headerAlarms: { cr: almCounts.Critical, mj: almCounts.Major, mn: almCounts.Minor, wr: almCounts.Warning },
      dashboard: {
        src: code + ' · ' + name,
        summary: { nodes: topo.nodeCount, spans: topo.spanCount, infra: infTot, svc: svcTot },
        updatedAt: '오전 11:59:43',
        skinCol: ['#6d8dff', '#3bb8dc', '#9b8cf0', '#2fbf9f', '#a6cf5a', '#ffd977', '#e2474b'],
        recentAlarms,
        networkHealth: {
          totalMonitored,
          healthy,
          sev: { critical: almCounts.Critical, major: almCounts.Major, minor: almCounts.Minor, warning: almCounts.Warning },
          unknown: unk,
          excluded: { maintenance: maint, unused },
          dedupNote: '',
          resources,
          taxonomy,
          devChecklist
        },
        cards: {
          alm: {
            title: 'Alarms',
            go: 'fm',
            total: almCounts.total,
            of: null,
            unit: '',
            rows: [
              ['Critical', almCounts.Critical],
              ['Major', almCounts.Major],
              ['Minor', almCounts.Minor],
              ['Warning', almCounts.Warning]
            ]
          },
          phys: {
            title: 'Alarmed Physical Connections',
            go: 'pcon',
            total: physAff,
            of: pconTot,
            unit: '',
            rows: physRows
          },
          conn: {
            title: 'Alarmed Connections',
            go: 'icon',
            total: connAff,
            of: connTot,
            unit: '',
            rows: connRows
          },
          inf: {
            title: 'Alarmed Infrastructure',
            go: 'icon',
            total: infAff,
            of: infTot,
            unit: '',
            rows: infRows
          },
          svc: {
            title: 'Alarmed Services',
            go: 'scon',
            total: svcAff,
            of: svcTot,
            unit: '',
            rows: svcRows
          },
          hw: {
            title: 'Hardware Inventory',
            go: 'hwinv',
            total: hwTot,
            of: null,
            unit: '개',
            rows: hwRows
          }
        }
      }
    };
  }

  const PROJECTS = BLUEPRINTS.map(buildProject);
  const BY_ID = {};
  PROJECTS.forEach((p) => {
    BY_ID[p.id] = p;
  });

  function buildAllAggregate() {
    let totalMonitored = 0;
    let healthy = 0;
    let unknown = 0;
    let maint = 0;
    let unused = 0;
    const sev = { critical: 0, major: 0, minor: 0, warning: 0 };
    const summary = { nodes: 0, spans: 0, infra: 0, svc: 0 };
    const almSums = { Critical: 0, Major: 0, Minor: 0, Warning: 0 };
    const hwMap = {};
    let hwTotal = 0;
    const resAcc = {};
    const recentAlarms = [];

    PROJECTS.forEach((p) => {
      const D = p.dashboard;
      const nh = D.networkHealth;
      totalMonitored += nh.totalMonitored;
      healthy += nh.healthy;
      unknown += nh.unknown;
      maint += nh.excluded.maintenance;
      unused += nh.excluded.unused;
      sev.critical += nh.sev.critical;
      sev.major += nh.sev.major;
      sev.minor += nh.sev.minor;
      sev.warning += nh.sev.warning;

      summary.nodes += D.summary.nodes;
      summary.spans += D.summary.spans;
      summary.infra += D.summary.infra;
      summary.svc += D.summary.svc;

      D.cards.alm.rows.forEach(([k, v]) => {
        almSums[k] = (almSums[k] || 0) + v;
      });
      hwTotal += D.cards.hw.total;
      D.cards.hw.rows.forEach(([k, v]) => {
        hwMap[k] = (hwMap[k] || 0) + v;
      });
      nh.resources.forEach((r) => {
        if (!resAcc[r.id]) {
          resAcc[r.id] = {
            id: r.id,
            label: r.label,
            go: r.go,
            total: 0,
            sev: { critical: 0, major: 0, minor: 0, warning: 0 },
            unknown: 0,
            source: r.source,
            note: r.note
          };
        }
        resAcc[r.id].total += r.total;
        resAcc[r.id].sev.critical += r.sev.critical;
        resAcc[r.id].sev.major += r.sev.major;
        resAcc[r.id].sev.minor += r.sev.minor;
        resAcc[r.id].sev.warning += r.sev.warning;
        resAcc[r.id].unknown += r.unknown;
      });
      D.recentAlarms.forEach((a) => recentAlarms.push(a));
    });

    // Sort alarms by severity priority (Critical -> Major -> Minor -> Warning)
    const sevOrder = { Critical: 0, Major: 1, Minor: 2, Warning: 3 };
    recentAlarms.sort((a, b) => (sevOrder[a.sev] ?? 9) - (sevOrder[b.sev] ?? 9));

    // Dynamically compute global totals directly from combined recentAlarms (1 row = 1 alarm)
    const almCounts = countAlarmsBySeverity(recentAlarms);
    const resources = ['ne', 'ports', 'pcon', 'conn', 'inf', 'svc'].map((k) => resAcc[k]);
    const hwRows = Object.keys(hwMap).map((k) => [k, hwMap[k]]);

    const mergeRows = (cardKey) => {
      const m = {};
      PROJECTS.forEach((p) => {
        (p.dashboard.cards[cardKey].rows || []).forEach(([k, v]) => {
          m[k] = (m[k] || 0) + v;
        });
      });
      return Object.keys(m).map((k) => [k, m[k]]);
    };
    const allPhysTot = PROJECTS.reduce((s, p) => s + p.dashboard.cards.phys.total, 0);
    const allConnTot = PROJECTS.reduce((s, p) => s + p.dashboard.cards.conn.total, 0);
    const allInfTot = PROJECTS.reduce((s, p) => s + p.dashboard.cards.inf.total, 0);
    const allSvcTot = PROJECTS.reduce((s, p) => s + p.dashboard.cards.svc.total, 0);

    return {
      isAll: true,
      project: null,
      topoNodes: [],
      topoSpans: [],
      osnrW: 30.6,
      osnrP: 30.4,
      headerAlarms: { cr: almCounts.Critical, mj: almCounts.Major, mn: almCounts.Minor, wr: almCounts.Warning },
      dashboard: {
        src: '전체 ' + PROJECTS.length + '개 사업 통합 관제',
        summary,
        updatedAt: '오전 11:59:43',
        skinCol: ['#6d8dff', '#3bb8dc', '#9b8cf0', '#2fbf9f', '#a6cf5a', '#ffd977', '#e2474b'],
        recentAlarms,
        networkHealth: {
          totalMonitored,
          healthy,
          sev: { critical: almCounts.Critical, major: almCounts.Major, minor: almCounts.Minor, warning: almCounts.Warning },
          unknown,
          excluded: { maintenance: maint, unused },
          dedupNote: '',
          resources,
          taxonomy: PROJECTS[0].dashboard.networkHealth.taxonomy,
          devChecklist: PROJECTS[0].dashboard.networkHealth.devChecklist
        },
        cards: {
          alm: {
            title: 'Alarms',
            go: 'fm',
            total: almCounts.total,
            of: null,
            unit: '',
            rows: [
              ['Critical', almCounts.Critical],
              ['Major', almCounts.Major],
              ['Minor', almCounts.Minor],
              ['Warning', almCounts.Warning]
            ]
          },
          phys: {
            title: 'Alarmed Physical Connections',
            go: 'pcon',
            total: allPhysTot,
            of: resources[2].total,
            unit: '',
            rows: mergeRows('phys')
          },
          conn: {
            title: 'Alarmed Connections',
            go: 'icon',
            total: allConnTot,
            of: resources[3].total,
            unit: '',
            rows: mergeRows('conn')
          },
          inf: {
            title: 'Alarmed Infrastructure',
            go: 'icon',
            total: allInfTot,
            of: resources[4].total,
            unit: '',
            rows: mergeRows('inf')
          },
          svc: {
            title: 'Alarmed Services',
            go: 'scon',
            total: allSvcTot,
            of: resources[5].total,
            unit: '',
            rows: mergeRows('svc')
          },
          hw: {
            title: 'Hardware Inventory',
            go: 'hwinv',
            total: hwTotal,
            of: null,
            unit: '개',
            rows: hwRows
          }
        }
      }
    };
  }

  /* --------------------------------------------------------------------------
     Alarm Korean Description Mapping (Prototype Alarm Catalog Only)
     - Maps known prototype condition/description pairs to Korean meaning.
     - Returns '–' (en-dash) for missing or unmapped alarms without guessing.
     -------------------------------------------------------------------------- */
  const ALARM_KO_DESC_RULES = [
    { cond: 'REPLUNITMISSMOD', descRe: /pluggable\s+module\s+missing/i, ko: '플러그형 모듈 미장착' },
    { cond: 'LOS', descRe: /protection\s+client\s+link\s+down/i, ko: '신호 손실 (보호 클라이언트 링크 다운)' },
    { cond: 'LOS', descRe: /client\s+port\s+down/i, ko: '신호 손실 (클라이언트 포트 다운)' },
    { cond: '', descRe: /client\s+optical\s+input\s+fail\s*\(los\)/i, ko: '클라이언트 광 입력 장애 (신호 손실)' },
    { cond: 'MOD-FAIL', descRe: /transponder\s+line\s+module\s+fault/i, ko: '트랜스폰더 라인 모듈 장애' },
    { cond: 'OPRH-TIDE', descRe: /oprh\s+tidemark\s+threshold\s+cross/i, ko: '광 수신 파워 상한 임계치 초과' },
    { cond: 'GAIN-TILT', descRe: /optical\s+amplifier\s+gain\s+tilt\s+exceeded/i, ko: '광 증폭기 이득 기울기 기준 초과' },
    { cond: 'SPAN-ATTN', descRe: /working\s+span\s+attenuation\s+high/i, ko: '주 경로 구간 광 손실 과다' },
    { cond: 'PREFEC-SD', descRe: /pre-?fec\s+signal\s+degrade/i, ko: 'Pre-FEC 신호 열화 임계치 근접' },
    { cond: 'PREFEC-DEG', descRe: /pre-?fec\s+signal\s+degrade/i, ko: 'Pre-FEC 신호 열화 임계치 근접' },
    { cond: 'OPRL-LOW', descRe: /optical\s+input\s+power\s+(low|degrade)/i, ko: '광 입력 파워 저하 경고' },
    { cond: 'OSNR-DEG', descRe: /osnr\s+margin\s+degrade/i, ko: 'OSNR 마진 저하 주의' },
    { cond: 'PWRADJREQ', descRe: /power\s+adjustment\s+required/i, ko: '광 파워 조정 필요' },
    { cond: 'SYNC-INFO', descRe: /snmp\s+trap\s+poll\s+latency/i, ko: 'SNMP Trap 수집 지연 알림' },
    { cond: 'TILT-OPT', descRe: /span\s+tilt\s+optimization\s+recommended/i, ko: '구간 기울기 최적화 권장' },
    { cond: 'MARGIN-LO', descRe: /optical\s+power\s+margin\s+below\s+target/i, ko: '광 파워 마진 기준 미달' },
    { cond: 'OPR-MARGIN', descRe: /optical\s+power\s+margin\s+caution/i, ko: '광 파워 마진 주의' }
  ];

  const ALARM_KO_BY_COND = {
    REPLUNITMISSMOD: '플러그형 모듈 미장착',
    LOS: '신호 손실',
    'MOD-FAIL': '트랜스폰더 라인 모듈 장애',
    'OPRH-TIDE': '광 수신 파워 상한 임계치 초과',
    'GAIN-TILT': '광 증폭기 이득 기울기 기준 초과',
    'SPAN-ATTN': '주 경로 구간 광 손실 과다',
    'PREFEC-SD': 'Pre-FEC 신호 열화 임계치 근접',
    'PREFEC-DEG': 'Pre-FEC 신호 열화 임계치 근접',
    'OPRL-LOW': '광 입력 파워 저하 경고',
    'OSNR-DEG': 'OSNR 마진 저하 주의',
    PWRADJREQ: '광 파워 조정 필요',
    'SYNC-INFO': 'SNMP Trap 수집 지연 알림',
    'TILT-OPT': '구간 기울기 최적화 권장',
    'MARGIN-LO': '광 파워 마진 기준 미달',
    'OPR-MARGIN': '광 파워 마진 주의'
  };

  function getAlarmKoDesc(alarm) {
    if (!alarm) return '–';
    const cond = String(alarm.cond || '').trim().toUpperCase();
    const desc = String(alarm.desc || '').trim();
    if (!cond && !desc) return '–';
    for (let i = 0; i < ALARM_KO_DESC_RULES.length; i++) {
      const r = ALARM_KO_DESC_RULES[i];
      if ((!r.cond || r.cond === cond) && r.descRe.test(desc)) {
        return r.ko;
      }
    }
    if (cond && ALARM_KO_BY_COND[cond]) {
      return ALARM_KO_BY_COND[cond];
    }
    return '–';
  }

  const ALL_AGGREGATE = buildAllAggregate();

  window.PSS_PROJECTS = {
    groups: GROUPS,
    list: PROJECTS,
    byId: BY_ID,
    countAlarmsBySeverity,
    getAlarmKoDesc,
    getGlobalAggregate() {
      return ALL_AGGREGATE;
    },
    getScopeData(projectId) {
      if (!projectId || !BY_ID[projectId]) return ALL_AGGREGATE;
      const p = BY_ID[projectId];
      return {
        isAll: false,
        project: p,
        topoNodes: p.topoNodes,
        topoSpans: p.topoSpans,
        osnrW: p.osnrW,
        osnrP: p.osnrP,
        headerAlarms: p.headerAlarms,
        dashboard: p.dashboard
      };
    }
  };
})();
