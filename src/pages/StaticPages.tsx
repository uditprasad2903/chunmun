import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle } from 'lucide-react';
import { settings } from '@/data/seed';
import { toast } from 'sonner';

export function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-6 text-center">About Chunmun Fashion</h1>
      <div className="prose prose-lg max-w-none text-gray-600">
        <p className="text-xl leading-relaxed mb-6">
          Chunmun Fashion is a premium kids clothing brand dedicated to dressing children aged 0-15 years in the most adorable, comfortable, and stylish outfits. Founded with a vision to bring joy to every child's wardrobe, we combine quality craftsmanship with playful designs.
        </p>
        <div className="grid md:grid-cols-3 gap-6 my-12">
          {[
            { title: 'Our Mission', desc: 'To provide high-quality, comfortable, and trendy clothing that lets kids be kids while looking their best.' },
            { title: 'Our Vision', desc: 'To become India\'s most loved kids fashion brand, known for quality, affordability, and delightful designs.' },
            { title: 'Our Values', desc: 'Quality, Comfort, Safety, and Sustainability guide every decision we make.' },
          ].map((item) => (
            <div key={item.title} className="bg-pink-50 rounded-2xl p-6">
              <h3 className="font-bold text-gray-900 mb-2">{item.title}</h3>
              <p className="text-sm text-gray-600">{item.desc}</p>
            </div>
          ))}
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Why Choose Us?</h2>
        <div className="space-y-3 mb-8">
          {[
            'Premium quality fabrics that are gentle on sensitive skin',
            'Trendy designs that keep your little ones looking stylish',
            'Affordable prices without compromising on quality',
            'Easy returns and exchanges within 30 days',
            'Free shipping on orders above ₹999',
            'Dedicated customer support team',
          ].map((point) => (
            <div key={point} className="flex items-start gap-3">
              <CheckCircle size={20} className="text-pink-500 flex-shrink-0 mt-0.5" />
              <span>{point}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Contact() {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Message sent! We will get back to you soon.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-3">Contact Us</h1>
        <p className="text-gray-500 max-w-lg mx-auto">Have a question or need assistance? We are here to help you with anything you need.</p>
      </div>
      <div className="grid lg:grid-cols-2 gap-12">
        <div>
          <div className="space-y-6 mb-8">
            {[
              { icon: MapPin, title: 'Visit Us', content: settings.address },
              { icon: Phone, title: 'Call Us', content: settings.contactPhone },
              { icon: Mail, title: 'Email Us', content: settings.contactEmail },
              { icon: Clock, title: 'Working Hours', content: 'Mon - Sat: 9:00 AM - 7:00 PM' },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-4">
                <div className="w-12 h-12 bg-pink-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <item.icon size={20} className="text-pink-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{item.title}</h3>
                  <p className="text-gray-600 text-sm">{item.content}</p>
                </div>
              </div>
            ))}
          </div>
          <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white font-medium rounded-xl hover:bg-green-700 transition-colors">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            Chat on WhatsApp
          </a>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Send us a Message</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <input placeholder="Your Name" className="px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500" required />
              <input type="email" placeholder="Your Email" className="px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500" required />
            </div>
            <input placeholder="Subject" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500" required />
            <textarea placeholder="Your Message" rows={4} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500" required />
            <button type="submit" className="w-full py-3 bg-pink-500 text-white font-semibold rounded-xl hover:bg-pink-600 transition-colors flex items-center justify-center gap-2">
              <Send size={16} /> Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function PolicyPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">{title}</h1>
      <div className="prose max-w-none text-gray-600 space-y-4">{children}</div>
    </div>
  );
}

export function PrivacyPolicy() {
  return (
    <PolicyPage title="Privacy Policy">
      <p>At Chunmun Fashion, we value your privacy and are committed to protecting your personal information. This Privacy Policy explains how we collect, use, and safeguard your data.</p>
      <h3 className="text-lg font-semibold text-gray-900 mt-6">Information We Collect</h3>
      <p>We collect personal information such as your name, email address, phone number, shipping address, and payment details when you place an order or create an account.</p>
      <h3 className="text-lg font-semibold text-gray-900 mt-6">How We Use Your Information</h3>
      <p>Your information is used to process orders, communicate with you, improve our services, and send promotional offers (with your consent).</p>
      <h3 className="text-lg font-semibold text-gray-900 mt-6">Data Security</h3>
      <p>We implement industry-standard security measures to protect your data from unauthorized access, alteration, or disclosure.</p>
      <h3 className="text-lg font-semibold text-gray-900 mt-6">Your Rights</h3>
      <p>You have the right to access, update, or delete your personal information. Contact us at {settings.contactEmail} for any privacy-related requests.</p>
    </PolicyPage>
  );
}

export function TermsConditions() {
  return (
    <PolicyPage title="Terms & Conditions">
      <p>By accessing and using Chunmun Fashion website, you accept and agree to be bound by these Terms and Conditions.</p>
      <h3 className="text-lg font-semibold text-gray-900 mt-6">Use of Website</h3>
      <p>You agree to use our website for lawful purposes only. You must not use our site in any way that causes damage or impairment to the website.</p>
      <h3 className="text-lg font-semibold text-gray-900 mt-6">Product Information</h3>
      <p>We strive to ensure all product descriptions, images, and prices are accurate. However, slight variations may occur due to screen settings and manufacturing processes.</p>
      <h3 className="text-lg font-semibold text-gray-900 mt-6">Intellectual Property</h3>
      <p>All content on this website, including logos, images, and text, is the property of Chunmun Fashion and protected by copyright laws.</p>
      <h3 className="text-lg font-semibold text-gray-900 mt-6">Limitation of Liability</h3>
      <p>Chunmun Fashion shall not be liable for any indirect, incidental, or consequential damages arising from the use of our products or website.</p>
    </PolicyPage>
  );
}

export function RefundPolicy() {
  return (
    <PolicyPage title="Refund Policy">
      <p>We want you to be completely satisfied with your purchase. If you are not happy with your order, we offer hassle-free returns and refunds.</p>
      <h3 className="text-lg font-semibold text-gray-900 mt-6">Return Eligibility</h3>
      <p>Items can be returned within 30 days of delivery. Products must be unused, unwashed, and in original packaging with tags attached.</p>
      <h3 className="text-lg font-semibold text-gray-900 mt-6">Refund Process</h3>
      <p>Once we receive your return, we will inspect the item and process your refund within 5-7 business days. Refunds will be issued to the original payment method.</p>
      <h3 className="text-lg font-semibold text-gray-900 mt-6">Non-Returnable Items</h3>
      <p>Sale items, gift cards, and personalized products cannot be returned unless defective or damaged.</p>
      <h3 className="text-lg font-semibold text-gray-900 mt-6">Exchange Policy</h3>
      <p>We offer free size exchanges within 30 days. Contact our support team to initiate an exchange.</p>
    </PolicyPage>
  );
}

export function ShippingPolicy() {
  return (
    <PolicyPage title="Shipping Policy">
      <p>We offer reliable and fast shipping across India. Read below for detailed information about our shipping policies.</p>
      <h3 className="text-lg font-semibold text-gray-900 mt-6">Shipping Rates</h3>
      <p>We offer free standard shipping on all orders above ₹999. For orders below ₹999, a flat shipping fee of ₹50 applies.</p>
      <h3 className="text-lg font-semibold text-gray-900 mt-6">Delivery Time</h3>
      <p>Standard delivery takes 3-7 business days depending on your location. Express delivery (1-3 days) is available for select pin codes at an additional charge.</p>
      <h3 className="text-lg font-semibold text-gray-900 mt-6">Order Tracking</h3>
      <p>Once your order is shipped, you will receive a tracking number via email and SMS. You can also track your order in your account dashboard.</p>
      <h3 className="text-lg font-semibold text-gray-900 mt-6">International Shipping</h3>
      <p>Currently, we only ship within India. International shipping will be available soon.</p>
    </PolicyPage>
  );
}

export function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-9xl font-bold text-pink-200 mb-4">404</h1>
        <h2 className="text-3xl font-bold text-gray-900 mb-3">Page Not Found</h2>
        <p className="text-gray-500 mb-8 max-w-md mx-auto">The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.</p>
        <Link to="/" className="inline-flex items-center gap-2 px-8 py-3 bg-pink-500 text-white font-semibold rounded-full hover:bg-pink-600 transition-colors">
          Go Home
        </Link>
      </div>
    </div>
  );
}
