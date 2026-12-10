import type {
  AnnouncementItem,
  CorridorSectionMeta,
  EventMetaConfig,
  FaqItem,
  FoodCoupon,
  HelpDeskContact,
  JudgeProfile,
  OrganisingMember,
  ParticipantTeam,
  PitchingSlot,
  TimelineEvent,
  VolunteerProfile,
} from '../types/portal';

// Exact 7-section sequence with assigned Avengers artwork
export const CORRIDOR_SECTIONS: CorridorSectionMeta[] = [
  {
    id: 'participant-details',
    index: '01',
    title: 'Team Details',
    shortTitle: 'Team Details',
    category: 'Identity & Dossier',
    summary: 'Finalist credentials, team roster, leader dossier, and project abstract.',
    image: '/assets/aistudio/image_fd38d14d.png',
    accentCue: 'Team Dossier',
  },
  {
    id: 'event-timeline',
    index: '02',
    title: 'Event Timeline',
    shortTitle: 'Timeline',
    category: '8-Hour Master Runsheet',
    summary: 'Complete chronological itinerary from registration through grand finale.',
    image: '/assets/aistudio/image_2373a698.png',
    accentCue: '8-Hour Schedule',
  },
  {
    id: 'assigned-volunteers',
    index: '03',
    title: 'Assigned Volunteer',
    shortTitle: 'Volunteer',
    category: 'Dedicated Team Liaison',
    summary: 'Your dedicated finalist coordinator, station desk, and direct contact protocol.',
    image: '/assets/aistudio/image_22c7354b.png',
    accentCue: 'Team Liaison',
  },
  {
    id: 'food-coupons',
    index: '04',
    title: 'Food Coupons',
    shortTitle: 'Food',
    category: 'Digital Hospitality Passes',
    summary: 'Individual QR-verified meal passes for every registered finalist member.',
    image: '/assets/cutouts/thor_upright.png',
    accentCue: 'QR Passes',
  },
  {
    id: 'judges-panel',
    index: '05',
    title: 'Judges Panel',
    shortTitle: 'Judges',
    category: 'Evaluation Jury',
    summary: 'Distinguished evaluation panel seats, domains, and institutional credentials.',
    image: '/assets/aistudio/image_d2d99cda.png',
    accentCue: 'Jury Directory',
  },
  {
    id: 'pitching-slots',
    index: '06',
    title: 'Pitching Details',
    shortTitle: 'Pitching',
    category: 'Stage Sequence & Queue',
    summary: 'Assigned stage time, reporting window, duration breakdown, and live queue.',
    image: '/assets/aistudio/image_6e0d9c9d.png',
    accentCue: 'Stage Queue',
  },
  {
    id: 'help-desk',
    index: '07',
    title: 'Help Desk',
    shortTitle: 'Help Desk',
    category: 'Operations & Support',
    summary: 'Total organising team contacts, coordination desks, wayfinding, and FAQs.',
    image: '/assets/cutouts/avengers_upright.png',
    accentCue: 'Venue Support',
  },
  {
    id: 'view-participants',
    index: '08',
    title: 'View Participants',
    shortTitle: 'Participants',
    category: 'All 30 Event Teams',
    summary: 'Explore all 30 IGNITE 2.0 finalist teams, colleges, problem statements, and individual team members.',
    image: '/assets/cutouts/view_participants_upright.png',
    accentCue: '30 Finalist Teams',
  },
];

export interface OrganiserPartner {
  id: string;
  name: string;
  subtitle: string;
  logoSrc: string;
  cardBg: string;
  accentHex: string;
  wall: 'left' | 'right';
  panelAspect: number; // plaque width / height natural proportion
  slotOffset: number;
}

// 7 Original Organisers spaced strictly periodically at exact midpoints (-0.5..5.5) between the 7 sections
// .ennovate is placed strictly at the end everywhere (tunnel & explored section footer)
export const ORGANISER_PARTNERS: OrganiserPartner[] = [
  {
    id: 'pesce-header',
    name: 'P.E.S. College of Engineering, Mandya',
    subtitle: "People's Education Trust (R.) · NIRF Rank Band 201–300",
    logoSrc: '/assets/cutouts/orig_pesce_header.png',
    cardBg: 'transparent',
    accentHex: '#D8A74A',
    wall: 'left',
    panelAspect: 4.4,
    slotOffset: -0.5,
  },
  {
    id: 'pesnext',
    name: 'PESNEXT',
    subtitle: 'Innovation & Incubation Centre',
    logoSrc: '/assets/cutouts/org_pesnext_clean.png',
    cardBg: 'transparent',
    accentHex: '#F59E0B',
    wall: 'right',
    panelAspect: 3.15,
    slotOffset: 0.5,
  },
  {
    id: 'inunity',
    name: 'inunity',
    subtitle: 'Innovation for Community',
    logoSrc: '/assets/cutouts/org_inunity_clean.png',
    cardBg: 'transparent',
    accentHex: '#D8A74A',
    wall: 'left',
    panelAspect: 3.35,
    slotOffset: 1.5,
  },
  {
    id: 'iic-pesce',
    name: 'IIC-PESCE',
    subtitle: "Institution's Innovation Council",
    logoSrc: '/assets/cutouts/org_iic_pesce_clean.png',
    cardBg: 'transparent',
    accentHex: '#FFFFFF',
    wall: 'right',
    panelAspect: 1.38,
    slotOffset: 2.5,
  },
  {
    id: 'nain',
    name: 'NAIN · Startup Karnataka',
    subtitle: 'New Age Incubation Network',
    logoSrc: '/assets/cutouts/org_nain_clean.png',
    cardBg: 'transparent',
    accentHex: '#F59E0B',
    wall: 'left',
    panelAspect: 1.4,
    slotOffset: 3.5,
  },
  {
    id: 'iiitb',
    name: 'IIIT Bangalore',
    subtitle: 'International Institute of Information Technology',
    logoSrc: '/assets/cutouts/org_iiitb_clean.png',
    cardBg: 'transparent',
    accentHex: '#D8A74A',
    wall: 'right',
    panelAspect: 2.65,
    slotOffset: 4.5,
  },
  {
    id: 'ennovate',
    name: '.ennovate',
    subtitle: 'Innovation Partner',
    logoSrc: '/assets/cutouts/org_ennovate_clean.png',
    cardBg: 'transparent',
    accentHex: '#D8A74A',
    wall: 'left',
    panelAspect: 3.2,
    slotOffset: 6.5,
  },
];

// Periodic 1:1 alternation: every gap between a section square and an organiser logo is identical across the endless loop
export const CORRIDOR_ORGANISERS: OrganiserPartner[] = ORGANISER_PARTNERS;

// Official IGNITE 2.0 event metadata from Participant Agenda PDF
export const DEFAULT_EVENT_CONFIG: EventMetaConfig = {
  eventName: 'IGNITE 2.0',
  subtitle: 'THE FINALIST EXPERIENCE',
  tagline: 'One Competition. Eight Hours. Endless Possibilities.',
  eventDateISO: '2026-12-14T09:00:00+05:30',
  eventDateDisplay: '14 December 2026 · 8:00 AM – 6:30 PM',
  venueDisplay: 'AICTE IDEA Lab, PESCE, Mandya',
  institutionName: 'P.E.S. College of Engineering, Mandya',
  departmentName: 'PESNEXT Innovation & Incubation Centre · IIC-PESCE',
  organizerEmail: 'pesnext@pesce.ac.in',
  organizerPhone: '+91 8232 220 043',
  totalFinalistTeams: 30,
};

