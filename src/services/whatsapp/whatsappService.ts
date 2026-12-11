import { Linking, Platform } from 'react-native';
import { ENV } from '@/constants/config';

/**
 * WhatsApp sharing interface.
 * Uses deep links; full WhatsApp Business API belongs on the backend.
 */
export const whatsappService = {
  buildShareUrl(message: string, phone = ENV.whatsappNumber): string {
    const encoded = encodeURIComponent(message);
    return `https://wa.me/${phone}?text=${encoded}`;
  },

  async shareText(message: string, phone?: string): Promise<boolean> {
    const url = this.buildShareUrl(message, phone);
    const canOpen = await Linking.canOpenURL(url);
    if (!canOpen && Platform.OS !== 'web') {
      return false;
    }
    await Linking.openURL(url);
    return true;
  },

  async shareReport(reportTitle: string, reportSummary: string): Promise<boolean> {
    const message = `UrChecker Inspection Report\n\n${reportTitle}\n\n${reportSummary}\n\n— Checked by Mr. Checker`;
    return this.shareText(message);
  },
};
