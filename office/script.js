let currentLang = 'en';
        let currentTab = 'all';
                let currentSlide = 0;

        // Core Language Switcher
        function setLanguage(lang) {
            currentLang = lang;
            document.documentElement.lang = lang;
            const dict = translations[lang];
            if (!dict) return;
            document.title = dict.pageTitle;

            // Update active button state
            const btnEn = document.getElementById('btn-lang-en');
            const btnNe = document.getElementById('btn-lang-ne');
            if (lang === 'en') {
                btnEn.className = 'px-2.5 py-0.5 rounded text-[11px] font-bold transition bg-npRed text-white shadow';
                btnNe.className = 'px-2.5 py-0.5 rounded text-[11px] font-bold transition text-blue-200 hover:text-white';
            } else {
                btnNe.className = 'px-2.5 py-0.5 rounded text-[11px] font-bold transition bg-npRed text-white shadow';
                btnEn.className = 'px-2.5 py-0.5 rounded text-[11px] font-bold transition text-blue-200 hover:text-white';
            }

            // Translate all data-i18n text elements
            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.getAttribute('data-i18n');
                if (dict[key] !== undefined) el.textContent = dict[key];
            });

            // Translate all data-i18n-placeholder inputs/textareas
            document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
                const key = el.getAttribute('data-i18n-placeholder');
                if (dict[key]) el.setAttribute('placeholder', dict[key]);
            });

            renderTicker();
            tick();
            // Re-render dynamic notices & citizen charter table
            switchTab(currentTab);
            renderCharter();
        }

        // Accessibility Controls
        function setFontSize(size) {
            document.documentElement.classList.remove('font-sm', 'font-md', 'font-lg');
            document.documentElement.classList.add('font-' + size);
        }
        function toggleContrast() {
            document.documentElement.classList.toggle('high-contrast');
        }

        // Mobile Menu
        function toggleMobileMenu() {
            document.getElementById('mobile-menu').classList.toggle('hidden');
        }

        // Hero Slider
        const slides = document.querySelectorAll('.hero-slide');
        const dots = document.querySelectorAll('.slide-dot');
        function showSlide(index) {
            currentSlide = (index + slides.length) % slides.length;
            slides.forEach((s, i) => {
                s.classList.toggle('opacity-100', i === currentSlide);
                s.classList.toggle('opacity-0', i !== currentSlide);
            });
            dots.forEach((d, i) => {
                d.classList.toggle('w-6', i === currentSlide);
                d.classList.toggle('w-2', i !== currentSlide);
                d.classList.toggle('bg-white', i === currentSlide);
                d.classList.toggle('bg-white/50', i !== currentSlide);
            });
        }
        function moveSlide(dir) { showSlide(currentSlide + dir); }
        function goToSlide(idx) { showSlide(idx); }
        setInterval(() => moveSlide(1), 6500);

        // Tabs Logic
        function switchTab(tabKey) {
            currentTab = tabKey;
            document.querySelectorAll('.tab-btn').forEach(btn => {
                const active = btn.getAttribute('data-tab') === tabKey;
                btn.classList.toggle('border-npRed', active);
                btn.classList.toggle('bg-white', active);
                btn.classList.toggle('text-npBlue', active);
                btn.classList.toggle('font-bold', active);
                btn.classList.toggle('border-transparent', !active);
                btn.classList.toggle('text-slate-600', !active);
            });

            const container = document.getElementById('tab-content-list');
            const filtered = noticeItems.filter(i => !i.hidden && (tabKey === 'all' || i.category === tabKey));
            container.innerHTML = filtered.map(item => `
                <div onclick="openNoticeModal(${item.id})" class="p-3 hover:bg-blue-50/60 cursor-pointer transition flex items-start justify-between gap-3 rounded-lg">
                    <div>
                        <span class="inline-block text-[10px] font-bold uppercase bg-red-50 text-npRed px-1.5 py-0.5 rounded mr-1.5">${item.tag[currentLang]}</span>
                        <h4 class="inline text-xs sm:text-sm font-semibold text-npBlueDark hover:text-npRed">${item.title[currentLang]}</h4>
                        <p class="text-[11px] text-slate-500 mt-1"><i class="fa-regular fa-calendar mr-1"></i>${item.date[currentLang]}</p>
                    </div>
                    <span class="shrink-0 text-npBlue text-xs font-semibold border border-blue-200 bg-blue-50 px-2.5 py-1 rounded">${translations[currentLang].btnView}</span>
                </div>
            `).join('');
        }

        // Render Citizen Charter Table
        function renderCharter() {
            const tbody = document.getElementById('charter-tbody');
            tbody.innerHTML = charterRows.map(r => `
                <tr class="hover:bg-blue-50/40">
                    <td class="p-3 font-medium">${r.sn[currentLang]}</td>
                    <td class="p-3 font-bold text-npBlueDark">${r.service[currentLang]}</td>
                    <td class="p-3 text-slate-600">${r.docs[currentLang]}</td>
                </tr>
            `).join('');
            filterCharter();
        }

        // Modal Logic
        function openNoticeModal(id) {
            const item = noticeItems.find(i => i.id === id);
            if (!item) return;
            document.getElementById('modal-tag').textContent = item.tag[currentLang];
            document.getElementById('modal-title').textContent = item.title[currentLang];
            document.getElementById('modal-date').textContent = `${translations[currentLang].modalPublished} ${item.date[currentLang]}`;
            document.getElementById('modal-body').textContent = item.body[currentLang];
            const f = document.getElementById('modal-file');
            f.classList.toggle('hidden', !item.file);
            if (item.file) f.href = item.file;
            document.getElementById('notice-modal').classList.remove('hidden');
        }
        function closeModal() {
            document.getElementById('notice-modal').classList.add('hidden');
        }

        // Charter Filter
        function filterCharter() {
            const q = document.getElementById('charter-search').value.toLowerCase();
            document.querySelectorAll('#charter-tbody tr').forEach(row => {
                row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
            });
        }

        // Search Handler
        function handleSearch(e) {
            e.preventDefault();
            const q = document.getElementById('global-search').value.trim();
            if (!q) return;
            showToast(`${translations[currentLang].toastSearch}"${q}"`);
            document.getElementById('charter-search').value = q;
            filterCharter();
            const hit = noticeItems.find(i => !i.hidden && (i.title[currentLang] + i.body[currentLang]).toLowerCase().includes(q.toLowerCase()));
            if (hit) return openNoticeModal(hit.id);
            document.getElementById('charter').scrollIntoView({ behavior: 'smooth' });
        }

        // Feedback form: opens the visitor's email app (a static site cannot store submissions)
        function submitGrievance(e) {
            e.preventDefault();
            const v = id => document.getElementById(id).value;
            const body = `Name: ${v('f-name')}\nWard: ${v('f-ward')}\nPhone: ${v('f-phone')}\n\n${v('f-msg')}`;
            location.href = `mailto:${settings.officeEmail}?subject=${encodeURIComponent(v('f-cat'))}&body=${encodeURIComponent(body)}`;
            showToast(currentLang === 'en' ? 'Press Send in your email app to submit.' : 'पठाउन आफ्नो इमेल एपमा Send थिच्नुहोस्।');
        }

        // Toast Helper
        let toastTimer;
        function showToast(msg) {
            const t = document.getElementById('toast');
            document.getElementById('toast-msg').textContent = msg;
            t.classList.remove('hidden');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => t.classList.add('hidden'), 3600);
        }

        // Animated Counters
        function animateCounters() {
            document.querySelectorAll('.counter').forEach(el => {
                const target = parseInt(settings[el.dataset.stat], 10);
                const suffix = el.getAttribute('data-suffix') || '';
                let count = 0;
                const step = Math.max(1, Math.ceil(target / 40));
                const timer = setInterval(() => {
                    count += step;
                    if (count >= target) {
                        el.textContent = target.toLocaleString() + suffix;
                        clearInterval(timer);
                    } else {
                        el.textContent = count.toLocaleString() + suffix;
                    }
                }, 30);
            });
        }

        // Live date and time (Nepal time, taken from the visitor's device clock)