export const SAMPLE_TEAMS: ParticipantTeam[] = [
  {
    profileKey: 'finalist-template-a',
    profileLabel: 'Finalist Slot #12 · IGNITE Vanguard',
    teamId: 'IGN2-FIN-012',
    registrationId: 'REG-2026-012-A',
    teamName: 'IGNITE Vanguard',
    college: 'P.E.S. College of Engineering, Mandya',
    department: 'CSE · ISE · ECE',
    track: 'Applied Systems & Innovation Track',
    registrationStatus: 'Confirmed Finalist',
    projectTitle: 'Autonomous Microgrid Fault Detection & Edge Load Balancer',
    projectAbstract:
      'Problem Statement: Campus and rural microgrids suffer unexpected voltage sags and delayed fault isolation during peak loads. IGNITE Vanguard builds a real-time edge sensor and predictive relay node that detects line anomalies under 40ms and balances distributed solar-battery loads automatically.',
    members: [
      {
        id: 'MEM-012-1',
        name: "Shalvian John D'Souza",
        department: 'Computer Science & Engineering',
        email: 'shalvian.dsouza@pesce.ac.in',
        phone: '+91 98451 20411',
        linkedin: 'https://www.linkedin.com/in/shalvian-john-dsouza',
        isLeader: true,
      },
      {
        id: 'MEM-012-2',
        name: 'Harshith Rao P',
        department: 'Computer Science & Engineering',
        email: 'harshith.rao@pesce.ac.in',
        phone: '+91 98452 31822',
        linkedin: 'https://www.linkedin.com/in/harshith-rao-p',
      },
      {
        id: 'MEM-012-3',
        name: 'Avinash',
        department: 'Information Science & Engineering',
        email: 'avinash.ise@pesce.ac.in',
        phone: '+91 98453 42933',
        linkedin: 'https://www.linkedin.com/in/avinash-pesce',
      },
      {
        id: 'MEM-012-4',
        name: 'Srikanth',
        department: 'Electronics & Communication Engineering',
        email: 'srikanth.ece@pesce.ac.in',
        phone: '+91 98454 53044',
        linkedin: 'https://www.linkedin.com/in/srikanth-pesce',
      },
    ],
    assignedPitchSlotId: 'SLOT-12',
    assignedVolunteerId: 'VOL-012',
  },
];

