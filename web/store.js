(function (window) {
  const STORAGE_KEY = 'sse_enterprise_store_v5';

  const RAW_CATALOG = [
    [1, 'Main Part', 'Burner Assemblies', 'Gas Burner Assembly'],
    [2, 'Main Part', 'Burner Assemblies', 'Oil Burner Assembly'],
    [3, 'Main Part', 'Burner Assemblies', 'Diesel Burner'],
    [4, 'Main Part', 'Burner Assemblies', 'LDO Burner'],
    [5, 'Main Part', 'Burner Assemblies', 'LAP Burner'],
    [6, 'Main Part', 'Burner Assemblies', 'Furnace Burner'],
    [7, 'Main Part', 'Burner Assemblies', 'Heavy-Duty Burner (4 ft)'],
    [8, 'Main Part', 'Burner Assemblies', 'Burner (5 ft)'],
    [9, 'Main Part', 'Burner Assemblies', 'Nozzle Line Burner'],
    [10, 'Main Part', 'Gas Train Core Units', 'Gas Multibloc'],
    [11, 'Main Part', 'Gas Train Core Units', 'Gas Pressure Regulator (11 WC / 0.5 PSI)'],
    [12, 'Main Part', 'Gas Train Core Units', 'Gas Pressure Regulator (15 PSI)'],
    [13, 'Main Part', 'Gas Train Core Units', 'Gas Pressure Regulator (20 PSI)'],
    [14, 'Main Part', 'Gas Train Core Units', 'Gas Pressure Regulator (1–5 kg / 11 WC)'],
    [15, 'Main Part', 'Gas Train Core Units', 'Gas Pressure Regulator (1–17 kg / 30–300 mbar)'],
    [16, 'Main Part', 'Gas Train Core Units', 'Gas Pressure Regulator (40 mm BSP)'],
    [17, 'Main Part', 'Gas Train Core Units', 'Gas Pressure Regulator (1" BSP)'],
    [18, 'Main Part', 'Gas Train Core Units', 'Gas Governor (3/4")'],
    [19, 'Main Part', 'Gas Train Core Units', 'Gas Governor (1")'],
    [20, 'Main Part', 'Gas Train Core Units', 'Gas Solenoid Valve'],
    [21, 'Main Part', 'Gas Train Core Units', 'Fast-Opening Flow-Regulating Gas Valve'],
    [22, 'Main Part', 'Oil / Fuel Core Units', 'Oil Burner Pump'],
    [23, 'Main Part', 'Oil / Fuel Core Units', 'Fuel Unit / Gear Pump (Internal & External)'],
    [24, 'Main Part', 'Control & Drive Core Units', 'Gas Burner Sequence Controller'],
    [25, 'Main Part', 'Control & Drive Core Units', 'Oil Burner Control Box'],
    [26, 'Main Part', 'Control & Drive Core Units', 'Ignition Transformer (230 V, 2x5 kV, Electronic, 560 mm)'],
    [27, 'Main Part', 'Control & Drive Core Units', 'Ignition Unit'],
    [28, 'Main Part', 'Control & Drive Core Units', 'Blower Motor (0.37 kW – 1.5 kW)'],
    [29, 'Main Part', 'Control & Drive Core Units', 'Damper Servo Motor / Actuator'],
    [30, 'Main Part', 'Control & Drive Core Units', 'Digital Temperature Controller / PID Controller / Indicator'],
    [31, 'Spare Part', 'Valves, Filters & Line Fittings', 'Solenoid Valve (1/4" 2/2 Way)'],
    [32, 'Spare Part', 'Valves, Filters & Line Fittings', 'Solenoid Coil'],
    [33, 'Spare Part', 'Valves, Filters & Line Fittings', 'Non-Return Valve (NRV)'],
    [34, 'Spare Part', 'Valves, Filters & Line Fittings', 'Needle Valve'],
    [35, 'Spare Part', 'Valves, Filters & Line Fittings', 'Ball Valve'],
    [36, 'Spare Part', 'Valves, Filters & Line Fittings', 'Gate Valve'],
    [37, 'Spare Part', 'Valves, Filters & Line Fittings', 'Gas Filter (1", 2", 25 mm, 6 bar, Cartridge Type)'],
    [38, 'Spare Part', 'Valves, Filters & Line Fittings', 'Oil Filter (2 Ltr / Cartridge / Screen)'],
    [39, 'Spare Part', 'Valves, Filters & Line Fittings', 'Gas Adapter (25.6 mm)'],
    [40, 'Spare Part', 'Valves, Filters & Line Fittings', 'Stainless Steel Gas Tube'],
    [41, 'Spare Part', 'Valves, Filters & Line Fittings', 'Flexible Fuel Pipe / Hose Assembly'],
    [42, 'Spare Part', 'Valves, Filters & Line Fittings', 'Diesel / Fuel Pipe'],
    [43, 'Spare Part', 'Valves, Filters & Line Fittings', 'Plug (1/4")'],
    [44, 'Spare Part', 'Nozzles, Seals & Mechanical Wear Parts', 'Oil Burner Nozzle (60° / 45°, 2.50–21.50 GPH)'],
    [45, 'Spare Part', 'Nozzles, Seals & Mechanical Wear Parts', 'Nozzle Holder'],
    [46, 'Spare Part', 'Nozzles, Seals & Mechanical Wear Parts', 'Nozzle Assembly'],
    [47, 'Spare Part', 'Nozzles, Seals & Mechanical Wear Parts', 'Oil Seal'],
    [48, 'Spare Part', 'Nozzles, Seals & Mechanical Wear Parts', 'Mechanical Seal'],
    [49, 'Spare Part', 'Nozzles, Seals & Mechanical Wear Parts', 'Coupling'],
    [50, 'Spare Part', 'Nozzles, Seals & Mechanical Wear Parts', 'LPG Washer'],
    [51, 'Spare Part', 'Nozzles, Seals & Mechanical Wear Parts', 'Diffuser Disk / Deflector / Diffuser Plate'],
    [52, 'Spare Part', 'Nozzles, Seals & Mechanical Wear Parts', 'Burner Fan Wheel (Impeller)'],
    [53, 'Spare Part', 'Ignition, Flame & Safety Spares', 'Ignition Electrode / Needle / Rod'],
    [54, 'Spare Part', 'Ignition, Flame & Safety Spares', 'Ignition Rod Guide'],
    [55, 'Spare Part', 'Ignition, Flame & Safety Spares', 'Silicon Ignition Cable (6 mm)'],
    [56, 'Spare Part', 'Ignition, Flame & Safety Spares', 'High-Tension (H.T.) Lead / Cable'],
    [57, 'Spare Part', 'Ignition, Flame & Safety Spares', 'Power Cable for Ignition Transformer'],
    [58, 'Spare Part', 'Ignition, Flame & Safety Spares', 'Flame Sensor / Photocell & Base'],
    [59, 'Spare Part', 'Ignition, Flame & Safety Spares', 'Gas Flame Probe / Sensor'],
    [60, 'Spare Part', 'Ignition, Flame & Safety Spares', 'Gas Pressure Switch'],
    [61, 'Spare Part', 'Ignition, Flame & Safety Spares', 'Air/Gas Differential Pressure Switch'],
    [62, 'Spare Part', 'Ignition, Flame & Safety Spares', 'Limit Switch'],
    [63, 'Spare Part', 'Ignition, Flame & Safety Spares', 'Microswitch'],
    [64, 'Spare Part', 'Ignition, Flame & Safety Spares', 'Pilot Light LED (22.5 mm Barrel Type)'],
    [65, 'Spare Part', 'Gauges, Temperature Sensors & Timers', 'Pressure Gauge (160 mbar / 1600 mmWC)'],
    [66, 'Spare Part', 'Gauges, Temperature Sensors & Timers', 'Gas Pressure Gauge for Oil/Diesel Burner'],
    [67, 'Spare Part', 'Gauges, Temperature Sensors & Timers', 'J-Type Thermocouple'],
    [68, 'Spare Part', 'Gauges, Temperature Sensors & Timers', 'K-Type Thermocouple'],
    [69, 'Spare Part', 'Gauges, Temperature Sensors & Timers', 'PT-100 / RTD Temperature Sensor & Probe'],
    [70, 'Spare Part', 'Gauges, Temperature Sensors & Timers', 'Thermocouple Wire (7/36, Fe/K)'],
    [71, 'Spare Part', 'Gauges, Temperature Sensors & Timers', 'Compensating Wire & RTD Cable (3-Core, Teflon/SS)'],
    [72, 'Spare Part', 'Gauges, Temperature Sensors & Timers', 'On/Off Delay Timer (0–60 sec / Multispan)']
  ];

  const CATEGORY_META = {
    'Burner Assemblies': {
      image: 'assets/hero_combustion.jpg',
      accent: 'blue',
      bay: 'Bay A',
      basePrice: 64000,
      supplier: 'SS Precision Works',
      desc: 'Industrial burner assembly engineered for reliable thermal output and clean combustion.'
    },
    'Gas Train Core Units': {
      image: 'assets/card_gas_burner.jpg',
      accent: 'blue',
      bay: 'Bay B',
      basePrice: 14500,
      supplier: 'Dungs / Giuliani OEM',
      desc: 'Precision gas train regulation, shutoff, and pressure control component.'
    },
    'Oil / Fuel Core Units': {
      image: 'assets/card_oil_burner.jpg',
      accent: 'amber',
      bay: 'Bay C',
      basePrice: 18500,
      supplier: 'Suntec / Danfoss OEM',
      desc: 'Heavy-duty fuel oil pumping and gear unit for consistent burner atomization.'
    },
    'Control & Drive Core Units': {
      image: 'assets/prod_controller.jpg',
      accent: 'blue',
      bay: 'Bay D',
      basePrice: 12800,
      supplier: 'Siemens / Brahma OEM',
      desc: 'Electronic sequence control, ignition, air-damper drive, and PID regulation unit.'
    },
    'Valves, Filters & Line Fittings': {
      image: 'assets/prod_dual_fuel.jpg',
      accent: 'blue',
      bay: 'Rack E',
      basePrice: 2400,
      supplier: 'SS Spares & Fittings',
      desc: 'Industrial-grade line valve, cartridge filtration, or high-pressure fuel/gas fitting.'
    },
    'Nozzles, Seals & Mechanical Wear Parts': {
      image: 'assets/card_oil_burner.jpg',
      accent: 'amber',
      bay: 'Rack F',
      basePrice: 1650,
      supplier: 'Danfoss / Steinen OEM',
      desc: 'Precision-machined spray nozzle, mechanical seal, coupling, or airflow wear part.'
    },
    'Ignition, Flame & Safety Spares': {
      image: 'assets/prod_controller.jpg',
      accent: 'amber',
      bay: 'Rack G',
      basePrice: 1950,
      supplier: 'Brahma / Cofi OEM',
      desc: 'High-tension ignition, flame detection, and safety interlock spare component.'
    },
    'Gauges, Temperature Sensors & Timers': {
      image: 'assets/card_spares.jpg',
      accent: 'blue',
      bay: 'Rack H',
      basePrice: 2200,
      supplier: 'Wika / Radix OEM',
      desc: 'Calibrated pressure gauge, thermocouple/RTD sensor, or industrial process timer.'
    }
  };

  const IMAGE_MAP = {
    1: 'assets/products/01_Gas_Burner_Assembly.png',
    2: 'assets/products/02_Oil_Burner_Assembly.png',
    3: 'assets/products/03_Diesel_Burner.png',
    4: 'assets/products/03_Diesel_Burner.png',
    5: 'assets/products/03_Diesel_Burner.png',
    6: 'assets/products/04_Heavy_Duty_Burner.png',
    7: 'assets/products/04_Heavy_Duty_Burner.png',
    8: 'assets/products/04_Heavy_Duty_Burner.png',
    9: 'assets/products/04_Heavy_Duty_Burner.png',
    10: 'assets/products/05_Gas_Multibloc.png',
    11: 'assets/products/06_Gas_Pressure_Regulator.png',
    12: 'assets/products/06_Gas_Pressure_Regulator.png',
    13: 'assets/products/06_Gas_Pressure_Regulator.png',
    14: 'assets/products/06_Gas_Pressure_Regulator.png',
    15: 'assets/products/06_Gas_Pressure_Regulator.png',
    16: 'assets/products/06_Gas_Pressure_Regulator.png',
    17: 'assets/products/06_Gas_Pressure_Regulator.png',
    18: 'assets/products/07_Gas_Governor.png',
    19: 'assets/products/07_Gas_Governor.png',
    20: 'assets/products/08_Gas_Solenoid_Valve.png',
    21: 'assets/products/08_Gas_Solenoid_Valve.png',
    22: 'assets/products/09_Oil_Burner_Pump.png',
    23: 'assets/products/09_Oil_Burner_Pump.png',
    24: 'assets/products/11_Sequence_Controller.png',
    25: 'assets/products/11_Sequence_Controller.png',
    26: 'assets/products/12_Ignition_Transformer.png',
    27: 'assets/products/12_Ignition_Transformer.png',
    28: 'assets/products/10_Blower_Motor.png',
    29: 'assets/products/13_Damper_Servo_Motor.png',
    30: 'assets/products/14_Digital_Controller.png',
    31: 'assets/products/08_Gas_Solenoid_Valve.png',
    32: 'assets/products/25_Solenoid_Coil.png',
    33: 'assets/products/26_Non_Return_Valve.png',
    34: 'assets/products/27_Needle_Valve.png',
    35: 'assets/products/28_Ball_Valve.png',
    36: 'assets/products/28_Ball_Valve.png',
    37: 'assets/products/29_Gas_Filter.png',
    38: 'assets/products/30_Oil_Filter.png',
    39: 'assets/products/34_Flexible_Fuel_Hose.png',
    40: 'assets/products/34_Flexible_Fuel_Hose.png',
    41: 'assets/products/34_Flexible_Fuel_Hose.png',
    42: 'assets/products/34_Flexible_Fuel_Hose.png',
    43: 'assets/products/34_Flexible_Fuel_Hose.png',
    44: 'assets/products/15_Oil_Burner_Nozzle.png',
    45: 'assets/products/16_Nozzle_Holder.png',
    46: 'assets/products/16_Nozzle_Holder.png',
    47: 'assets/products/36_Oil_Seal.png',
    48: 'assets/products/35_Mechanical_Seal.png',
    49: 'assets/products/37_Flexible_Coupling.png',
    50: 'assets/products/36_Oil_Seal.png',
    51: 'assets/products/17_Diffuser_Disk.png',
    52: 'assets/products/18_Fan_Impeller.png',
    53: 'assets/products/19_Ignition_Electrode.png',
    54: 'assets/products/19_Ignition_Electrode.png',
    55: 'assets/products/20_Ignition_Cable.png',
    56: 'assets/products/20_Ignition_Cable.png',
    57: 'assets/products/20_Ignition_Cable.png',
    58: 'assets/products/21_Flame_Sensor.png',
    59: 'assets/products/22_Gas_Flame_Probe.png',
    60: 'assets/products/23_Gas_Pressure_Switch.png',
    61: 'assets/products/24_Air_Pressure_Switch.png',
    62: 'assets/products/38_Limit_Switch.png',
    63: 'assets/products/38_Limit_Switch.png',
    64: 'assets/products/40_Pilot_Light.png',
    65: 'assets/products/31_Pressure_Gauge.png',
    66: 'assets/products/31_Pressure_Gauge.png',
    67: 'assets/products/32_Thermocouple.png',
    68: 'assets/products/32_Thermocouple.png',
    69: 'assets/products/33_RTD_Temperature_Sensor.png',
    70: 'assets/products/32_Thermocouple.png',
    71: 'assets/products/32_Thermocouple.png',
    72: 'assets/products/39_Delay_Timer.png'
  };

  function buildDefaultProducts() {
    return RAW_CATALOG.map(([sno, partType, category, name]) => {
      const meta = CATEGORY_META[category] || CATEGORY_META['Burner Assemblies'];
      const sku = `SSE-${String(sno).padStart(3, '0')}`;
      // Deterministic realistic stock mix so some items show as Low Stock / Out of Stock
      const stock = sno % 19 === 0 ? 0 : sno % 9 === 0 ? 3 : 8 + (sno % 18);
      const minStock = partType === 'Main Part' ? 4 : 8;
      const price = meta.basePrice + ((sno % 5) * 450);
      const imgOverride = `${IMAGE_MAP[sno] || meta.image}?v=6`;

      return {
        id: `item-${sno}`,
        sno,
        sku,
        partType,
        category,
        badge: partType.toUpperCase(),
        accent: meta.accent,
        image: imgOverride,
        name,
        capacity: partType === 'Main Part' ? 'Industrial Grade' : 'OEM Replacement',
        price,
        stock,
        minStock,
        location: `${meta.bay}-${String(((sno - 1) % 12) + 1).padStart(2, '0')}`,
        supplier: meta.supplier,
        active: true,
        description: meta.desc,
        specs: [partType, category],
        updatedAt: '2026-12-29 16:00'
      };
    });
  }

  const DEFAULT_INQUIRIES = [
    {
      id: 'INQ-1001',
      source: 'Contact Form',
      name: 'Vikram Mehta',
      company: 'Apex Thermal Works',
      contact: '+91 98201 44120',
      topic: 'Gas Multibloc',
      message: 'Need 2 units of Gas Multibloc and Gas Pressure Regulator (15 PSI) for boiler line.',
      status: 'New',
      priority: 'High',
      assignedTo: 'Praveen Jaiswal',
      notes: '',
      createdAt: '2026-12-29 11:15'
    },
    {
      id: 'INQ-1002',
      source: 'Product Modal',
      name: 'Sandeep Kulkarni',
      company: 'Kulkarni Agro Foods',
      contact: 'sandeep@kulkarniagro.in',
      topic: 'Oil Burner Nozzle (60° / 45°, 2.50–21.50 GPH)',
      message: 'Please share bulk quote for 15 nozzles and Ignition Electrodes.',
      status: 'Quoted',
      priority: 'Normal',
      assignedTo: 'Diya Jaiswal',
      notes: 'Quotation #QT-442 sent via email.',
      createdAt: '2026-12-29 09:40'
    }
  ];

  const DEFAULT_SERVICE_LOGS = [
    {
      id: 'SRV-301',
      client: 'Bharat Forge Thermal Unit',
      burner: 'Gas Burner Assembly',
      serviceType: 'Flue Gas Tuning & Calibration',
      technician: 'Praveen Jaiswal',
      date: '2026-12-24',
      nextDue: '2027-03-24',
      status: 'Completed',
      notes: 'O2 tuned to 3.2%, CO < 45 ppm. Ignition electrodes cleaned.'
    },
    {
      id: 'SRV-302',
      client: 'Sunrise Textiles Dyeing',
      burner: 'LDO Burner',
      serviceType: 'Nozzle Replacement & Pre-Heater Check',
      technician: 'Field Team',
      date: '2026-12-29',
      nextDue: '2027-03-29',
      status: 'Scheduled',
      notes: 'Carry Oil Burner Nozzle and Flame Sensor / Photocell & Base.'
    }
  ];

  function nowTimestamp() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.inquiries)) {
          return parsed;
        }
      }
    } catch (_) {
      // Fallback
    }
    const initial = {
      products: buildDefaultProducts(),
      inquiries: JSON.parse(JSON.stringify(DEFAULT_INQUIRIES)),
      serviceLogs: JSON.parse(JSON.stringify(DEFAULT_SERVICE_LOGS)),
      nextInqNum: 1003,
      nextSrvNum: 303
    };
    saveState(initial);
    return initial;
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore
    }
  }

  window.SSEStore = {
    CATEGORIES: Object.keys(CATEGORY_META),

    getProducts(includeInactive = false) {
      const state = loadState();
      return includeInactive
        ? state.products
        : state.products.filter((p) => p.active !== false);
    },

    getRelatedParts(product) {
      const all = this.getProducts(false);
      if (!product) return [];

      const name = (product.name || '').toLowerCase();
      const cat = product.category || '';

      if (product.partType === 'Main Part') {
        // Map each Main Part category/type to its relevant Spare Parts / Sub-parts
        let targetCats = [];
        if (cat === 'Burner Assemblies') {
          if (name.includes('oil') || name.includes('diesel') || name.includes('ldo') || name.includes('lap')) {
            targetCats = ['Oil / Fuel Core Units', 'Nozzles, Seals & Mechanical Wear Parts', 'Valves, Filters & Line Fittings', 'Ignition, Flame & Safety Spares'];
          } else if (name.includes('gas')) {
            targetCats = ['Gas Train Core Units', 'Valves, Filters & Line Fittings', 'Ignition, Flame & Safety Spares', 'Nozzles, Seals & Mechanical Wear Parts'];
          } else {
            targetCats = ['Gas Train Core Units', 'Oil / Fuel Core Units', 'Control & Drive Core Units', 'Ignition, Flame & Safety Spares', 'Nozzles, Seals & Mechanical Wear Parts'];
          }
        } else if (cat === 'Gas Train Core Units') {
          targetCats = ['Valves, Filters & Line Fittings', 'Ignition, Flame & Safety Spares', 'Gauges, Temperature Sensors & Timers'];
        } else if (cat === 'Oil / Fuel Core Units') {
          targetCats = ['Nozzles, Seals & Mechanical Wear Parts', 'Valves, Filters & Line Fittings', 'Gauges, Temperature Sensors & Timers'];
        } else if (cat === 'Control & Drive Core Units') {
          targetCats = ['Ignition, Flame & Safety Spares', 'Gauges, Temperature Sensors & Timers'];
        }
        return all.filter((p) => p.id !== product.id && targetCats.includes(p.category)).slice(0, 12);
      }

      // If Spare Part, show compatible Main Part assemblies/units
      return all.filter((p) => p.partType === 'Main Part').slice(0, 8);
    },

    upsertProduct(product) {
      const state = loadState();
      const idx = state.products.findIndex((p) => p.id === product.id);
      const record = { ...product, updatedAt: nowTimestamp() };
      if (idx >= 0) {
        state.products[idx] = record;
      } else {
        state.products.unshift(record);
      }
      saveState(state);
      return record;
    },

    adjustStock(productId, delta) {
      const state = loadState();
      const item = state.products.find((p) => p.id === productId);
      if (!item) return null;
      item.stock = Math.max(0, Number(item.stock || 0) + delta);
      item.updatedAt = nowTimestamp();
      saveState(state);
      return item;
    },

    deleteProduct(productId) {
      const state = loadState();
      state.products = state.products.filter((p) => p.id !== productId);
      saveState(state);
    },

    getInquiries() {
      return loadState().inquiries;
    },

    addInquiry(payload) {
      const state = loadState();
      const num = state.nextInqNum || (1000 + state.inquiries.length + 1);
      state.nextInqNum = num + 1;
      const entry = {
        id: `INQ-${num}`,
        source: payload.source || 'Website',
        name: payload.name || 'Anonymous',
        company: payload.company || '—',
        contact: payload.contact || '—',
        topic: payload.topic || 'General Inquiry',
        message: payload.message || '',
        status: 'New',
        priority: 'Normal',
        assignedTo: 'Unassigned',
        notes: '',
        createdAt: nowTimestamp()
      };
      state.inquiries.unshift(entry);
      saveState(state);
      return entry;
    },

    updateInquiry(id, patch) {
      const state = loadState();
      const item = state.inquiries.find((i) => i.id === id);
      if (!item) return null;
      Object.assign(item, patch);
      saveState(state);
      return item;
    },

    deleteInquiry(id) {
      const state = loadState();
      state.inquiries = state.inquiries.filter((i) => i.id !== id);
      saveState(state);
    },

    getServiceLogs() {
      return loadState().serviceLogs || [];
    },

    addServiceLog(payload) {
      const state = loadState();
      const num = state.nextSrvNum || (300 + state.serviceLogs.length + 1);
      state.nextSrvNum = num + 1;
      const entry = {
        id: `SRV-${num}`,
        client: payload.client || '',
        burner: payload.burner || '',
        serviceType: payload.serviceType || '',
        technician: payload.technician || 'Field Team',
        date: payload.date || nowTimestamp().slice(0, 10),
        nextDue: payload.nextDue || '—',
        status: payload.status || 'Scheduled',
        notes: payload.notes || ''
      };
      state.serviceLogs.unshift(entry);
      saveState(state);
      return entry;
    },

    updateServiceLog(id, patch) {
      const state = loadState();
      const item = (state.serviceLogs || []).find((s) => s.id === id);
      if (!item) return null;
      Object.assign(item, patch);
      saveState(state);
      return item;
    },

    deleteServiceLog(id) {
      const state = loadState();
      state.serviceLogs = (state.serviceLogs || []).filter((s) => s.id !== id);
      saveState(state);
    },

    resetDefaults() {
      const fresh = {
        products: buildDefaultProducts(),
        inquiries: JSON.parse(JSON.stringify(DEFAULT_INQUIRIES)),
        serviceLogs: JSON.parse(JSON.stringify(DEFAULT_SERVICE_LOGS)),
        nextInqNum: 1003,
        nextSrvNum: 303
      };
      saveState(fresh);
      return fresh;
    }
  };
})(window);