const BS = {"start":[2026,3,14],"t":{"2083":[31,31,32,31,31,31,30,29,30,29,30,30],"2084":[31,31,32,31,31,30,30,30,29,30,30,30],"2085":[31,32,31,32,30,31,30,30,29,30,30,30],"2086":[30,32,31,32,31,30,30,30,29,30,30,30],"2087":[31,31,32,31,31,31,30,30,29,30,30,30],"2088":[30,31,32,32,30,31,30,30,29,30,30,30],"2089":[30,32,31,32,31,30,30,30,29,30,30,30]}};
const bsMonths = {
  en: ['Baisakh','Jestha','Asar','Shrawan','Bhadra','Asoj','Kartik','Mangsir','Poush','Magh','Falgun','Chaitra'],
  ne: ['बैशाख','जेठ','असार','साउन','भदौ','असोज','कात्तिक','मंसिर','पुस','माघ','फागुन','चैत']
};
const digits = n => currentLang === 'ne' ? String(n).replace(/\d/g, d => '०१२३४५६७८९'[d]) : String(n);
function toBS(y, m, d) {
  let days = Math.round((Date.UTC(y, m, d) - Date.UTC(...BS.start)) / 864e5);
  if (days < 0) return '';
  for (const year in BS.t) for (let i = 0; i < 12; i++) {
    if (days < BS.t[year][i]) return `${bsMonths[currentLang][i]} ${digits(days + 1)}, ${digits(year)}`;
    days -= BS.t[year][i];
  }
  return '';
}
function tick() {
  const now = new Date(), zone = 'Asia/Kathmandu';
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: zone }).format(now).split('-').map(Number);
  const loc = currentLang === 'ne' ? 'ne-NP-u-ca-gregory' : 'en-GB';
  const ad = now.toLocaleDateString(loc, { timeZone: zone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const time = now.toLocaleTimeString(currentLang === 'ne' ? 'ne-NP' : 'en-US', { timeZone: zone });
  document.getElementById('clock').textContent = [toBS(y, m - 1, d), ad, time].filter(Boolean).join('  |  ');
}
function renderTicker() {
  const once = settings.ticker.map(k => `<span class="flex items-center gap-2"><span class="w-1.5 h-1.5 rounded-full bg-npRed"></span>${translations[currentLang][k]}</span>`).join('');
  document.getElementById('ticker').innerHTML = once + once;
}

document.querySelectorAll('[data-cfg]').forEach(el => el.textContent = settings[el.dataset.cfg]);
setLanguage('en');
animateCounters();
setInterval(tick, 1000);