const DIRECTORY_TEAM_SEEDS: Array<{
  teamName: string;
  college: string;
  department: string;
  track: string;
  projectTitle: string;
  projectAbstract: string;
  members: Array<{ name: string; department: string }>;
}> = [
  {
    teamName: 'AstraGrid Dynamics',
    college: 'P.E.S. College of Engineering, Mandya',
    department: 'CSE · ECE',
    track: 'Applied Systems & Innovation Track',
    projectTitle: 'Campus Solar Telemetry & Automated Load Routing Node',
    projectAbstract: 'Edge controller balancing solar array output across laboratory blocks during grid fluctuations.',
    members: [
      { name: 'Rohan Kulkarni', department: 'Computer Science & Engineering' },
      { name: 'Meghana S.', department: 'Electronics & Communication Engineering' },
      { name: 'Nikhil Gowda', department: 'Computer Science & Engineering' },
      { name: 'Tanvi Rao', department: 'Electronics & Communication Engineering' },
    ],
  },
  {
    teamName: 'krishiSense AI',
    college: 'SJCE · JSS Science & Technology University, Mysuru',
    department: 'AI&ML · CSE',
    track: 'AgriTech & Rural Innovation',
    projectTitle: 'Soil Micronutrient Optical Scanner for Sugarcane Belts',
    projectAbstract: 'Low-cost handheld optical spectrometer predicting NPK balance offline for Mandya farmers.',
    members: [
      { name: 'Darshan Hegde', department: 'Artificial Intelligence & Machine Learning' },
      { name: 'Anjali Deshmukh', department: 'Computer Science & Engineering' },
      { name: 'Prithvi Shetty', department: 'Artificial Intelligence & Machine Learning' },
      { name: 'Kavya Nair', department: 'Information Science & Engineering' },
    ],
  },
  {
    teamName: 'MedBridge Autonomous',
    college: 'IIIT Bangalore',
    department: 'CSE · Data Science',
    track: 'Healthcare & Assistive Systems',
    projectTitle: 'Cold-Chain Vaccine Vial Anomaly & Tamper Tracker',
    projectAbstract: 'NFC + BLE thermal logger verifying rural clinic vaccine integrity along transit corridors.',
    members: [
      { name: 'Siddharth Menon', department: 'Computer Science & Engineering' },
      { name: 'Aishwarya Iyer', department: 'Data Science & AI' },
      { name: 'Varun Krishnan', department: 'Computer Science & Engineering' },
      { name: 'Riya Chatterjee', department: 'Electronics & Embedded Systems' },
    ],
  },
  {
    teamName: 'JalRakshak Tech',
    college: 'P.E.S. College of Engineering, Mandya',
    department: 'Civil · CSE',
    track: 'Clean Water & Civic Sustainability',
    projectTitle: 'Smart Canal Gate Flow Telemetry & Silt Early Warning',
    projectAbstract: 'Ultrasonic sluice-gate sensor network optimizing irrigation release timing across branch canals.',
    members: [
      { name: 'Abhishek H. S.', department: 'Civil Engineering' },
      { name: 'Pooja M. Patil', department: 'Computer Science & Engineering' },
      { name: 'Manoj Kumar R.', department: 'Civil Engineering' },
      { name: 'Divya Shree', department: 'Information Science & Engineering' },
    ],
  },
  {
    teamName: 'VoltMesh Collective',
    college: 'RV College of Engineering, Bengaluru',
    department: 'EEE · ECE',
    track: 'Mobility & Energy Infrastructure',
    projectTitle: 'Regenerative Two-Wheeler Swappable Pack Balancer',
    projectAbstract: 'Active cell-equalization BMS extending fleet battery lifecycle by 28% under fast swaps.',
    members: [
      { name: 'Kiran Deshpande', department: 'Electrical & Electronics Engineering' },
      { name: 'Sneha Joshi', department: 'Electronics & Communication Engineering' },
      { name: 'Akash Varma', department: 'Electrical & Electronics Engineering' },
      { name: 'Nandini Rao', department: 'Mechanical Engineering' },
    ],
  },
  {
    teamName: 'VaniSetu Labs',
    college: 'BMS College of Engineering, Bengaluru',
    department: 'CSE · AI&DS',
    track: 'Accessible Digital Public Goods',
    projectTitle: 'Real-Time Kannada Sign Language Bi-Directional Translator',
    projectAbstract: 'Edge vision model translating regional sign gestures into clear Kannada and English voice output.',
    members: [
      { name: 'aditya Subramanian', department: 'Computer Science & Engineering' },
      { name: 'Shreya Kulkarni', department: 'Artificial Intelligence & Data Science' },
      { name: 'Nitin Prabhu', department: 'Computer Science & Engineering' },
      { name: 'sahana Shetty', department: 'Information Science & Engineering' },
    ],
  },
  {
    teamName: 'AeroPulse Robotics',
    college: 'NITK Surathkal',
    department: 'Mechanical · ECE',
    track: 'Hardware & Autonomous Infrastructure',
    projectTitle: 'Autonomous Bridge Pier Crack Mapping Hexacopter',
    projectAbstract: 'GPS-denied LiDAR inspection drone generating millimeter-level concrete fracture heatmaps.',
    members: [
      { name: 'Arjun Nayak', department: 'Mechanical Engineering' },
      { name: 'Priyanka Shenoy', department: 'Electronics & Communication Engineering' },
      { name: 'Rishabh Pai', department: 'Mechanical Engineering' },
      { name: 'Tejaswi Kamath', department: 'Computer Science & Engineering' },
    ],
  },
  {
    teamName: 'TerraSense Systems',
    college: 'PES University, Bengaluru',
    department: 'ECE · CSE',
    track: 'Climate & Disaster Resilience',
    projectTitle: 'Western Ghats Slope Moisture & Landslide Mesh Buoy',
    projectAbstract: 'LoRaWAN subsurface piezometer array issuing 6-hour advance alerts during monsoon saturation.',
    members: [
      { name: 'Vikramaditya Joshi', department: 'Electronics & Communication Engineering' },
      { name: 'Ananya Murthy', department: 'Computer Science & Engineering' },
      { name: 'Samarth Kashyap', department: 'Electronics & Communication Engineering' },
      { name: 'Ishita Bhat', department: 'Computer Science & Engineering' },
    ],
  },
  {
    teamName: 'CivicMesh Robotics',
    college: 'MS Ramaiah Institute of Technology, Bengaluru',
    department: 'ISE · Robotics',
    track: 'Urban Civic Automation',
    projectTitle: 'Manhole Toxic Gas Scouting & Pipe Inspection Crawler',
    projectAbstract: 'Tethered waterproof rover replacing manual chamber entry with live H2S/CH4 telemetry.',
    members: [
      { name: 'Tarun Gowda', department: 'Robotics & Automation' },
      { name: 'Bhavana K.', department: 'Information Science & Engineering' },
      { name: 'Suhas Bhat', department: 'Mechanical Engineering' },
      { name: 'Keerthana Prasad', department: 'Computer Science & Engineering' },
    ],
  },
  {
    teamName: 'NeuralGrid Labs',
    college: 'National Institute of Engineering, Mysuru',
    department: 'CSE · AI&ML',
    track: 'Applied Systems & Innovation Track',
    projectTitle: 'Zero-Latency Industrial Bearing Acoustic Fault Classifier',
    projectAbstract: 'MCU-resident tinyML acoustic detector catching CNC spindle wear days before breakdown.',
    members: [
      { name: 'Chethan Raj', department: 'Computer Science & Engineering' },
      { name: 'Vaishnavi Deshmukh', department: 'Artificial Intelligence & Machine Learning' },
      { name: 'raghavendra S.', department: 'Computer Science & Engineering' },
      { name: 'Pallavi Kulkarni', department: 'Electronics & Communication Engineering' },
    ],
  },
  {
    teamName: 'AgroPulse Systems',
    college: 'P.E.S. College of Engineering, Mandya',
    department: 'ISE · ECE',
    track: 'AgriTech & Rural Innovation',
    projectTitle: 'Solar Drip Valve Automation via Crop Evapotranspiration',
    projectAbstract: 'Automated solenoid manifold scheduling drip irrigation cycles from ambient humidity & leaf temp.',
    members: [
      { name: 'Chandan Kumar', department: 'Information Science & Engineering' },
      { name: 'Spoorthi N.', department: 'Electronics & Communication Engineering' },
      { name: 'Naveen Gowda', department: 'Information Science & Engineering' },
      { name: 'Apeksha M.', department: 'Computer Science & Engineering' },
    ],
  },
  {
    teamName: 'VayuSense IoT',
    college: 'Dayananda Sagar College of Engineering, Bengaluru',
    department: 'ECE · AI&DS',
    track: 'Environmental & Smart Campus',
    projectTitle: 'Hyperlocal Particulate & VOC Exhaust Plume Locator',
    projectAbstract: 'Mobile transit-mounted air node mapping dynamic pollution corridors around industrial zones.',
    members: [
      { name: 'Karthik Rao', department: 'Electronics & Communication Engineering' },
      { name: 'Meenakshi Sundaram', department: 'Artificial Intelligence & Data Science' },
      { name: 'Pranav Sharma', department: 'Electronics & Communication Engineering' },
      { name: 'Nivedita Shetty', department: 'Computer Science & Engineering' },
    ],
  },
  {
    teamName: 'PulseGuard BioTech',
    college: 'Siddaganga Institute of Technology, Tumakuru',
    department: 'Biotech · ECE',
    track: 'Healthcare & Assistive Systems',
    projectTitle: 'Wearable Night-Shift Seizure & Fall Acoustic Patch',
    projectAbstract: 'Ultra-low-power accelerometer & PPG patch alerting caregivers cleanly without cloud dependency.',
    members: [
      { name: 'Sanjay Hebbar', department: 'Biotechnology' },
      { name: 'harshitha K.', department: 'Electronics & Communication Engineering' },
      { name: 'Gagan Kumar', department: 'Computer Science & Engineering' },
      { name: 'Lavanya Murthy', department: 'Biotechnology' },
    ],
  },
  {
    teamName: 'Dhvani Acoustics',
    college: 'MIT Manipal',
    department: 'ECE · CSE',
    track: 'Wildlife & Forest Conservation',
    projectTitle: 'ElephasTrack Perimeter Acoustic Corridor Alert System',
    projectAbstract: 'Edge infrasound array along forest borders notifying villagers before wild elephant crop entry.',
    members: [
      { name: 'Samarth Hegde', department: 'Electronics & Communication Engineering' },
      { name: 'Anusha Pai', department: 'Computer Science & Engineering' },
      { name: 'Devansh Kapoor', department: 'Information Technology' },
      { name: 'Roshni Menon', department: 'Electronics & Communication Engineering' },
    ],
  },
  {
    teamName: 'RailSafe Sentinel',
    college: 'KLE Technological University, Hubballi',
    department: 'Mechanical · ECE',
    track: 'Transport & Public Safety',
    projectTitle: 'Unmanned Level-Crossing Optical Thermal Obstruction Relay',
    projectAbstract: 'Dual-spectrum radar-camera node broadcasting long-range braking alerts to approaching locos.',
    members: [
      { name: 'Vinayak Patil', department: 'Mechanical Engineering' },
      { name: 'Arundhati Kulkarni', department: 'Electronics & Communication Engineering' },
      { name: 'Omkar Desai', department: 'Computer Science & Engineering' },
      { name: 'Shruti Angadi', department: 'Automation & Robotics' },
    ],
  },
  {
    teamName: 'Prajna Vision',
    college: 'P.E.S. College of Engineering, Mandya',
    department: 'CSE · AI&ML',
    track: 'Assistive Wearable Tech',
    projectTitle: 'Haptic Obstacle Navigation Eyewear for Visually Impaired',
    projectAbstract: 'Stereoscopic depth glasses translating curbs, stairs, and signage into directional vibration cues.',
    members: [
      { name: 'Yashaswini R.', department: 'Computer Science & Engineering' },
      { name: 'Sagar Gowda B.', department: 'Artificial Intelligence & Machine Learning' },
      { name: 'Kushal M.', department: 'Computer Science & Engineering' },
      { name: 'Niharika P.', department: 'Information Science & Engineering' },
    ],
  },
  {
    teamName: 'GraminPay Mesh',
    college: 'NMAM Institute of Technology, Nitte',
    department: 'CSE · ISE',
    track: 'FinTech & Offline Inclusion',
    projectTitle: 'Bluetooth-Mesh Offline UPI Micro-Settlement Ledger',
    projectAbstract: 'Store-and-forward signed cryptographic voucher syncing seamlessly when mobile backhaul returns.',
    members: [
      { name: 'Shashank Alva', department: 'Computer Science & Engineering' },
      { name: 'Neha Shetty', department: 'Information Science & Engineering' },
      { name: 'Prajwal Acharya', department: 'Computer Science & Engineering' },
      { name: 'Diya Kamath', department: 'Computer Science & Engineering' },
    ],
  },
  {
    teamName: 'SuryaCold Logistics',
    college: 'Malnad College of Engineering, Hassan',
    department: 'Mechanical · EEE',
    track: 'AgriTech & Rural Innovation',
    projectTitle: 'Phase-Change Thermal Crate for Smallholder Dairy Routes',
    projectAbstract: 'Zero-compressor PCM insulated milk-can liner maintaining 4°C across 14-hour rural transit.',
    members: [
      { name: 'Deepak Raj P.', department: 'Mechanical Engineering' },
      { name: 'Kavitha B. S.', department: 'Electrical & Electronics Engineering' },
      { name: 'Pavan Kumar H.', department: 'Mechanical Engineering' },
      { name: 'Sinchana G.', department: 'Electronics & Communication Engineering' },
    ],
  },
  {
    teamName: 'NirmaanTwin',
    college: 'BMS Institute of Technology, Bengaluru',
    department: 'Civil · CSE',
    track: 'Smart Infrastructure & Twin',
    projectTitle: 'Real-Time Concrete Curing Hydration Strength Estimator',
    projectAbstract: 'Embedded slab thermistor telemetry forecasting formwork removal readiness via maturity curves.',
    members: [
      { name: 'Vivek Joshi', department: 'Civil Engineering' },
      { name: 'Swathi Narayan', department: 'Computer Science & Engineering' },
      { name: 'Rakesh M.', department: 'Civil Engineering' },
      { name: 'Chaitra S.', department: 'Information Science & Engineering' },
    ],
  },
  {
    teamName: 'BhoomiScan',
    college: 'Vidyavardhaka College of Engineering, Mysuru',
    department: 'AI&ML · CSE',
    track: 'AgriTech & Rural Innovation',
    projectTitle: 'Paddy Blast Foliar Disease Offline Mobile Classifier',
    projectAbstract: 'Quantized vision assistant diagnosing early leaf blast lesions offline in rural Kannada dialects.',
    members: [
      { name: 'Nithin Bharadwaj', department: 'Artificial Intelligence & Machine Learning' },
      { name: 'Sahitya Urs', department: 'Computer Science & Engineering' },
      { name: 'Likith Gowda', department: 'Artificial Intelligence & Machine Learning' },
      { name: 'Manasa R.', department: 'Computer Science & Engineering' },
    ],
  },
  {
    teamName: 'KaveriFlow AI',
    college: 'P.E.S. College of Engineering, Mandya',
    department: 'CSE · Civil',
    track: 'Clean Water & Civic Sustainability',
    projectTitle: 'Municipal Pump Cavitation & Pipe Burst Acoustic Pinpointer',
    projectAbstract: 'Dual-node pressure-transient analyzer localizing underground supply leaks within 15 meters.',
    members: [
      { name: 'Preetham K.', department: 'Computer Science & Engineering' },
      { name: 'Chaithanya S.', department: 'Civil Engineering' },
      { name: 'Bharath M. N.', department: 'Computer Science & Engineering' },
      { name: 'Rakshitha V.', department: 'Information Science & Engineering' },
    ],
  },
  {
    teamName: 'SafeMine Node',
    college: 'RNS Institute of Technology, Bengaluru',
    department: 'ECE · EEE',
    track: 'Industrial Safety & Hardware',
    projectTitle: 'Sub-Surface LoRa Helmet CO & Vibration Distress Beacon',
    projectAbstract: 'Mesh-hopping hard-hat telemetry pinpointing trapped quarry workers inside RF-shielded shafts.',
    members: [
      { name: 'Gautham Krishna', department: 'Electronics & Communication Engineering' },
      { name: 'Anitha Rao', department: 'Electrical & Electronics Engineering' },
      { name: 'Srujan K. S.', department: 'Electronics & Communication Engineering' },
      { name: 'Varsha Hegde', department: 'Computer Science & Engineering' },
    ],
  },
  {
    teamName: 'SwachhSort Edge',
    college: 'Nitte Meenakshi Institute of Technology, Bengaluru',
    department: 'AI&DS · Mechanical',
    track: 'Circular Waste & Sustainability',
    projectTitle: 'Near-Infrared Multi-Layer Plastic Polymer Chute Sorter',
    projectAbstract: 'Air-jet conveyor diverter separating PET, HDPE, and PP flakes with 94% purity at speed.',
    members: [
      { name: 'Hrishikesh Verma', department: 'Artificial Intelligence & Data Science' },
      { name: 'Medha Bhat', department: 'Mechanical Engineering' },
      { name: 'Chirag Shetty', department: 'Robotics & Artificial Intelligence' },
      { name: 'Nidhi Kulkarni', department: 'Computer Science & Engineering' },
    ],
  },
  {
    teamName: 'KavachNet Cyber',
    college: 'JSS Academy of Technical Education, Bengaluru',
    department: 'CSE · Cyber Security',
    track: 'Security & Resilient Systems',
    projectTitle: 'CAN-Bus Intrusion Firewall for Electric Commercial Fleets',
    projectAbstract: 'Deterministic frame-timing guard blocking spoofed brake/throttle injections on EV buses.',
    members: [
      { name: 'Pratik Deshmukh', department: 'Computer Science & Cyber Security' },
      { name: 'Aishwarya R.', department: 'Computer Science & Engineering' },
      { name: 'Tejas K.', department: 'Information Science & Engineering' },
      { name: 'Monika Jain', department: 'Computer Science & Engineering' },
    ],
  },
  {
    teamName: 'PranaVent Hardware',
    college: 'Bapuji Institute of Engineering & Technology, Davanagere',
    department: 'Biomedical · ECE',
    track: 'Healthcare & Assistive Systems',
    projectTitle: 'Battery-Backed Portable CPAP Humidifier Controller',
    projectAbstract: 'Closed-loop airflow pressure stabilizer designed for rural primary health ambulances.',
    members: [
      { name: 'Sharanabasava G.', department: 'Biomedical Engineering' },
      { name: 'Kaveri Patil', department: 'Electronics & Communication Engineering' },
      { name: 'Mallikarjun S.', department: 'Electronics & Communication Engineering' },
      { name: 'Soumya H.', department: 'Computer Science & Engineering' },
    ],
  },
  {
    teamName: 'ShaktiTrack Lab',
    college: 'Sri Sairam College of Engineering, Bengaluru',
    department: 'EEE · CSE',
    track: 'Energy & Rural Grid',
    projectTitle: 'Distribution Transformer Oil Moisture & Thermal Predictor',
    projectAbstract: 'Clip-on acoustic & thermal probe forecasting winding insulation failure 72 hours ahead.',
    members: [
      { name: 'Mohith Reddy', department: 'Electrical & Electronics Engineering' },
      { name: 'Deepthi Sharma', department: 'Computer Science & Engineering' },
      { name: 'Harish Babu', department: 'Electrical & Electronics Engineering' },
      { name: 'kalyani V.', department: 'Information Science & Engineering' },
    ],
  },
  {
    teamName: 'DrishtiOCR Hub',
    college: 'Sahyadri College of Engineering, Mangaluru',
    department: 'CSE · AI&ML',
    track: 'Digital Heritage & GovTech',
    projectTitle: 'Degraded Handwritten Land-Record Normalization Pipeline',
    projectAbstract: 'Vision-transformer denoiser indexing archival Kannada revenue ledgers cleanly for search.',
    members: [
      { name: 'Dhanush Rai', department: 'Computer Science & Engineering' },
      { name: 'Prathiksha Shetty', department: 'Artificial Intelligence & Machine Learning' },
      { name: 'Nihal K.', department: 'Computer Science & Engineering' },
      { name: 'Ankitha Alva', department: 'Information Science & Engineering' },
    ],
  },
  {
    teamName: 'MatsyaGuard',
    college: 'St Joseph Engineering College, Mangaluru',
    department: 'ECE · CSE',
    track: 'Aquaculture & Coastal Tech',
    projectTitle: 'Solar Dissolved-Oxygen Paddlewheel Regulator for Ponds',
    projectAbstract: 'Auto-aeration buoy cutting diesel aerator fuel cost by 60% via real-time DO thresholds.',
    members: [
      { name: 'Joel Fernandes', department: 'Electronics & Communication Engineering' },
      { name: 'Christel Dsouza', department: 'Computer Science & Engineering' },
      { name: 'Riyan Pinto', department: 'Electrical & Electronics Engineering' },
      { name: 'Ashley Lobo', department: 'Computer Science & Engineering' },
    ],
  },
  {
    teamName: 'NavikAR Studio',
    college: 'Atria Institute of Technology, Bengaluru',
    department: 'ISE · CSE',
    track: 'EdTech & Spatial Simulation',
    projectTitle: 'Low-Cost WebXR Lathe & CNC Lathe Safety Trainer',
    projectAbstract: 'Browser-first interactive machine calibration lab eliminating tooling crashes for ITI trainees.',
    members: [
      { name: 'Pranav Kashyap', department: 'Information Science & Engineering' },
      { name: 'Amrutha V.', department: 'Computer Science & Engineering' },
      { name: 'Surya Prakash', department: 'Mechanical Engineering' },
      { name: 'Srusti Rao', department: 'Information Science & Engineering' },
    ],
  },
];

