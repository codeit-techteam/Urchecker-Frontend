export type TranslationTree = {
  common: {
    back: string;
    cancel: string;
    save: string;
    loading: string;
    error: string;
  };
  profile: {
    signInTitle: string;
    mobilePlaceholder: string;
    sendCode: string;
    smsNote: string;
    speechSignIn: string;
    benefit1: string;
    benefit2: string;
    benefit3: string;
    guestNote: string;
    partnerPrompt: string;
    partnerCta: string;
    myBuildings: string;
    add: string;
    myJourney: string;
    of: string;
    menuBuildings: string;
    menuSettings: string;
    menuHelp: string;
    menuLogout: string;
    edit: string;
    logoutTitle: string;
    logoutBody: string;
    logoutConfirm: string;
  };
  settings: {
    title: string;
    language: string;
    english: string;
    hindi: string;
    notifications: string;
    requestUpdates: string;
    requestUpdatesSub: string;
    newChecks: string;
    newChecksSub: string;
    university: string;
    universitySub: string;
    whatsapp: string;
    lessonsData: string;
    captions: string;
    wifiOnly: string;
    wifiOnlySub: string;
    dataSaver: string;
    dataSaverSub: string;
    account: string;
    change: string;
    deleteAccount: string;
  };
  buildings: {
    title: string;
    buildingsCount: string;
    speech: string;
    onHome: string;
    showOnHome: string;
    changeStage: string;
    requests: string;
    addBuilding: string;
    addNote: string;
    checksLearned: string;
  };
  support: {
    title: string;
    search: string;
    commonQuestions: string;
    stillNeedHelp: string;
    ask: string;
    call: string;
    email: string;
    terms: string;
    privacy: string;
    noResults: string;
  };
  partner: {
    title: string;
    speech: string;
    sendInterest: string;
    successTitle: string;
    successBody: string;
  };
  auth: {
    otpTitle: string;
    enterCode: string;
    resend: string;
    resendIn: string;
    editNumber: string;
    verify: string;
    demoNote: string;
  };
};

export const en: TranslationTree = {
  common: {
    back: 'Back',
    cancel: 'Cancel',
    save: 'Save',
    loading: 'Loading…',
    error: 'Something went wrong',
  },
  profile: {
    signInTitle: 'Sign in with your mobile',
    mobilePlaceholder: 'Mobile number',
    sendCode: 'Send code →',
    smsNote: "We'll send a 6-digit code by SMS.",
    speechSignIn: 'Sign in to save your buildings and track your requests.',
    benefit1: 'Save your buildings and progress',
    benefit2: 'Track requests, quotes and reports',
    benefit3: 'Keep your University certificates',
    guestNote: 'No account needed to learn, ask Mr. Checker or read free guides.',
    partnerPrompt: 'Engineer, lab or testing agency?',
    partnerCta: 'Become a Checker partner',
    myBuildings: 'My buildings',
    add: '+ Add',
    myJourney: 'My journey',
    of: 'of',
    menuBuildings: 'My buildings',
    menuSettings: 'Settings and notifications',
    menuHelp: 'Help and support',
    menuLogout: 'Log out',
    edit: 'Edit',
    logoutTitle: 'Log out?',
    logoutBody: 'Are you sure you want to log out of your UrChecker account?',
    logoutConfirm: 'Log out',
  },
  settings: {
    title: 'Settings',
    language: 'Language',
    english: 'English',
    hindi: 'Hindi',
    notifications: 'Notifications',
    requestUpdates: 'Request and quote updates',
    requestUpdatesSub: 'Quote ready, visit booked, report ready',
    newChecks: 'New checks for my stage',
    newChecksSub: 'When a new episode fits your building',
    university: 'University',
    universitySub: 'New courses and free guides',
    whatsapp: 'WhatsApp updates',
    lessonsData: 'Lessons and data',
    captions: 'Captions always on',
    wifiOnly: 'Play videos on Wi-Fi only',
    wifiOnlySub: 'Uses pictures on mobile data',
    dataSaver: 'Data saver',
    dataSaverSub: 'Switch to pictures on slow internet',
    account: 'Account',
    change: 'Change',
    deleteAccount: 'Delete my account',
  },
  buildings: {
    title: 'My buildings',
    buildingsCount: 'buildings',
    speech: 'Home shows the checks for the building marked on home.',
    onHome: 'On home',
    showOnHome: 'Show on home',
    changeStage: 'Change stage',
    requests: 'Requests',
    addBuilding: '+ Add a building',
    addNote: 'Adding a building asks the same question as onboarding.',
    checksLearned: 'checks learned',
  },
  support: {
    title: 'Help and support',
    search: 'Search help',
    commonQuestions: 'Common questions',
    stillNeedHelp: 'Still need help?',
    ask: 'Ask Mr. Checker',
    call: 'Call us',
    email: 'Email us',
    terms: 'Terms of use',
    privacy: 'Privacy policy',
    noResults: 'No matching help topics. Try another search or contact support.',
  },
  partner: {
    title: 'Checker partner',
    speech: 'Want to join my team of checkers?',
    sendInterest: 'Send my interest →',
    successTitle: 'Interest received',
    successBody:
      'Thank you for your interest in becoming a Checker Partner. Our team will review your details and contact you.',
  },
  auth: {
    otpTitle: 'Verify your number',
    enterCode: 'Enter the 6-digit code',
    resend: 'Resend code',
    resendIn: 'Resend code in',
    editNumber: 'Edit number',
    verify: 'Verify →',
    demoNote: 'Development mock verification only — no SMS is sent. Live OTP is not configured yet.',
  },
};
