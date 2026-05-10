import { Phone, Mail, Instagram, Facebook, MessageCircle } from 'lucide-react';
import { useSettingsStore } from '../store/settings.js';

export default function Footer() {
  const settings = useSettingsStore((s) => s.settings);
  if (!settings) return null;
  return (
    <footer className="mt-16 border-t border-ink/10 bg-white">
      <div className="max-w-7xl mx-auto px-4 py-8 grid sm:grid-cols-3 gap-6">
        <div>
          <div className="font-display text-xl font-bold text-secondary">{settings.serviceName}</div>
          <p className="text-sm text-ink/70 mt-2">{settings.tagline}</p>
        </div>
        <div>
          <div className="font-medium mb-2">Contact</div>
          {settings.contactPhone && (
            <a href={`tel:${settings.contactPhone}`} className="flex items-center gap-2 text-sm text-ink/80 hover:text-primary">
              <Phone size={14} /> {settings.contactPhone}
            </a>
          )}
          {settings.contactEmail && (
            <a href={`mailto:${settings.contactEmail}`} className="flex items-center gap-2 text-sm text-ink/80 hover:text-primary">
              <Mail size={14} /> {settings.contactEmail}
            </a>
          )}
        </div>
        <div>
          <div className="font-medium mb-2">Follow</div>
          <div className="flex items-center gap-3">
            {settings.socialLinks?.whatsapp && (
              <a href={settings.socialLinks.whatsapp} target="_blank" rel="noreferrer" className="hover:text-primary"><MessageCircle size={20} /></a>
            )}
            {settings.socialLinks?.instagram && (
              <a href={settings.socialLinks.instagram} target="_blank" rel="noreferrer" className="hover:text-primary"><Instagram size={20} /></a>
            )}
            {settings.socialLinks?.facebook && (
              <a href={settings.socialLinks.facebook} target="_blank" rel="noreferrer" className="hover:text-primary"><Facebook size={20} /></a>
            )}
          </div>
        </div>
      </div>
      <div className="text-center text-xs text-ink/50 py-3 border-t border-ink/10">
        © {new Date().getFullYear()} {settings.serviceName}. All rights reserved.
      </div>
    </footer>
  );
}