export const ALL_EVENT_TEAMS: ParticipantTeam[] = (() => {
  const slugify = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

  const teams: ParticipantTeam[] = [];
  let seedCursor = 0;

  for (let num = 1; num <= 30; num += 1) {
    if (num === 12) {
      teams.push(SAMPLE_TEAMS[0]);
      continue;
    }

    const seed = DIRECTORY_TEAM_SEEDS[seedCursor];
    seedCursor += 1;
    const padded = String(num).padStart(3, '0');
    const domain = seed.college.toLowerCase().includes('iiit')
      ? 'iiitb.ac.in'
      : seed.college.toLowerCase().includes('mandya')
        ? 'pesce.ac.in'
        : 'ignite-finalist.edu.in';

    teams.push({
      profileKey: `finalist-team-${padded}`,
      profileLabel: `Finalist Slot #${num} · ${seed.teamName}`,
      teamId: `IGN2-FIN-${padded}`,
      registrationId: `REG-2026-${padded}`,
      teamName: seed.teamName,
      college: seed.college,
      department: seed.department,
      track: seed.track,
      registrationStatus: num % 7 === 0 ? 'Check-In Required' : 'Confirmed Finalist',
      projectTitle: seed.projectTitle,
      projectAbstract: seed.projectAbstract,
      members: seed.members.map((m, idx) => {
        const cleanName = m.name
          .trim()
          .replace(/^[a-z]/, (c) => c.toUpperCase());
        const handle = slugify(cleanName);
        return {
          id: `MEM-${padded}-${idx + 1}`,
          name: cleanName,
          department: m.department,
          email: `${handle}.${num}@${domain}`,
          phone: `+91 98${String(400 + num).slice(-3)} ${String(11000 + num * 137 + idx * 91).slice(-5)}`,
          linkedin: `https://www.linkedin.com/in/${handle}-${num}`,
          isLeader: idx === 0,
        };
      }),
      assignedPitchSlotId: `SLOT-${padded}`,
      assignedVolunteerId: 'VOL-012',
    });
  }

  return teams;
})();

