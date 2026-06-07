import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, CreditCard, Truck, ShieldCheck, RotateCcw } from 'lucide-react';
import { settings } from '@/data/seed';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Truck, title: 'Free Shipping', desc: 'On orders above ₹999' },
              { icon: RotateCcw, title: 'Easy Returns', desc: '30-day return policy' },
              { icon: ShieldCheck, title: 'Secure Payment', desc: '100% secure checkout' },
              { icon: CreditCard, title: 'Cash on Delivery', desc: 'Pay when you receive' },
            ].map((badge) => (
              <div key={badge.title} className="flex items-center gap-3">
                <div className="w-10 h-10 bg-pink-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <badge.icon size={20} className="text-pink-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{badge.title}</p>
                  <p className="text-xs text-gray-400">{badge.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-pink-400 to-pink-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">C</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Chunmun</h3>
                <p className="text-[10px] text-pink-400 tracking-widest -mt-0.5">FASHION</p>
              </div>
            </div>
            <p className="text-sm text-gray-400 mb-4">
              Premium kids clothing brand offering cute, comfortable, and stylish outfits for children aged 0-15 years.
            </p>
            <div className="flex gap-3">
              {[
                { icon: 'FB', href: settings.facebook, bg: 'hover:bg-blue-600' },
                { icon: 'IG', href: settings.instagram, bg: 'hover:bg-pink-600' },
                { icon: '𝕏', href: settings.twitter, bg: 'hover:bg-gray-600' },
                { icon: 'YT', href: settings.youtube, bg: 'hover:bg-red-600' },
              ].map((social) => (
                <a key={social.icon} href={social.href} target="_blank" rel="noopener noreferrer"
                  className={`w-9 h-9 bg-gray-800 rounded-lg flex items-center justify-center text-xs font-bold text-gray-400 hover:text-white ${social.bg} transition-colors`}>
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2.5">
              <li><Link to="/shop" className="text-sm text-gray-400 hover:text-pink-400 transition-colors">Shop All</Link></li>
              <li><Link to="/about" className="text-sm text-gray-400 hover:text-pink-400 transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="text-sm text-gray-400 hover:text-pink-400 transition-colors">Contact</Link></li>
              <li><Link to="/track-order" className="text-sm text-gray-400 hover:text-pink-400 transition-colors">Track Order</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Customer Service</h4>
            <ul className="space-y-2.5">
              <li><Link to="/privacy-policy" className="text-sm text-gray-400 hover:text-pink-400 transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="text-sm text-gray-400 hover:text-pink-400 transition-colors">Terms & Conditions</Link></li>
              <li><Link to="/refund-policy" className="text-sm text-gray-400 hover:text-pink-400 transition-colors">Refund Policy</Link></li>
              <li><Link to="/shipping-policy" className="text-sm text-gray-400 hover:text-pink-400 transition-colors">Shipping Policy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Contact Info</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="text-pink-400 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-gray-400">{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="text-pink-400 flex-shrink-0" />
                <span className="text-sm text-gray-400">{settings.contactPhone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="text-pink-400 flex-shrink-0" />
                <span className="text-sm text-gray-400">{settings.contactEmail}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500">&copy; {new Date().getFullYear()} Chunmun Fashion. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <span className="w-10 h-6 bg-blue-600 rounded" />
            <span className="w-10 h-6 bg-red-600 rounded" />
            <span className="w-10 h-6 bg-green-600 rounded" />
            <span className="w-10 h-6 bg-yellow-600 rounded" />
          </div>
        </div>
      </div>
    </footer>
  );
}
