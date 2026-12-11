import { Alert, Linking, Platform } from 'react-native';
import { APP_CONFIG, ENV } from '@/constants/config';
import { whatsappService } from '@/services/whatsapp/whatsappService';

export type SupportConfiguration = {
  phoneConfigured: boolean;
  whatsappConfigured: boolean;
  supportPhone?: string;
  supportPhoneDisplay?: string;
  whatsappNumber?: string;
  supportEmail?: string;
};

function looksLikePlaceholder(value: string | undefined): boolean {
  if (!value) return true;
  const digits = value.replace(/\D/g, '');
  // Treat all-9s demo numbers as configured for development demos,
  // but still require a non-empty value.
  return digits.length < 10;
}

export const contactService = {
  getSupportConfiguration(): SupportConfiguration {
    const phone = ENV.supportPhone || APP_CONFIG.supportPhone;
    const whatsapp = ENV.whatsappNumber || APP_CONFIG.whatsappNumber;
    return {
      phoneConfigured: !looksLikePlaceholder(phone),
      whatsappConfigured: !looksLikePlaceholder(whatsapp),
      supportPhone: phone,
      supportPhoneDisplay: APP_CONFIG.supportPhoneDisplay,
      whatsappNumber: whatsapp,
      supportEmail: APP_CONFIG.supportEmail,
    };
  },

  async callSupport(): Promise<{ ok: boolean; reason?: string }> {
    const config = this.getSupportConfiguration();
    if (!config.supportPhone || looksLikePlaceholder(config.supportPhone)) {
      Alert.alert(
        'Call unavailable',
        'Official support number is not configured yet. Please try WhatsApp or book a callback.',
      );
      return { ok: false, reason: 'missing_phone' };
    }
    const tel = `tel:${config.supportPhone.replace(/\s/g, '')}`;
    try {
      const can = await Linking.canOpenURL(tel);
      if (!can && Platform.OS === 'web') {
        Alert.alert('Call unavailable', 'Phone dialer is not available on this device.');
        return { ok: false, reason: 'unsupported' };
      }
      await Linking.openURL(tel);
      return { ok: true };
    } catch {
      Alert.alert('Call unavailable', 'Could not open the phone dialer.');
      return { ok: false, reason: 'open_failed' };
    }
  },

  async openWhatsApp(
    prefill = 'Hi UrChecker team, I need help with a building check.',
  ): Promise<{ ok: boolean; reason?: string }> {
    const config = this.getSupportConfiguration();
    if (!config.whatsappNumber || looksLikePlaceholder(config.whatsappNumber)) {
      Alert.alert(
        'WhatsApp unavailable',
        'Official WhatsApp support is not configured yet. Please call us or book a callback.',
      );
      return { ok: false, reason: 'missing_whatsapp' };
    }
    try {
      const ok = await whatsappService.shareText(prefill, config.whatsappNumber);
      if (!ok) {
        Alert.alert('WhatsApp unavailable', 'Could not open WhatsApp on this device.');
        return { ok: false, reason: 'open_failed' };
      }
      return { ok: true };
    } catch {
      Alert.alert('WhatsApp unavailable', 'Could not open WhatsApp on this device.');
      return { ok: false, reason: 'open_failed' };
    }
  },
};