// Exact 16-session chronological agenda from IGNITE 2.0 Participant Agenda PDF
export const DEFAULT_TIMELINE: TimelineEvent[] = [
  {
    id: 'tl-01',
    phaseNumber: '01',
    timeLabel: '8:00 – 9:00 AM',
    relativeWindow: 'STAGE 01',
    duration: '60 min',
    title: 'Registration and check-in',
    category: 'Registration',
    venue: 'AICTE IDEA Lab, PESCE, Mandya',
    description:
      'Finalist team check-in, college ID verification, kit collection, and workstation setup inside the AICTE IDEA Lab before the 9:00 AM inauguration.',
    highlights: [
      'Carry your college ID card for mandatory check-in',
      'Arrive early with your working prototype ready',
    ],
  },
  {
    id: 'tl-02',
    phaseNumber: '02',
    timeLabel: '9:00 – 10:00 AM',
    relativeWindow: 'STAGE 02',
    duration: '60 min',
    title: 'Inauguration',
    category: 'Ceremony',
    venue: 'PESCE Auditorium & AICTE IDEA Lab',
    description:
      'Official IGNITE 2.0 inauguration ceremony with PESCE leadership, partner representatives, evaluation rubric briefing, and the 8-hour finale kick-off.',
    highlights: [
      'Official launch of the 8-hour Doomsday sprint clock',
      'Jury & mentor introductions',
    ],
  },
  {
    id: 'tl-03',
    phaseNumber: '03',
    timeLabel: '10:00 – 11:30 AM',
    relativeWindow: 'STAGE 03',
    duration: '90 min',
    title: 'Mentoring Round 1',
    category: 'Competition',
    venue: 'AICTE IDEA Lab — Finalist Bays',
    description:
      'First structured mentoring checkpoint where industry and academic mentors inspect your working prototype and share actionable technical feedback.',
    highlights: [
      'Demonstrate live prototype architecture & validation',
      'Refine problem-solution alignment ahead of pitching',
    ],
  },
  {
    id: 'tl-04',
    phaseNumber: '04',
    timeLabel: '10:30 AM',
    relativeWindow: 'STAGE 04',
    duration: 'Refreshments',
    title: 'Snacks',
    category: 'Break',
    venue: 'Hospitality Counter — IDEA Lab Foyer',
    description:
      'Morning refreshments served during the mentoring block to keep teams energized without interrupting prototyping momentum.',
    highlights: ['Morning refreshments served at the IDEA Lab Foyer'],
  },
  {
    id: 'tl-05',
    phaseNumber: '05',
    timeLabel: '11:30 – 11:45 AM',
    relativeWindow: 'STAGE 05',
    duration: '15 min',
    title: 'Surprise activity',
    category: 'Ceremony',
    venue: 'AICTE IDEA Lab Arena',
    description:
      'A high-energy surprise engagement session designed by the IGNITE 2.0 organizing crew to recharge finalist teams mid-morning.',
    highlights: ['Interactive arena challenge with spot engagement'],
  },
  {
    id: 'tl-06',
    phaseNumber: '06',
    timeLabel: '11:45 AM – 12:00 PM',
    relativeWindow: 'STAGE 06',
    duration: '15 min',
    title: 'Build time: work on your project',
    category: 'Technical',
    venue: 'AICTE IDEA Lab — Team Workstations',
    description:
      'Focused sprint interval to incorporate Mentoring Round 1 feedback directly into your hardware or software prototype.',
    highlights: ['Prioritize core demo stability and edge-case fixes'],
  },
  {
    id: 'tl-07',
    phaseNumber: '07',
    timeLabel: '12:00 – 12:30 PM',
    relativeWindow: 'STAGE 07',
    duration: '30 min',
    title: 'Presentation Briefing',
    category: 'Technical',
    venue: 'AICTE IDEA Lab Main Floor',
    description:
      'Official briefing on final evaluation pitching structure, timing signals, AV display connectivity, and slide deck submission guidelines.',
    highlights: [
      'Review stage pitching protocol & Q&A format',
      'Confirm HDMI / USB-C display compatibility',
    ],
  },
  {
    id: 'tl-08',
    phaseNumber: '08',
    timeLabel: '12:30 – 12:45 PM',
    relativeWindow: 'STAGE 08',
    duration: '15 min',
    title: 'Build time: work on your project',
    category: 'Technical',
    venue: 'AICTE IDEA Lab — Team Workstations',
    description:
      'Pre-lunch engineering wrap-up to checkpoint code, hardware connections, and presentation slides before heading to lunch.',
    highlights: ['Save prototype state & backup pitch deck'],
  },
  {
    id: 'tl-09',
    phaseNumber: '09',
    timeLabel: '12:45 – 1:30 PM',
    relativeWindow: 'STAGE 09',
    duration: '45 min',
    title: 'Lunch break',
    category: 'Break',
    venue: 'PESCE Hospitality Dining Hall',
    description:
      'Structured finalist lunch break with digital QR food coupon scanning at the hospitality counter.',
    highlights: [
      'Scan individual QR meal passes from Food Coupons',
      'Return promptly by 1:30 PM for afternoon build sprint',
    ],
  },
  {
    id: 'tl-10',
    phaseNumber: '10',
    timeLabel: '1:30 – 1:45 PM',
    relativeWindow: 'STAGE 10',
    duration: '15 min',
    title: 'Build time: work on your project',
    category: 'Technical',
    venue: 'AICTE IDEA Lab — Team Workstations',
    description:
      'Post-lunch technical sprint to power up systems, verify live telemetry/APIs, and rehearse demonstration workflows.',
    highlights: ['Test end-to-end prototype flow under live conditions'],
  },
  {
    id: 'tl-11',
    phaseNumber: '11',
    timeLabel: '1:45 – 2:15 PM',
    relativeWindow: 'STAGE 11',
    duration: '30 min',
    title: 'Surprise activity',
    category: 'Ceremony',
    venue: 'AICTE IDEA Lab Arena',
    description:
      'Second surprise Doomsday arena session bringing all finalist cohorts together ahead of the decisive afternoon mentoring and evaluation rounds.',
    highlights: ['Team morale boost & community showcase'],
  },
  {
    id: 'tl-12',
    phaseNumber: '12',
    timeLabel: '2:15 – 2:30 PM',
    relativeWindow: 'STAGE 12',
    duration: '15 min',
    title: 'Build time: work on your project',
    category: 'Technical',
    venue: 'AICTE IDEA Lab — Team Workstations',
    description:
      'Rapid polish window to ready prototypes and pitch decks for Mentoring Round 2 review.',
    highlights: ['Final dry-run of pitch narrative & demo'],
  },
  {
    id: 'tl-13',
    phaseNumber: '13',
    timeLabel: '2:30 – 3:30 PM',
    relativeWindow: 'STAGE 13',
    duration: '60 min',
    title: 'Mentoring Round 2',
    category: 'Competition',
    venue: 'AICTE IDEA Lab — Finalist Bays',
    description:
      'Pre-evaluation checkpoint with mentors to lock down demonstration readiness, stress-test Q&A answers, and polish final pitch delivery.',
    highlights: [
      'Confirm working prototype readiness for jury review',
      'Tighten value proposition & technical defense',
    ],
  },
  {
    id: 'tl-14',
    phaseNumber: '14',
    timeLabel: '3:30 PM',
    relativeWindow: 'STAGE 14',
    duration: 'Refreshments',
    title: 'Snacks',
    category: 'Break',
    venue: 'Hospitality Counter — IDEA Lab Foyer',
    description:
      'Afternoon snacks & high-tea service as teams transition into the Final Evaluation pitching sequence.',
    highlights: ['Afternoon refreshments & high-tea served at the IDEA Lab Foyer'],
  },
  {
    id: 'tl-15',
    phaseNumber: '15',
    timeLabel: '3:30 – 5:30 PM',
    relativeWindow: 'STAGE 15',
    duration: '120 min',
    title: 'Final evaluation',
    category: 'Competition',
    venue: 'AICTE IDEA Lab & Evaluation Stages',
    description:
      'Decisive jury evaluation and final stage pitching across all finalist teams before the IGNITE 2.0 Judges Panel.',
    highlights: [
      'Live working prototype demo & formal jury Q&A',
      'Report to your assigned pitching slot 15 minutes early',
    ],
  },
  {
    id: 'tl-16',
    phaseNumber: '16',
    timeLabel: '5:45 – 6:30 PM',
    relativeWindow: 'STAGE 16',
    duration: '45 min',
    title: 'Valedictory and prize distribution',
    category: 'Finale',
    venue: 'Main Auditorium, PESCE, Mandya',
    description:
      'Grand finale valedictory ceremony celebrating the IGNITE 2.0 winners, special recognitions, certificate distribution, and closing address.',
    highlights: [
      'Official announcement of IGNITE 2.0 champions',
      'Trophy, prize, and finalist certificate presentation',
    ],
  },
];

