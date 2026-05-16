import { Link } from 'react-router-dom'

const features = [
  { icon: '⚡', title: 'توليد APIs فوري', desc: 'أنشئ API متكامل خلال دقائق بدون كتابة كود برمجي' },
  { icon: '📊', title: 'عداد تونز شفاف', desc: 'نظام عداد دقيق لعدد الطلبات مع تقارير تفصيلية لحظية' },
  { icon: '🔑', title: 'مفاتيح API آمنة', desc: 'مفاتيح وصول مشفرة مع صلاحيات محددة لكل مفتاح' },
  { icon: '📈', title: 'تحليلات متقدمة', desc: 'إحصائيات وتحليلات مفصلة لاستخدام APIs الخاصة بك' },
  { icon: '🌐', title: 'دعم عربي كامل', desc: 'واجهة وأدوات كاملة باللغة العربية مع دعم فني' },
  { icon: '☁️', title: 'نشر على Cloudflare', desc: 'بنية تحتية عالمية بسرعة فائقة وموثوقية 99.9%' },
]

const steps = [
  { num: '1', title: 'أنشئ حساباً مجاناً', desc: 'سجل في دقيقة واحدة وابدأ فوراً بدون بطاقة ائتمان' },
  { num: '2', title: 'صمم API الخاص بك', desc: 'حدد المسار، طريقة الطلب، ونموذج الاستجابة الذي تريده' },
  { num: '3', title: 'احصل على مفتاح API', desc: 'مفاتيح آمنة ومشفرة للوصول إلى API الخاص بك' },
  { num: '4', title: 'استخدم API في مشروعك', desc: 'اربط بسهولة مع أي تطبيق واستخدم API في مشاريعك' },
]

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary-900 via-primary-800 to-primary-700 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-accent-400 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary-300 rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 py-24 sm:py-32 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-6 leading-tight">
              أنشئ <span className="text-accent-400">APIs احترافية</span> بسهولة
            </h1>
            <p className="text-lg sm:text-xl text-primary-100 mb-10 leading-relaxed">
              أول منصة عربية لتوليد واجهات برمجية (API) احترافية لشركتك أو مشروعك في دقائق، مع نظام اشتراكات مرن وعداد استخدام شفاف.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="bg-accent-500 hover:bg-accent-600 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all duration-200 shadow-lg shadow-accent-500/25">
                ابدأ مجاناً
              </Link>
              <a href="#plans" className="bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white px-8 py-4 rounded-xl font-semibold text-lg border border-white/20 transition-all duration-200">
                شاهد الباقات
              </a>
            </div>
            <div className="mt-12 flex items-center justify-center gap-8 text-sm text-primary-200">
              <span>✓ 1000 طلب مجاني</span>
              <span>✓ 5 APIs</span>
              <span>✓ بدون بطاقة ائتمان</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">مميزات المنصة</h2>
          <p className="text-gray-600 text-center mb-12 max-w-2xl mx-auto">كل ما تحتاجه لبناء وتشغيل APIs احترافية</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="card-hover group">
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">{f.icon}</div>
                <h3 className="text-lg font-bold mb-2">{f.title}</h3>
                <p className="text-gray-600 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">كيف تعمل المنصة</h2>
          <p className="text-gray-600 text-center mb-12 max-w-2xl mx-auto">أربع خطوات بسيطة لبدء استخدام APIs</p>
          <div className="grid md:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={i} className="text-center">
                <div className="w-14 h-14 bg-primary-600 text-white rounded-2xl flex items-center justify-center text-2xl font-bold mx-auto mb-4 shadow-lg shadow-primary-600/25">
                  {s.num}
                </div>
                <h3 className="font-bold mb-2">{s.title}</h3>
                <p className="text-gray-600 text-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Plans Preview */}
      <section id="plans" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">باقات مرنة تناسب الجميع</h2>
          <p className="text-gray-600 text-center mb-12 max-w-2xl mx-auto">اختر الباقة المناسبة لاحتياجاتك</p>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { name: 'مجاني', price: '0', tokens: '1,000', apis: '5', color: 'gray' },
              { name: 'ابتدائي', price: '9.99', tokens: '10,000', apis: '20', color: 'blue' },
              { name: 'تجاري', price: '29.99', tokens: '100,000', apis: '100', color: 'accent' },
              { name: 'مؤسسات', price: '99.99', tokens: '1,000,000+', apis: 'غير محدود', color: 'purple' },
            ].map((plan, i) => (
              <div key={i} className={`card-hover text-center ${i === 2 ? 'border-primary-500 ring-2 ring-primary-500 relative' : ''}`}>
                {i === 2 && <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary-600 text-white text-xs px-4 py-1 rounded-full font-bold">الأكثر طلباً</span>}
                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                <div className="text-3xl font-extrabold mb-4">
                  ${plan.price}
                  <span className="text-base font-normal text-gray-500">/شهر</span>
                </div>
                <div className="space-y-3 mb-6">
                  <p className="text-gray-600"><span className="font-bold">{plan.tokens}</span> طلب/شهر</p>
                  <p className="text-gray-600"><span className="font-bold">{plan.apis}</span> APIs</p>
                </div>
                <Link to="/register" className={`btn-${plan.color === 'accent' ? 'primary' : 'secondary'} text-sm w-full block text-center py-3`}>
                  ابدأ الآن
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-l from-primary-600 to-accent-600 text-white">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold mb-4">ابدأ رحلة APIs الآن</h2>
          <p className="text-xl text-white/80 mb-8">انضم إلى آلاف المطورين والشركات الذين يستخدمون API.Arab</p>
          <Link to="/register" className="bg-white text-primary-700 px-10 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition-all duration-200 inline-block shadow-xl">
            أنشئ حسابك المجاني
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">API</span>
            </div>
            <span className="text-xl font-bold text-white">API.Arab</span>
          </div>
          <p className="text-sm">© 2024 API.Arab - أول منصة عربية لتوليد واجهات برمجية</p>
        </div>
      </footer>
    </div>
  )
}
