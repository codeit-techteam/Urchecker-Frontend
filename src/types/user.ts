export type UserProfile = {
  id: string;
  name: string;
  phone: string;
  countryCode: string;
  email?: string;
  avatarInitials?: string;
  language: 'en' | 'hi';
  createdAt: string;
};

export type NotificationSettings = {
  requestUpdates: boolean;
  newChecks: boolean;
  university: boolean;
  whatsappUpdates: boolean;
};

export type LessonSettings = {
  captionsAlwaysOn: boolean;
  wifiOnlyVideos: boolean;
  dataSaver: boolean;
};

export type AppSettings = {
  language: 'en' | 'hi';
  notifications: NotificationSettings;
  lessons: LessonSettings;
};