export function buildCouponsForTeam(team: ParticipantTeam): FoodCoupon[] {
  // Strictly Lunch Food Coupons only — 4 passes total (one per team member)
  return team.members.slice(0, 4).map((member, mIdx) => {
    const code = `IGN2-${team.teamId.slice(-3)}-M${mIdx + 1}-LNC`;
    return {
      id: `${member.id}-LNC`,
      couponCode: code,
      participantId: member.id,
      participantName: member.name,
      teamId: team.teamId,
      teamName: team.teamName,
      mealCategory: 'Finalist Lunch',
      availabilityWindow: '12:45 PM – 1:30 PM',
      counterLocation: 'PESCE Hospitality Dining Hall',
      dietaryNote: 'Lunch coupon valid for one registered member',
      dietType: mIdx % 2 === 0 ? 'Veg' : 'Non-Veg',
      status: 'Available',
    };
  });
}

export function buildPitchingQueueForTeam(team: ParticipantTeam): PitchingSlot[] {
  const baseSeq = 12;

  return [
    {
      id: `SLOT-${baseSeq - 2}`,
      sequenceNumber: baseSeq - 2,
      slotCode: `P-${String(baseSeq - 2).padStart(2, '0')}`,
      teamLabel: 'NeuralGrid Labs',
      teamId: `IGN2-FIN-${String(baseSeq - 2).padStart(3, '0')}`,
      reportingTime: '3:50 PM',
      presentationDuration: '5 min',
      qaDuration: '3 min',
      venue: 'AICTE IDEA Lab — Stage Alpha',
      stageWing: 'Stage Left Holding Wing',
      status: 'Previous',
    },
    {
      id: `SLOT-${baseSeq - 1}`,
      sequenceNumber: baseSeq - 1,
      slotCode: `P-${String(baseSeq - 1).padStart(2, '0')}`,
      teamLabel: 'AgroPulse Systems',
      teamId: `IGN2-FIN-${String(baseSeq - 1).padStart(3, '0')}`,
      reportingTime: '4:00 PM',
      presentationDuration: '5 min',
      qaDuration: '3 min',
      venue: 'AICTE IDEA Lab — Stage Alpha',
      stageWing: 'Stage Left Holding Wing',
      status: 'Previous',
    },
    {
      id: team.assignedPitchSlotId,
      sequenceNumber: baseSeq,
      slotCode: `P-${String(baseSeq).padStart(2, '0')}`,
      teamLabel: team.teamName,
      teamId: team.teamId,
      reportingTime: '4:10 PM',
      presentationDuration: '5 min',
      qaDuration: '3 min',
      venue: 'AICTE IDEA Lab — Stage Alpha',
      stageWing: 'Stage Left Holding Wing (Report 15 min prior)',
      status: 'Assigned',
    },
    {
      id: `SLOT-${baseSeq + 1}`,
      sequenceNumber: baseSeq + 1,
      slotCode: `P-${String(baseSeq + 1).padStart(2, '0')}`,
      teamLabel: 'CivicMesh Robotics',
      teamId: `IGN2-FIN-${String(baseSeq + 1).padStart(3, '0')}`,
      reportingTime: '4:20 PM',
      presentationDuration: '5 min',
      qaDuration: '3 min',
      venue: 'AICTE IDEA Lab — Stage Alpha',
      stageWing: 'Stage Left Holding Wing',
      status: 'Upcoming',
    },
    {
      id: `SLOT-${baseSeq + 2}`,
      sequenceNumber: baseSeq + 2,
      slotCode: `P-${String(baseSeq + 2).padStart(2, '0')}`,
      teamLabel: 'VayuSense IoT',
      teamId: `IGN2-FIN-${String(baseSeq + 2).padStart(3, '0')}`,
      reportingTime: '4:30 PM',
      presentationDuration: '5 min',
      qaDuration: '3 min',
      venue: 'AICTE IDEA Lab — Stage Alpha',
      stageWing: 'Stage Left Holding Wing',
      status: 'Upcoming',
    },
  ];
}

export const JUDGES_PANEL: JudgeProfile[] = [
  {
    id: 'judge-01',
    seatCode: 'JURY 01',
    name: 'Amulya',
    designation: 'Senior Systems Architect & Jury Chair',
    department: 'Computer Science & Engineering',
    college: 'P.E.S. College of Engineering, Mandya',
    phone: '+91 98801 44210',
    email: 'amulya.jury@pesce.ac.in',
    linkedin: 'https://www.linkedin.com/in/amulya-pesce',
  },
  {
    id: 'judge-02',
    seatCode: 'JURY 02',
    name: 'Deekshitha',
    designation: 'Product Strategy Lead & Jury Member',
    department: 'Information Science & Engineering',
    college: 'IIIT Bangalore',
    phone: '+91 99002 55120',
    email: 'deekshitha.jury@iiitb.ac.in',
    linkedin: 'https://www.linkedin.com/in/deekshitha-iiitb',
  },
  {
    id: 'judge-03',
    seatCode: 'JURY 03',
    name: 'Deeksha',
    designation: 'Assistant Professor & Incubation Mentor',
    department: 'Artificial Intelligence & Machine Learning',
    college: 'P.E.S. College of Engineering, Mandya',
    phone: '+91 97412 66340',
    email: 'deeksha.jury@pesce.ac.in',
    linkedin: 'https://www.linkedin.com/in/deeksha-pesce',
  },
];

export const ORGANISING_TEAM: OrganisingMember[] = [
  {
    id: 'org-01',
    name: 'Dr. Ramesh K.',
    role: 'Faculty Coordinator · PESNEXT & IIC-PESCE',
    group: 'Faculty',
    category: 'Event Coordination',
    department: 'Computer Science & Engineering',
    college: 'P.E.S. College of Engineering, Mandya',
    phone: '+91 98440 11201',
    email: 'ramesh.coordinator@pesce.ac.in',
    linkedin: 'https://www.linkedin.com/in/ramesh-pesce',
    location: 'AICTE IDEA Lab — Central Command Desk',
  },
  {
    id: 'org-08',
    name: 'Prof. Deepika S.',
    role: 'Faculty Advisor · Incubation & Jury Liaison',
    group: 'Faculty',
    category: 'Event Coordination',
    department: 'Information Science & Engineering',
    college: 'P.E.S. College of Engineering, Mandya',
    phone: '+91 98441 22308',
    email: 'deepika.faculty@pesce.ac.in',
    linkedin: 'https://www.linkedin.com/in/deepika-pesce',
    location: 'AICTE IDEA Lab — Jury Holding Lounge',
  },
  {
    id: 'org-02',
    name: 'Karthik Gowda M.',
    role: 'Student Convenor · IGNITE 2.0 Lead',
    group: 'Organising Team',
    category: 'Event Coordination',
    department: 'Computer Science & Engineering',
    college: 'P.E.S. College of Engineering, Mandya',
    phone: '+91 99012 33402',
    email: 'karthik.lead@pesce.ac.in',
    linkedin: 'https://www.linkedin.com/in/karthik-gowda-pesce',
    location: 'AICTE IDEA Lab — Main Floor Desk',
  },
  {
    id: 'org-03',
    name: 'Neha Sharma',
    role: 'Technical, AV & Network Operations Lead',
    group: 'Organising Team',
    category: 'Technical Operations',
    department: 'Information Science & Engineering',
    college: 'P.E.S. College of Engineering, Mandya',
    phone: '+91 98862 44503',
    email: 'neha.tech@pesce.ac.in',
    linkedin: 'https://www.linkedin.com/in/neha-sharma-pesce',
    location: 'Stage Alpha Console · Bay 01',
  },
  {
    id: 'org-04',
    name: 'Pranav Kulkarni',
    role: 'Registration & Finalist Check-In Lead',
    group: 'Organising Team',
    category: 'Registration Desk',
    department: 'Electronics & Communication Engineering',
    college: 'P.E.S. College of Engineering, Mandya',
    phone: '+91 97391 55604',
    email: 'pranav.reg@pesce.ac.in',
    linkedin: 'https://www.linkedin.com/in/pranav-kulkarni-pesce',
    location: 'Ground Floor Entrance · Counter A',
  },
  {
    id: 'org-05',
    name: 'Ananya Bhat',
    role: 'Hospitality & Food Coupon Coordinator',
    group: 'Organising Team',
    category: 'Hospitality & Meals',
    department: 'Artificial Intelligence & Data Science',
    college: 'P.E.S. College of Engineering, Mandya',
    phone: '+91 96114 66705',
    email: 'ananya.hospitality@pesce.ac.in',
    linkedin: 'https://www.linkedin.com/in/ananya-bhat-pesce',
    location: 'PESCE Hospitality Dining Hall · Counter 1',
  },
  {
    id: 'org-06',
    name: 'Sulaiman',
    role: 'Floor Operations & Team Volunteer Lead',
    group: 'Volunteer',
    category: 'Volunteers & Stage',
    department: 'Computer Science & Engineering',
    college: 'P.E.S. College of Engineering, Mandya',
    phone: '+91 98455 77102',
    email: 'sulaiman.vol@pesce.ac.in',
    linkedin: 'https://www.linkedin.com/in/sulaiman-pesce',
    location: 'AICTE IDEA Lab — Zone B Pod',
  },
  {
    id: 'org-09',
    name: 'Sanjana Rao',
    role: 'Stage & Finalist Logistics Volunteer',
    group: 'Volunteer',
    category: 'Volunteers & Stage',
    department: 'Electronics & Communication Engineering',
    college: 'P.E.S. College of Engineering, Mandya',
    phone: '+91 97401 88209',
    email: 'sanjana.vol@pesce.ac.in',
    linkedin: 'https://www.linkedin.com/in/sanjana-rao-pesce',
    location: 'Stage Alpha Holding Wing',
  },
  {
    id: 'org-07',
    name: 'Dr. Mohan Kumar',
    role: 'Campus Medical & Emergency Officer',
    group: 'Faculty',
    category: 'Emergency & Safety',
    department: 'Campus Health & Safety Wing',
    college: 'P.E.S. College of Engineering, Mandya',
    phone: '+91 8232 220 911',
    email: 'safety@pesce.ac.in',
    linkedin: 'https://www.linkedin.com/company/pesce-mandya',
    location: 'North Corridor — First Aid Room 102',
    priority: true,
  },
];

export const HELP_DESK_CONTACTS: HelpDeskContact[] = [
  {
    id: 'hd-01',
    category: 'Event Coordination',
    deskTitle: 'Central Command & Coordination Desk',
    contactLabel: 'Dr. Ramesh K. · Karthik Gowda M.',
    phone: '+91 99012 33402',
    email: 'pesnext@pesce.ac.in',
    location: 'AICTE IDEA Lab — Central Desk',
    availability: '8:00 AM – 6:30 PM',
  },
  {
    id: 'hd-02',
    category: 'Technical Assistance',
    deskTitle: 'AV, Stage Display & Network Support',
    contactLabel: 'Neha Sharma',
    phone: '+91 98862 44503',
    email: 'neha.tech@pesce.ac.in',
    location: 'Stage Alpha Console · Bay 01',
    availability: 'Check-In through Valedictory',
  },
  {
    id: 'hd-03',
    category: 'Emergency Assistance',
    deskTitle: 'Campus Medical & Emergency Response',
    contactLabel: 'Dr. Mohan Kumar',
    phone: '+91 8232 220 911',
    email: 'safety@pesce.ac.in',
    location: 'North Corridor — First Aid Room 102',
    availability: 'Immediate Priority Response',
    priority: true,
  },
];

export const HELP_DESK_FAQS: FaqItem[] = [
  {
    id: 'faq-01',
    category: 'Pitching & AV',
    question: 'What display connectors and presentation formats are supported on the main stage?',
    answer:
      'Stage Alpha and Beta provide standard HDMI and USB-C adapters alongside a dedicated presentation laptop. Upload a backup PDF/PPTX copy during the Technical Calibration window (Phase 03) so transitions stay seamless.',
  },
  {
    id: 'faq-02',
    category: 'Food Coupons',
    question: 'Can one teammate redeem food coupons for the entire group?',
    answer:
      'Each registered finalist receives individual QR-coded meal passes tied to their participant ID. Volunteers scan each participant QR code at the hospitality counter during the active meal window.',
  },
  {
    id: 'faq-03',
    category: 'Registration',
    question: 'What should we do if a registered team member is running late or requires badge re-issue?',
    answer:
      'Report immediately to the Finalist Credentials Desk at Counter A with your Team Registration ID and the team leader present. Late check-ins must be logged before the Inauguration concludes.',
  },
  {
    id: 'faq-04',
    category: 'Technical Support',
    question: 'Are dedicated power strips and wired Ethernet available for hardware prototypes?',
    answer:
      'Every finalist bay is equipped with a grounded power strip. Teams requiring dedicated Ethernet or higher wattage should notify their Assigned Volunteer during Phase 01 check-in.',
  },
  {
    id: 'faq-05',
    category: 'Pitching Queue',
    question: 'What happens if our team misses the 15-minute pre-pitching holding wing call?',
    answer:
      'Contact your Assigned Volunteer or the Stage Left coordinator immediately. Late reporting may result in queue reassignment to the end of the block subject to Jury Chair approval.',
  },
];

export const VOLUNTEERS_BY_ID: Record<string, VolunteerProfile> = {
  'VOL-012': {
    id: 'VOL-012',
    volunteerId: 'IGN2-VOL-012',
    name: 'Sulaiman',
    assignedTeamId: 'IGN2-FIN-012',
    assignedTeamName: 'IGNITE Vanguard',
    college: 'P.E.S. College of Engineering, Mandya',
    department: 'Computer Science & Engineering',
    contactPhone: '+91 98455 77102',
    contactEmail: 'sulaiman.vol@pesce.ac.in',
    linkedin: 'https://www.linkedin.com/in/sulaiman-pesce',
    stationLocation: 'AICTE IDEA Lab — Zone B Pod',
  },
};

export const DEFAULT_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'ann-01',
    title: 'Mandatory Check-In & College ID Verification (8:00 – 9:00 AM)',
    category: 'Instructions',
    timestamp: '14 DEC 2026 · 08:00 AM',
    priority: 'Pinned',
    author: 'IGNITE 2.0 Organizing Committee',
    body: 'All finalist teams must check in at AICTE IDEA Lab, PESCE, Mandya between 8:00 AM and 9:00 AM. Carry your valid college ID card to receive team kits and workstation access.',
    actionNote: 'Registration closes promptly at 9:00 AM ahead of the Inauguration.',
  },
  {
    id: 'ann-02',
    title: 'Arrive With a Working Prototype Ready for Mentoring Round 1',
    category: 'Instructions',
    timestamp: '14 DEC 2026 · PRE-EVENT',
    priority: 'Pinned',
    author: 'PESNEXT Technical Committee',
    body: 'Finalist teams are required to arrive with a functional working prototype. Mentoring Round 1 begins immediately after Inauguration at 10:00 AM inside the AICTE IDEA Lab.',
    actionNote: 'Bring necessary chargers, adapters, and backup presentation decks.',
  },
  {
    id: 'ann-03',
    title: 'Final Evaluation & Valedictory Schedule Confirmed',
    category: 'Pitching',
    timestamp: '14 DEC 2026 · 03:30 PM',
    priority: 'Update',
    author: 'Stage Operations Desk',
    body: 'Final Evaluation runs from 3:30 PM to 5:30 PM following Mentoring Round 2 and afternoon snacks, concluding with the Valedictory and Prize Distribution from 5:45 PM to 6:30 PM.',
    actionNote: 'Check the Event Timeline & Pitching Details sections for full slot pacing.',
  },
  {
    id: 'ann-04',
    title: 'Digital Lunch Coupons Active (12:45 – 1:30 PM)',
    category: 'Reminder',
    timestamp: '14 DEC 2026 · HOSPITALITY',
    priority: 'Notice',
    author: 'Hospitality & Logistics Cell',
    body: 'Individual digital lunch passes are active for each registered team member (4 coupons per team). Present your QR pass inside the Food Coupons section at the PESCE Dining Hall.',
  },
];
